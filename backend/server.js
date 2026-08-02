const express = require("express")
const cors = require("cors")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
require("dotenv").config()

const { ensureSchema, query, testDatabase, pool } = require("./db")

const app = express()
const port = Number(process.env.PORT || 4000)
const jwtSecret = process.env.JWT_SECRET || "dev-only-secret-change-me"
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "7d"
const corsOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

function signAuthToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, jwtSecret, {
    expiresIn: jwtExpiresIn,
  })
}

function parseBearerToken(authorizationHeader) {
  if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
    return null
  }

  return authorizationHeader.slice("Bearer ".length).trim()
}

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase()
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function parseOptionalProjectId(value) {
  if (value === undefined || value === null || value === "") {
    return null
  }

  const projectId = Number(value)
  return Number.isInteger(projectId) && projectId > 0 ? projectId : null
}

function getAuthenticatedUserId(request, response) {
  try {
    const token = parseBearerToken(request.headers.authorization)
    if (!token) {
      response.status(401).json({ error: "Missing bearer token" })
      return null
    }

    const payload = jwt.verify(token, jwtSecret)
    const userId = Number(payload?.sub)

    if (!userId) {
      response.status(401).json({ error: "Invalid token" })
      return null
    }

    return userId
  } catch {
    response.status(401).json({ error: "Invalid or expired token" })
    return null
  }
}

async function hasProjectAccess(userId, projectId) {
  const result = await query(
    `SELECT 1 FROM project_calendars WHERE id = $1 AND user_id = $2
     UNION
     SELECT 1 FROM project_members WHERE project_calendar_id = $1 AND user_id = $2 AND status = 'accepted'`,
    [projectId, userId]
  )
  return result.rowCount > 0
}

async function refreshProjectPostCounts(projectId, client = null) {
  if (!projectId) return

  const runner = client ? client.query.bind(client) : query

  await runner("DELETE FROM project_user_post_counts WHERE project_calendar_id = $1", [projectId])

  await runner(
    `
      INSERT INTO project_user_post_counts (project_calendar_id, user_id, post_count, updated_at)
      SELECT project_calendar_id, user_id, COUNT(*)::int, NOW()
      FROM schedule_posts
      WHERE project_calendar_id = $1
        AND user_id IS NOT NULL
      GROUP BY project_calendar_id, user_id
    `,
    [projectId]
  )
}

function serializeProjectCalendar(row) {
  return {
    id: row.id,
    projectName: row.project_name,
    brandMessage: row.brand_message,
    themePlans: Array.isArray(row.theme_plans) ? row.theme_plans : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
  })
)
app.use(express.json())

app.get("/health", async (_request, response) => {
  try {
    const db = await testDatabase()
    response.json({ ok: true, service: "backend", database: db.database, time: db.now })
  } catch (error) {
    response.status(500).json({
      ok: false,
      service: "backend",
      error: error instanceof Error ? error.message : "Database connection failed",
    })
  }
})

app.post("/api/auth/register", async (request, response) => {
  try {
    const fullName = String(request.body?.fullName || "").trim()
    const email = normalizeEmail(request.body?.email)
    const password = String(request.body?.password || "")

    if (!fullName || !email || !password) {
      return response.status(400).json({ error: "fullName, email, and password are required" })
    }

    if (!isValidEmail(email)) {
      return response.status(400).json({ error: "Please provide a valid email address" })
    }

    if (password.length < 8) {
      return response.status(400).json({ error: "Password must be at least 8 characters" })
    }

    const existing = await query("SELECT id FROM users WHERE email = $1", [email])
    if (existing.rowCount > 0) {
      return response.status(409).json({ error: "An account with this email already exists" })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const created = await query(
      `
        INSERT INTO users (full_name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, full_name, email, created_at
      `,
      [fullName, email, passwordHash]
    )

    const user = created.rows[0]
    const token = signAuthToken(user)

    response.status(201).json({
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
      },
    })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to create account",
    })
  }
})

// Passwordless OTP endpoints
function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

async function sendEmail(to, subject, text) {
  if (process.env.SMTP_HOST) {
    try {
      const nodemailer = require("nodemailer")
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: process.env.SMTP_USER
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
      })

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER || "no-reply@example.com",
        to,
        subject,
        text,
      })
      return true
    } catch (err) {
      console.warn("Failed sending email:", err)
      return false
    }
  }

  // Fallback: log to console for development
  console.log(`OTP for ${to}: ${text}`)
  return true
}

app.post("/api/auth/request-otp", async (request, response) => {
  try {
    const email = normalizeEmail(request.body?.email)
    if (!email || !isValidEmail(email)) {
      return response.status(400).json({ error: "Please provide a valid email" })
    }

    const code = generateOtp()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    await query(
      `INSERT INTO email_otps (email, code, expires_at, used) VALUES ($1, $2, $3, false)`,
      [email, code, expiresAt]
    )

    const sent = await sendEmail(
      email,
      "Your sign-in code",
      `Your verification code is: ${code}. It expires in 10 minutes.`
    )

    if (!sent) {
      // still return success to avoid leaking whether email is valid
      console.warn("Email delivery failed for", email)
    }

    response.json({ ok: true })
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Unable to send code" })
  }
})

app.post("/api/auth/verify-otp", async (request, response) => {
  try {
    const email = normalizeEmail(request.body?.email)
    const code = String(request.body?.code || "").trim()

    if (!email || !code) {
      return response.status(400).json({ error: "email and code are required" })
    }

    const row = await query(
      `SELECT id, email, code, used, expires_at FROM email_otps WHERE email = $1 AND code = $2 AND used = false ORDER BY created_at DESC LIMIT 1`,
      [email, code]
    )

    if (row.rowCount === 0) {
      return response.status(401).json({ error: "Invalid code" })
    }

    const otp = row.rows[0]
    if (new Date(otp.expires_at) < new Date()) {
      return response.status(401).json({ error: "Code expired" })
    }

    // mark used
    await query(`UPDATE email_otps SET used = true WHERE id = $1`, [otp.id])

    // find user
    const userRes = await query(`SELECT id, full_name, email FROM users WHERE email = $1`, [email])
    if (userRes.rowCount === 0) {
      return response.status(404).json({ error: "User not found" })
    }

    const user = userRes.rows[0]
    const token = signAuthToken(user)

    response.json({ token, user: { id: user.id, fullName: user.full_name, email: user.email } })
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Unable to verify code" })
  }
})

app.post("/api/auth/register-otp", async (request, response) => {
  try {
    const fullName = String(request.body?.fullName || "").trim()
    const email = normalizeEmail(request.body?.email)

    if (!fullName || !email) {
      return response.status(400).json({ error: "fullName and email are required" })
    }

    if (!isValidEmail(email)) {
      return response.status(400).json({ error: "Please provide a valid email address" })
    }

    const existing = await query("SELECT id FROM users WHERE email = $1", [email])
    if (existing.rowCount > 0) {
      return response.status(409).json({ error: "An account with this email already exists" })
    }

    // Create user with empty password hash (OTP-only user)
    const created = await query(
      `
        INSERT INTO users (full_name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, full_name, email
      `,
      [fullName, email, ""]
    )

    const user = created.rows[0]

    // Generate and send OTP
    const code = generateOtp()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    await query(
      `INSERT INTO email_otps (email, code, expires_at, used) VALUES ($1, $2, $3, false)`,
      [email, code, expiresAt]
    )

    const sent = await sendEmail(
      email,
      "Verify your calendar account",
      `Your verification code is: ${code}. It expires in 10 minutes.`
    )

    if (!sent) {
      console.warn("Email delivery failed for", email)
    }

    response.status(201).json({ ok: true })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to create account",
    })
  }
})

app.post("/api/auth/login", async (request, response) => {
  try {
    const email = normalizeEmail(request.body?.email)
    const password = String(request.body?.password || "")

    if (!email || !password) {
      return response.status(400).json({ error: "email and password are required" })
    }

    const result = await query(
      `
        SELECT id, full_name, email, password_hash
        FROM users
        WHERE email = $1
      `,
      [email]
    )

    const user = result.rows[0]
    if (!user) {
      return response.status(401).json({ error: "Invalid email or password" })
    }

    const isMatch = await bcrypt.compare(password, user.password_hash)
    if (!isMatch) {
      return response.status(401).json({ error: "Invalid email or password" })
    }

    const token = signAuthToken(user)

    response.json({
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
      },
    })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to sign in",
    })
  }
})

app.get("/api/auth/me", async (request, response) => {
  try {
    const token = parseBearerToken(request.headers.authorization)
    if (!token) {
      return response.status(401).json({ error: "Missing bearer token" })
    }

    const payload = jwt.verify(token, jwtSecret)
    const userId = Number(payload?.sub)

    if (!userId) {
      return response.status(401).json({ error: "Invalid token" })
    }

    const result = await query(
      `
        SELECT id, full_name, email
        FROM users
        WHERE id = $1
      `,
      [userId]
    )

    if (result.rowCount === 0) {
      return response.status(404).json({ error: "User not found" })
    }

    const user = result.rows[0]

    response.json({
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
      },
    })
  } catch (_error) {
    response.status(401).json({ error: "Invalid or expired token" })
  }
})

app.get("/api/current-user", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) {
      return
    }

    const result = await query(
      `
        SELECT id, full_name, email
        FROM users
        WHERE id = $1
      `,
      [userId]
    )

    if (result.rowCount === 0) {
      return response.status(404).json({ error: "User not found" })
    }

    const user = result.rows[0]

    response.json({
      id: user.id,
      fullName: user.full_name,
      email: user.email,
    })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to fetch current user",
    })
  }
})

app.get("/api/project-calendars", async (_request, response) => {
  try {
    const userId = getAuthenticatedUserId(_request, response)
    if (!userId) {
      return
    }

    const result = await query(
      `
        SELECT id, project_name, brand_message, theme_plans, created_at, updated_at
        FROM project_calendars
        WHERE user_id = $1
           OR id IN (
             SELECT project_calendar_id FROM project_members
             WHERE user_id = $1 AND status = 'accepted'
           )
        ORDER BY created_at DESC
      `,
      [userId]
    )

    response.json({ items: result.rows.map(serializeProjectCalendar) })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to fetch project calendars",
    })
  }
})

app.get("/api/project-calendars/:id", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) {
      return
    }

    const projectId = Number(request.params.id)
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return response.status(400).json({ error: "Invalid project calendar id" })
    }

    const access = await hasProjectAccess(userId, projectId)
    if (!access) {
      return response.status(404).json({ error: "Project calendar not found" })
    }

    const result = await query(
      `
        SELECT id, project_name, brand_message, theme_plans, created_at, updated_at
        FROM project_calendars
        WHERE id = $1
      `,
      [projectId]
    )

    if (result.rowCount === 0) {
      return response.status(404).json({ error: "Project calendar not found" })
    }

    response.json({ project: serializeProjectCalendar(result.rows[0]) })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to fetch project calendar",
    })
  }
})

app.post("/api/project-calendars", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) {
      return
    }

    const projectName = String(request.body?.projectName || "").trim()
    const brandMessage = String(request.body?.brandMessage || "").trim()
    const themePlans = Array.isArray(request.body?.themePlans) ? request.body.themePlans : []

    if (!projectName) {
      return response.status(400).json({ error: "projectName is required" })
    }

    const created = await query(
      `
        INSERT INTO project_calendars (user_id, project_name, brand_message, theme_plans)
        VALUES ($1, $2, $3, $4::jsonb)
        RETURNING id, project_name, brand_message, theme_plans, created_at, updated_at
      `,
      [userId, projectName, brandMessage, JSON.stringify(themePlans)]
    )

    response.status(201).json({ project: serializeProjectCalendar(created.rows[0]) })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to create project calendar",
    })
  }
})

app.get("/api/posts", async (_request, response) => {
  try {
    const userId = getAuthenticatedUserId(_request, response)
    if (!userId) {
      return
    }

    const projectId = parseOptionalProjectId(_request.query?.projectId)

    if (projectId) {
      const access = await hasProjectAccess(userId, projectId)
      if (!access) return response.status(403).json({ error: "Access denied" })

      const result = await query(
        `SELECT sp.id,
                sp.day,
                sp.date_label,
                sp.theme,
                sp.format,
                sp.message,
                sp.message AS post,
                sp.status,
                sp.hook_checked,
                sp.value_checked,
                sp.cta_checked,
                sp.format_fit_checked,
                sp.created_at,
                sp.updated_at,
                sp.user_id AS planner_user_id,
                COALESCE(u.full_name, u.email, owner.full_name, owner.email, 'Unknown') AS planner_name,
                COALESCE(pupc.post_count, 0) AS planner_post_count
         FROM schedule_posts sp
         LEFT JOIN users u ON u.id = sp.user_id
         LEFT JOIN project_calendars pc ON pc.id = sp.project_calendar_id
         LEFT JOIN users owner ON owner.id = pc.user_id
         LEFT JOIN project_user_post_counts pupc
           ON pupc.project_calendar_id = sp.project_calendar_id
          AND pupc.user_id = COALESCE(sp.user_id, pc.user_id)
         WHERE sp.project_calendar_id = $1
         ORDER BY sp.created_at ASC`,
        [projectId]
      )
      return response.json({ items: result.rows })
    }

    const result = await query(
            `SELECT sp.id,
              sp.day,
              sp.date_label,
              sp.theme,
              sp.format,
              sp.message,
              sp.message AS post,
              sp.status,
              sp.hook_checked,
              sp.value_checked,
              sp.cta_checked,
              sp.format_fit_checked,
              sp.created_at,
              sp.updated_at,
              sp.user_id AS planner_user_id,
              COALESCE(u.full_name, u.email, 'Unknown') AS planner_name,
              COUNT(*) OVER (PARTITION BY sp.user_id)::int AS planner_post_count
       FROM schedule_posts sp
       LEFT JOIN users u ON u.id = sp.user_id
       WHERE sp.user_id = $1 AND sp.project_calendar_id IS NULL
       ORDER BY sp.created_at ASC`,
      [userId]
    )

    response.json({ items: result.rows })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to fetch posts",
    })
  }
})

app.put("/api/posts/replace", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) {
      return
    }

    const items = Array.isArray(request.body?.items) ? request.body.items : null
    const projectId = parseOptionalProjectId(request.body?.projectCalendarId)

    if (!items) {
      return response.status(400).json({ error: "items array is required" })
    }

    if (projectId) {
      const access = await hasProjectAccess(userId, projectId)
      if (!access) return response.status(403).json({ error: "Access denied" })
    }

    const client = await pool.connect()

    try {
      await client.query("BEGIN")
      if (projectId) {
        // Shared project: replace all posts for the project regardless of user_id
        await client.query("DELETE FROM schedule_posts WHERE project_calendar_id = $1", [projectId])
      } else {
        await client.query("DELETE FROM schedule_posts WHERE user_id = $1 AND project_calendar_id IS NULL", [userId])
      }

      for (const item of items) {
        const day = item.day
        const dateLabel = item.date ?? item.dateLabel
        const theme = item.theme
        const format = item.format
        const message = item.message ?? item.post ?? ""
        const status = item.status ?? (message.trim() ? "available" : "pending")
        const hookChecked = Boolean(item.hookChecked)
        const valueChecked = Boolean(item.valueChecked)
        const ctaChecked = Boolean(item.ctaChecked)
        const formatFitChecked = Boolean(item.formatFitChecked)

        if (!day || !dateLabel || !theme || !format) {
          await client.query("ROLLBACK")
          return response.status(400).json({ error: "Each item must include day, date/dateLabel, theme, and format" })
        }

        await client.query(
          `
            INSERT INTO schedule_posts (
              user_id,
              project_calendar_id,
              day,
              date_label,
              theme,
              format,
              message,
              status,
              hook_checked,
              value_checked,
              cta_checked,
              format_fit_checked
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          `,
          [
            userId,
            projectId,
            day,
            dateLabel,
            theme,
            format,
            message,
            status,
            hookChecked,
            valueChecked,
            ctaChecked,
            formatFitChecked,
          ]
        )
      }

      if (projectId) {
        await refreshProjectPostCounts(projectId, client)
      }

      await client.query("COMMIT")
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {})
      throw error
    } finally {
      client.release()
    }

    const result = await query(
      `
         SELECT sp.id,
               sp.day,
               sp.date_label,
               sp.theme,
               sp.format,
               sp.message,
           sp.message AS post,
               sp.status,
               sp.hook_checked,
               sp.value_checked,
               sp.cta_checked,
               sp.format_fit_checked,
               sp.created_at,
               sp.updated_at,
               sp.user_id AS planner_user_id,
               COALESCE(u.full_name, u.email, 'Unknown') AS planner_name,
               CASE
                 WHEN sp.project_calendar_id IS NOT NULL THEN COALESCE(pupc.post_count, 0)
                 ELSE COUNT(*) OVER (PARTITION BY sp.user_id)::int
               END AS planner_post_count
        FROM schedule_posts sp
        LEFT JOIN users u ON u.id = sp.user_id
        LEFT JOIN project_user_post_counts pupc
          ON pupc.project_calendar_id = sp.project_calendar_id
         AND pupc.user_id = sp.user_id
        WHERE sp.user_id = $2
          AND ((($1::integer IS NULL) AND sp.project_calendar_id IS NULL)
            OR sp.project_calendar_id = $1)
        ORDER BY sp.id ASC
      `,
      [projectId, userId]
    )

    response.json({ items: result.rows })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to replace posts",
    })
  }
})

app.get("/api/repository-items", async (_request, response) => {
  try {
    const result = await query(
      `
        SELECT id, type, title, link, snippet, image, expiration, created_at, updated_at
        FROM content_repository_items
        ORDER BY created_at DESC
      `
    )

    response.json({ items: result.rows })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to fetch repository items",
    })
  }
})

app.post("/api/posts", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) {
      return
    }

    const {
      day,
      dateLabel,
      theme,
      format,
      message = "",
      post = "",
      status = "pending",
      projectCalendarId,
      hookChecked = false,
      valueChecked = false,
      ctaChecked = false,
      formatFitChecked = false,
    } = request.body || {}
    const normalizedProjectId = parseOptionalProjectId(projectCalendarId)

    if (!day || !dateLabel || !theme || !format) {
      return response.status(400).json({
        error: "day, dateLabel, theme, and format are required",
      })
    }

    const normalizedMessage = String(message ?? post ?? "")

    const result = await query(
      `
        INSERT INTO schedule_posts (
          user_id,
          project_calendar_id,
          day,
          date_label,
          theme,
          format,
          message,
          status,
          hook_checked,
          value_checked,
          cta_checked,
          format_fit_checked
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id, user_id, project_calendar_id, day, date_label, theme, format, message,
            message AS post, status,
                  hook_checked, value_checked, cta_checked, format_fit_checked, created_at, updated_at
      `,
      [
        userId,
        normalizedProjectId,
        day,
        dateLabel,
        theme,
        format,
        normalizedMessage,
        status,
        Boolean(hookChecked),
        Boolean(valueChecked),
        Boolean(ctaChecked),
        Boolean(formatFitChecked),
      ]
    )

    if (normalizedProjectId) {
      await refreshProjectPostCounts(normalizedProjectId)
    }

    response.status(201).json({ item: result.rows[0] })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to create post",
    })
  }
})

app.delete("/api/posts/:id", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) {
      return
    }

    const id = Number(request.params.id)
    if (Number.isNaN(id)) {
      return response.status(400).json({ error: "Invalid post id" })
    }

    const result = await query(
      "DELETE FROM schedule_posts WHERE id = $1 AND user_id = $2 RETURNING id, project_calendar_id",
      [id, userId]
    )
    if (result.rowCount === 0) {
      return response.status(404).json({ error: "Post not found" })
    }

    const deletedProjectId = result.rows[0]?.project_calendar_id
    if (deletedProjectId) {
      await refreshProjectPostCounts(deletedProjectId)
    }

    response.json({ ok: true })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to delete post",
    })
  }
})

// ── Team / Invite endpoints ──────────────────────────────────────────────────

app.post("/api/project-calendars/:id/invite", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) return

    const projectId = Number(request.params.id)
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return response.status(400).json({ error: "Invalid project id" })
    }

    // Only the owner can invite
    const project = await query(
      "SELECT id, project_name FROM project_calendars WHERE id = $1 AND user_id = $2",
      [projectId, userId]
    )
    if (project.rowCount === 0) {
      return response.status(403).json({ error: "Only the project owner can invite members" })
    }

    const inviteeEmail = String(request.body?.email || "").trim().toLowerCase()
    const crypto = require("crypto")
    const token = crypto.randomBytes(24).toString("hex")

    const result = await query(
      `INSERT INTO project_members (project_calendar_id, inviter_user_id, invitee_email, token)
       VALUES ($1, $2, $3, $4)
       RETURNING id, token`,
      [projectId, userId, inviteeEmail, token]
    )

    response.status(201).json({
      token: result.rows[0].token,
      projectName: project.rows[0].project_name,
    })
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Unable to create invite" })
  }
})

app.get("/api/invites/:token", async (request, response) => {
  try {
    const { token } = request.params
    const result = await query(
      `SELECT pm.id, pm.status, pm.invitee_email, pc.project_name, u.full_name AS inviter_name
       FROM project_members pm
       JOIN project_calendars pc ON pc.id = pm.project_calendar_id
       JOIN users u ON u.id = pm.inviter_user_id
       WHERE pm.token = $1`,
      [token]
    )
    if (result.rowCount === 0) {
      return response.status(404).json({ error: "Invite not found or expired" })
    }
    const row = result.rows[0]
    response.json({
      id: row.id,
      status: row.status,
      projectName: row.project_name,
      inviterName: row.inviter_name,
      inviteeEmail: row.invitee_email,
    })
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Unable to fetch invite" })
  }
})

app.post("/api/invites/:token/accept", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) return

    const { token } = request.params
    const result = await query(
      `SELECT pm.id, pm.status, pm.project_calendar_id, pc.project_name
       FROM project_members pm
       JOIN project_calendars pc ON pc.id = pm.project_calendar_id
       WHERE pm.token = $1`,
      [token]
    )
    if (result.rowCount === 0) {
      return response.status(404).json({ error: "Invite not found or expired" })
    }
    const member = result.rows[0]
    if (member.status === "accepted") {
      return response.json({ ok: true, projectId: member.project_calendar_id, projectName: member.project_name, alreadyAccepted: true })
    }
    await query(
      `UPDATE project_members SET user_id = $1, status = 'accepted', updated_at = NOW() WHERE token = $2`,
      [userId, token]
    )
    response.json({ ok: true, projectId: member.project_calendar_id, projectName: member.project_name })
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Unable to accept invite" })
  }
})

app.get("/api/project-calendars/:id/members", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) return

    const projectId = Number(request.params.id)
    const access = await hasProjectAccess(userId, projectId)
    if (!access) return response.status(403).json({ error: "Access denied" })

    const result = await query(
      `SELECT pm.id, pm.invitee_email, pm.status, pm.token, pm.created_at,
              u.full_name, u.email AS user_email
       FROM project_members pm
       LEFT JOIN users u ON u.id = pm.user_id
       WHERE pm.project_calendar_id = $1
       ORDER BY pm.created_at DESC`,
      [projectId]
    )
    response.json({
      members: result.rows.map((r) => ({
        id: r.id,
        inviteeEmail: r.invitee_email,
        status: r.status,
        token: r.token,
        createdAt: r.created_at,
        fullName: r.full_name || null,
        userEmail: r.user_email || null,
      })),
    })
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Unable to fetch members" })
  }
})

app.delete("/api/project-calendars/:id/members/:memberId", async (request, response) => {
  try {
    const userId = getAuthenticatedUserId(request, response)
    if (!userId) return

    const projectId = Number(request.params.id)
    const memberId = Number(request.params.memberId)

    // Only the owner can remove members
    const project = await query(
      "SELECT id FROM project_calendars WHERE id = $1 AND user_id = $2",
      [projectId, userId]
    )
    if (project.rowCount === 0) {
      return response.status(403).json({ error: "Only the project owner can remove members" })
    }
    await query("DELETE FROM project_members WHERE id = $1 AND project_calendar_id = $2", [memberId, projectId])
    response.json({ ok: true })
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Unable to remove member" })
  }
})

// AI Content Generation Endpoints
const deepSeekApiUrl = process.env.DEEPSEEK_API_URL || "https://api.deepseek.com/chat/completions"
const deepSeekModel = process.env.DEEPSEEK_MODEL || "deepseek-chat"

async function generateDeepSeekText(prompt) {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    const error = new Error("DeepSeek API key is not configured")
    error.status = 503
    throw error
  }

  const response = await fetch(deepSeekApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: deepSeekModel,
      messages: [
        {
          role: "system",
          content: "You are a concise social media content assistant.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 300,
    }),
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(payload?.error?.message || "DeepSeek request failed")
    error.status = response.status
    throw error
  }

  const text = payload?.choices?.[0]?.message?.content
  if (!text || typeof text !== "string") {
    throw new Error("DeepSeek returned an empty response")
  }

  return text.trim()
}

app.post("/api/ai/generate", async (request, response) => {
  try {
    if (!process.env.DEEPSEEK_API_KEY) {
      return response.status(503).json({ error: "DeepSeek API key is not configured" })
    }

    const { topic, projectName } = request.body

    if (!topic || topic.trim().length === 0) {
      return response.status(400).json({ error: "Topic is required" })
    }

    const prompt = `You are a social media content expert. Generate a single engaging social media post about the following topic for the ${projectName || "general"} project.

Topic: ${topic}

Requirements:
- Keep it concise and engaging (150-280 characters for optimal social reach)
- Use a conversational, friendly tone
- Include relevant emojis if appropriate
- Make it actionable or thought-provoking
- No hashtags unless essential

Generate just the post content, nothing else.`

    const generatedPost = await generateDeepSeekText(prompt)

    response.json({ post: generatedPost })
  } catch (error) {
    console.error("AI generation error:", error)

    const status = error?.status
    if (status === 401 || status === 403) {
      return response.status(502).json({ error: "DeepSeek API key is invalid" })
    }

    if (status === 429) {
      return response.status(429).json({ error: "DeepSeek rate limit exceeded. Please wait and try again." })
    }

    if (status === 503) {
      return response.status(503).json({ error: "DeepSeek API key is not configured" })
    }

    response.status(500).json({ error: "Failed to generate post" })
  }
})

app.post("/api/ai/improve", async (request, response) => {
  try {
    if (!process.env.DEEPSEEK_API_KEY) {
      return response.status(503).json({ error: "DeepSeek API key is not configured" })
    }

    const { text, projectName } = request.body

    if (!text || text.trim().length === 0) {
      return response.status(400).json({ error: "Post text is required" })
    }

    const prompt = `You are a social media content expert. Improve the following social media post while maintaining its core message. Make it more engaging, clearer, and more likely to get engagement.

Original post:
${text}

Project: ${projectName || "general"}

Requirements:
- Keep it concise and engaging (150-280 characters for optimal social reach)
- Use a conversational, friendly tone
- Include relevant emojis if appropriate
- Make it actionable or thought-provoking
- Maintain the original intent
- No hashtags unless essential

Provide just the improved post content, nothing else.`

    const improvedPost = await generateDeepSeekText(prompt)

    response.json({ post: improvedPost })
  } catch (error) {
    console.error("AI improvement error:", error)

    const status = error?.status
    if (status === 401 || status === 403) {
      return response.status(502).json({ error: "DeepSeek API key is invalid" })
    }

    if (status === 429) {
      return response.status(429).json({ error: "DeepSeek rate limit exceeded. Please wait and try again." })
    }

    if (status === 503) {
      return response.status(503).json({ error: "DeepSeek API key is not configured" })
    }

    response.status(500).json({ error: "Failed to improve post" })
  }
})

async function start() {
  try {
    await ensureSchema()
    app.listen(port, () => {
      console.log(`Backend API running on http://localhost:${port}`)
    })
  } catch (error) {
    console.error("Failed to start backend:", error)
    process.exit(1)
  }
}

start()

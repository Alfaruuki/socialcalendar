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

app.get("/api/project-calendars", async (_request, response) => {
  try {
    const result = await query(
      `
        SELECT id, project_name, brand_message, theme_plans, created_at, updated_at
        FROM project_calendars
        ORDER BY created_at DESC
      `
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
    const projectId = Number(request.params.id)
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return response.status(400).json({ error: "Invalid project calendar id" })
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
    const projectName = String(request.body?.projectName || "").trim()
    const brandMessage = String(request.body?.brandMessage || "").trim()
    const themePlans = Array.isArray(request.body?.themePlans) ? request.body.themePlans : []

    if (!projectName) {
      return response.status(400).json({ error: "projectName is required" })
    }

    const created = await query(
      `
        INSERT INTO project_calendars (project_name, brand_message, theme_plans)
        VALUES ($1, $2, $3::jsonb)
        RETURNING id, project_name, brand_message, theme_plans, created_at, updated_at
      `,
      [projectName, brandMessage, JSON.stringify(themePlans)]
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
    const projectId = parseOptionalProjectId(_request.query?.projectId)

    const result = await query(
      `
        SELECT id, day, date_label, theme, format, message, status, created_at, updated_at
        FROM schedule_posts
        WHERE ($1::integer IS NULL AND project_calendar_id IS NULL)
           OR project_calendar_id = $1
        ORDER BY created_at ASC
      `
      ,
      [projectId]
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
    const items = Array.isArray(request.body?.items) ? request.body.items : null
    const projectId = parseOptionalProjectId(request.body?.projectCalendarId)

    if (!items) {
      return response.status(400).json({ error: "items array is required" })
    }

    const client = await pool.connect()

    try {
      await client.query("BEGIN")
      if (projectId) {
        await client.query("DELETE FROM schedule_posts WHERE project_calendar_id = $1", [projectId])
      } else {
        await client.query("DELETE FROM schedule_posts WHERE project_calendar_id IS NULL")
      }

      for (const item of items) {
        const day = item.day
        const dateLabel = item.date ?? item.dateLabel
        const theme = item.theme
        const format = item.format
        const message = item.message ?? ""
        const status = item.status ?? (message.trim() ? "available" : "pending")

        if (!day || !dateLabel || !theme || !format) {
          await client.query("ROLLBACK")
          return response.status(400).json({ error: "Each item must include day, date/dateLabel, theme, and format" })
        }

        await client.query(
          `
            INSERT INTO schedule_posts (project_calendar_id, day, date_label, theme, format, message, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
          `,
          [projectId, day, dateLabel, theme, format, message, status]
        )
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
        SELECT id, day, date_label, theme, format, message, status, created_at, updated_at
        FROM schedule_posts
        WHERE ($1::integer IS NULL AND project_calendar_id IS NULL)
           OR project_calendar_id = $1
        ORDER BY id ASC
      `
      ,
      [projectId]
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
    const {
      day,
      dateLabel,
      theme,
      format,
      message = "",
      status = "pending",
      projectCalendarId,
    } = request.body || {}
    const normalizedProjectId = parseOptionalProjectId(projectCalendarId)

    if (!day || !dateLabel || !theme || !format) {
      return response.status(400).json({
        error: "day, dateLabel, theme, and format are required",
      })
    }

    const result = await query(
      `
        INSERT INTO schedule_posts (project_calendar_id, day, date_label, theme, format, message, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, project_calendar_id, day, date_label, theme, format, message, status, created_at, updated_at
      `,
      [normalizedProjectId, day, dateLabel, theme, format, message, status]
    )

    response.status(201).json({ item: result.rows[0] })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to create post",
    })
  }
})

app.delete("/api/posts/:id", async (request, response) => {
  try {
    const id = Number(request.params.id)
    if (Number.isNaN(id)) {
      return response.status(400).json({ error: "Invalid post id" })
    }

    const result = await query("DELETE FROM schedule_posts WHERE id = $1 RETURNING id", [id])
    if (result.rowCount === 0) {
      return response.status(404).json({ error: "Post not found" })
    }

    response.json({ ok: true })
  } catch (error) {
    response.status(500).json({
      error: error instanceof Error ? error.message : "Unable to delete post",
    })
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

const express = require("express")
const cors = require("cors")
require("dotenv").config()

const { ensureSchema, query, testDatabase, pool } = require("./db")

const app = express()
const port = Number(process.env.PORT || 4000)
const corsOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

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

app.get("/api/posts", async (_request, response) => {
  try {
    const result = await query(
      `
        SELECT id, day, date_label, theme, format, message, status, created_at, updated_at
        FROM schedule_posts
        ORDER BY created_at DESC
      `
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

    if (!items) {
      return response.status(400).json({ error: "items array is required" })
    }

    const client = await pool.connect()

    try {
      await client.query("BEGIN")
      await client.query("DELETE FROM schedule_posts")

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
            INSERT INTO schedule_posts (day, date_label, theme, format, message, status)
            VALUES ($1, $2, $3, $4, $5, $6)
          `,
          [day, dateLabel, theme, format, message, status]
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
        ORDER BY id ASC
      `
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
    const { day, dateLabel, theme, format, message = "", status = "pending" } = request.body || {}

    if (!day || !dateLabel || !theme || !format) {
      return response.status(400).json({
        error: "day, dateLabel, theme, and format are required",
      })
    }

    const result = await query(
      `
        INSERT INTO schedule_posts (day, date_label, theme, format, message, status)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, day, date_label, theme, format, message, status, created_at, updated_at
      `,
      [day, dateLabel, theme, format, message, status]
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

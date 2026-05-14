const { Pool } = require("pg")
require("dotenv").config()

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  console.warn("DATABASE_URL is not set. The backend will not be able to connect to Postgres.")
}

const useSsl =
  process.env.DATABASE_SSL === "true" ||
  (connectionString ? !connectionString.includes("localhost") && !connectionString.includes("127.0.0.1") : false)

const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
  max: Number(process.env.PGPOOL_MAX || 10),
})

async function query(text, params) {
  return pool.query(text, params)
}

async function ensureSchema() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS schedule_posts (
      id SERIAL PRIMARY KEY,
      day TEXT NOT NULL,
      date_label TEXT NOT NULL,
      theme TEXT NOT NULL,
      format TEXT NOT NULL,
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS content_repository_items (
      id SERIAL PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      link TEXT NOT NULL,
      snippet TEXT NOT NULL,
      image TEXT NOT NULL,
      expiration TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)
}

async function testDatabase() {
  const result = await query("SELECT NOW() AS now, current_database() AS database")
  return result.rows[0]
}

module.exports = {
  pool,
  query,
  ensureSchema,
  testDatabase,
}

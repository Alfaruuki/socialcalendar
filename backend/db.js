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
    CREATE TABLE IF NOT EXISTS project_calendars (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      project_name TEXT NOT NULL,
      brand_message TEXT NOT NULL DEFAULT '',
      theme_plans JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)

  await query(`
    ALTER TABLE project_calendars
    ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;
  `)

  const houseriteThemePlans = [
    {
      id: "expose-protect",
      day: "Monday",
      name: "Expose & Protect",
      subtitle: "Trust & Verification",
      emotion: "Fear → Relief",
      what: "This is your shield pillar. It positions Houserite as the protector of house seekers against a predatory system. You are not just listing houses—you are exposing the scams that terrify your audience and showing them exactly how you keep them safe.",
      emotion_text: "Fear → Relief. Your audience is scared of losing their money. This pillar acknowledges that fear is rational and shows them the proof that you are the solution.",
      message: "The market is dangerous. We make it safe. Here is the proof.",
      content_examples: [
        "Behind-the-scenes verification footage at a property gate with documents in hand.",
        "We visited X listings this week. Only Y were real. Show the numbers.",
        "Step-by-step breakdown of a common scam and how to avoid it.",
      ],
      caption_style: "Direct, investigative, protective energy. Lead with a shocking fact or real story and end with a safety-first CTA.",
    },
    {
      id: "money-math",
      day: "Tuesday",
      name: "Money Math",
      subtitle: "Education & Transparency",
      emotion: "Confusion → Clarity",
      what: "This is your teacher pillar. Houserite gives renters and buyers transparent information about what homes really cost, so they can plan without fear or guesswork.",
      emotion_text: "Confusion → Clarity. This pillar puts a calculator in their hands and walks them through the real numbers.",
      message: "Nobody tells you the full cost. We do. Here is your money, explained.",
      content_examples: [
        "Total true cost of renting: rent, agency, agreement, damage deposit, service charge.",
        "Rent-to-income ratio calculator for different salary levels.",
        "Rent vs buy comparison for specific neighborhoods.",
      ],
      caption_style: "Patient, authoritative, and clear. Use real naira figures and break complex ideas into simple steps.",
    },
    {
      id: "direct-link",
      day: "Wednesday",
      name: "The Direct Link",
      subtitle: "How Houserite Works",
      emotion: "Frustration → Empowerment",
      what: "This is your product pillar. It explains and proves Houserite's unique value proposition: cutting out the middleman and creating a direct line between landlord and seeker.",
      emotion_text: "Frustration → Empowerment. Your audience is tired of being passed around, paying multiple people, and never getting straight answers.",
      message: "You do not need an agent. You need a direct link. That is what we built.",
      content_examples: [
        "The traditional way vs the Houserite way in a simple diagram.",
        "Why an honest landlord switched from agents to Houserite.",
        "Step-by-step: what happens after you click Contact Landlord.",
      ],
      caption_style: "Clear, confident, and bold. Use simple diagrams and before/after comparisons.",
    },
    {
      id: "victory-stories",
      day: "Thursday",
      name: "Victory Stories",
      subtitle: "Social Proof & Community",
      emotion: "Doubt → Belief",
      what: "This is your heart pillar. Real customer stories show people that Houserite works in the real world and that peace of mind is possible.",
      emotion_text: "Doubt → Belief. Don't believe us. Believe them.",
      message: "Real people. Real homes. Real peace. It happened for them. It can happen for you.",
      content_examples: [
        "Client WhatsApp screenshots with permission.",
        "Short video testimonial from a happy tenant.",
        "Before-and-after: stress message vs victory photo.",
      ],
      caption_style: "Warm, emotional, and celebratory. Let the client's own words carry the weight.",
    },
    {
      id: "engagement",
      day: "Friday",
      name: "Engagement",
      subtitle: "Interactive & Community-Building",
      emotion: "Passive → Active",
      what: "This is your playground pillar. The goal is to get the audience talking, tapping, and sharing so the algorithm boosts the rest of your content.",
      emotion_text: "Passive scrolling → Active participation.",
      message: "We are not just a platform. We are a community. Your opinion matters here.",
      content_examples: [
        "This or That polls with property images.",
        "Guess the rent and reveal the answer.",
        "Ask the audience what their dream home must have.",
      ],
      caption_style: "Playful, short, and inviting. Let the poll or quiz do the heavy lifting.",
    },
    {
      id: "lifestyle-aspiration",
      day: "Saturday",
      name: "Lifestyle & Aspiration",
      subtitle: "Brand Values & Vision",
      emotion: "Longing → Inspiration",
      what: "This is your soul pillar. It sells the feeling of home, the pride of ownership, and the vision of what life looks like after someone uses Houserite.",
      emotion_text: "Longing → Inspiration. Show them what the grind is for.",
      message: "The goal is not just a house. The goal is peace, soft life, and a place that is truly yours.",
      content_examples: [
        "Cinematic walkthroughs with a soft soundtrack.",
        "Team spotlight and founder story.",
        "Beautiful property photos with quotes about peace and family.",
      ],
      caption_style: "Warm, poetic, aspirational, and brief. Let the visual do most of the work.",
    },
  ]

  const existingHouserite = await query(
    `
      SELECT id
      FROM project_calendars
      WHERE LOWER(project_name) = LOWER($1)
      LIMIT 1
    `,
    ["Houserite"]
  )

  if (existingHouserite.rowCount === 0) {
    await query(
      `
        INSERT INTO project_calendars (user_id, project_name, brand_message, theme_plans)
        VALUES ($1, $2, $3, $4::jsonb)
      `,
      [
        null,
        "Houserite",
        "Show home seekers a safer, more direct way to find verified homes.",
        JSON.stringify(houseriteThemePlans),
      ]
    )
  }

  await query(`
    CREATE TABLE IF NOT EXISTS schedule_posts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      project_calendar_id INTEGER REFERENCES project_calendars(id) ON DELETE CASCADE,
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
    ALTER TABLE schedule_posts
    ADD COLUMN IF NOT EXISTS project_calendar_id INTEGER REFERENCES project_calendars(id) ON DELETE CASCADE;
  `)

  await query(`
    ALTER TABLE schedule_posts
    ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;
  `)

  await query(`
    UPDATE schedule_posts sp
    SET user_id = pc.user_id
    FROM project_calendars pc
    WHERE sp.project_calendar_id = pc.id
      AND sp.user_id IS NULL
      AND pc.user_id IS NOT NULL;
  `)

  await query(`
    ALTER TABLE schedule_posts
    ADD COLUMN IF NOT EXISTS hook_checked BOOLEAN NOT NULL DEFAULT FALSE;
  `)

  await query(`
    ALTER TABLE schedule_posts
    ADD COLUMN IF NOT EXISTS value_checked BOOLEAN NOT NULL DEFAULT FALSE;
  `)

  await query(`
    ALTER TABLE schedule_posts
    ADD COLUMN IF NOT EXISTS cta_checked BOOLEAN NOT NULL DEFAULT FALSE;
  `)

  await query(`
    ALTER TABLE schedule_posts
    ADD COLUMN IF NOT EXISTS format_fit_checked BOOLEAN NOT NULL DEFAULT FALSE;
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS project_members (
      id SERIAL PRIMARY KEY,
      project_calendar_id INTEGER NOT NULL REFERENCES project_calendars(id) ON DELETE CASCADE,
      inviter_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      invitee_email TEXT NOT NULL DEFAULT '',
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      token TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS project_user_post_counts (
      project_calendar_id INTEGER NOT NULL REFERENCES project_calendars(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      post_count INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (project_calendar_id, user_id)
    );
  `)

  await query(`
    DELETE FROM project_user_post_counts;
  `)

  await query(`
    INSERT INTO project_user_post_counts (project_calendar_id, user_id, post_count, updated_at)
    SELECT project_calendar_id, user_id, COUNT(*)::int, NOW()
    FROM schedule_posts
    WHERE project_calendar_id IS NOT NULL
      AND user_id IS NOT NULL
    GROUP BY project_calendar_id, user_id;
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

  await query(`
    CREATE TABLE IF NOT EXISTS email_otps (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      code TEXT NOT NULL,
      used BOOLEAN NOT NULL DEFAULT FALSE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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

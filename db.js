import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seedSampleEvents } from "./seed.js";

const file = process.env.DATABASE_FILE || "./data/events.sqlite";
if (file !== ":memory:") fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
export const db = new Database(file);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_code TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  venue TEXT NOT NULL,
  category TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ticket_price REAL NOT NULL CHECK(ticket_price >= 0),
  seats_available INTEGER NOT NULL CHECK(seats_available >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  event_id INTEGER NOT NULL REFERENCES events(id),
  tickets INTEGER NOT NULL CHECK(tickets >= 1),
  total_price REAL NOT NULL,
  booked_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed','cancelled'))
);
CREATE INDEX IF NOT EXISTS idx_events_starts_at ON events(starts_at);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
`);

const eventColumns = new Set(db.prepare("PRAGMA table_info(events)").all().map(column => column.name));
if (!eventColumns.has("description")) db.exec("ALTER TABLE events ADD COLUMN description TEXT NOT NULL DEFAULT ''");
if (!eventColumns.has("image_url")) db.exec("ALTER TABLE events ADD COLUMN image_url TEXT NOT NULL DEFAULT ''");

seedSampleEvents(db);

import { db } from "./db.js";
import { badRequest, notFound } from "./errors.js";

const now = () => new Date();
const validDate = (value) => value && !Number.isNaN(new Date(value).getTime());

export function listEvents(query = {}) {
  const clauses = ["datetime(starts_at) > datetime(?)"];
  const values = [now().toISOString()];
  const add = (sql, value) => { if (value !== undefined && value !== "") { clauses.push(sql); values.push(value); } };
  add("name LIKE ?", query.name ? `%${query.name}%` : "");
  add("venue LIKE ?", query.venue ? `%${query.venue}%` : "");
  add("category = ?", query.category);
  add("date(starts_at) >= date(?)", query.from);
  add("date(starts_at) <= date(?)", query.to);
  add("ticket_price >= ?", query.minPrice);
  add("ticket_price <= ?", query.maxPrice);
  return db.prepare(`SELECT * FROM events WHERE ${clauses.join(" AND ")} ORDER BY starts_at ASC`).all(...values);
}

export function createEvent(data) {
  validateEvent(data);
  try {
    const result = db.prepare(`INSERT INTO events(event_code,name,description,image_url,venue,category,starts_at,ticket_price,seats_available)
      VALUES(@event_code,@name,@description,@image_url,@venue,@category,@starts_at,@ticket_price,@seats_available)`)
      .run({ description: "", image_url: "", ...data });
    return getEvent(Number(result.lastInsertRowid));
  } catch (error) {
    if (String(error.code).includes("CONSTRAINT")) throw badRequest("Event code already exists.");
    throw error;
  }
}

export function updateEvent(id, data) {
  const current = getEvent(id);
  const merged = { ...current, ...data };
  validateEvent(merged);
  try {
    db.prepare(`UPDATE events SET event_code=@event_code,name=@name,description=@description,image_url=@image_url,venue=@venue,category=@category,
      starts_at=@starts_at,ticket_price=@ticket_price,seats_available=@seats_available WHERE id=@id`)
      .run({ ...merged, id });
    return getEvent(id);
  } catch (error) {
    if (String(error.code).includes("CONSTRAINT")) throw badRequest("Event code already exists.");
    throw error;
  }
}

export function getEvent(id) {
  const event = db.prepare("SELECT * FROM events WHERE id=?").get(id);
  if (!event) throw notFound("Event not found.");
  return event;
}

export function deleteEvent(id) {
  getEvent(id);
  const used = db.prepare("SELECT COUNT(*) AS count FROM bookings WHERE event_id=?").get(id).count;
  if (used) throw badRequest("Events with booking history cannot be deleted.");
  db.prepare("DELETE FROM events WHERE id=?").run(id);
}

export function addSeats(id, seats) {
  if (!Number.isInteger(seats) || seats < 1) throw badRequest("Seats must be a whole number of at least 1.");
  getEvent(id);
  db.prepare("UPDATE events SET seats_available=seats_available+? WHERE id=?").run(seats, id);
  return getEvent(id);
}

export function validateEvent(data) {
  if (!data.event_code?.trim() || !data.name?.trim() || !data.venue?.trim() || !data.category?.trim())
    throw badRequest("Event code, name, venue and category are required.");
  if (!validDate(data.starts_at)) throw badRequest("A valid event date and time is required.");
  if (new Date(data.starts_at) <= now()) throw badRequest("New events must be scheduled in the future.");
  if (!Number.isFinite(Number(data.ticket_price)) || Number(data.ticket_price) < 0)
    throw badRequest("Ticket price must be zero or greater.");
  if (!Number.isInteger(Number(data.seats_available)) || Number(data.seats_available) < 0)
    throw badRequest("Available seats must be a whole number of zero or greater.");
  data.event_code = data.event_code.trim().toUpperCase();
}

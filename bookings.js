import { db } from "./db.js";
import { badRequest, forbidden, notFound } from "./errors.js";

export function bookTickets(userId, eventId, tickets) {
  if (!Number.isInteger(tickets) || tickets < 1) throw badRequest("Ticket count must be a whole number of at least 1.");
  const transaction = db.transaction(() => {
    const event = db.prepare("SELECT * FROM events WHERE id=?").get(eventId);
    if (!event) throw notFound("Event not found.");
    if (new Date(event.starts_at) <= new Date()) throw badRequest("This event has already started or passed.");
    if (tickets > event.seats_available) throw badRequest("Not enough seats available.");
    db.prepare("UPDATE events SET seats_available=seats_available-? WHERE id=?").run(tickets, eventId);
    const bookedAt = new Date().toISOString();
    const result = db.prepare(`INSERT INTO bookings(user_id,event_id,tickets,total_price,booked_at,status)
      VALUES(?,?,?,?,?,'confirmed')`).run(userId, eventId, tickets, Number(event.ticket_price) * tickets, bookedAt);
    return db.prepare("SELECT * FROM bookings WHERE id=?").get(Number(result.lastInsertRowid));
  });
  return transaction();
}

export function myBookings(userId) {
  return db.prepare(`SELECT b.*, e.name AS event_name, e.venue, e.starts_at, e.event_code
    FROM bookings b JOIN events e ON e.id=b.event_id WHERE b.user_id=? ORDER BY b.booked_at DESC`).all(userId);
}

export function cancelBooking(userId, bookingId) {
  const transaction = db.transaction(() => {
    const booking = db.prepare("SELECT * FROM bookings WHERE id=?").get(bookingId);
    if (!booking) throw notFound("Booking not found.");
    if (booking.user_id !== userId) throw forbidden("You can cancel only your own bookings.");
    if (booking.status === "cancelled") throw badRequest("This booking has already been cancelled.");
    const event = db.prepare("SELECT * FROM events WHERE id=?").get(booking.event_id);
    if (new Date(event.starts_at) <= new Date()) throw badRequest("Bookings cannot be cancelled after the event starts.");
    db.prepare("UPDATE bookings SET status='cancelled' WHERE id=?").run(bookingId);
    db.prepare("UPDATE events SET seats_available=seats_available+? WHERE id=?").run(booking.tickets, booking.event_id);
    return db.prepare("SELECT * FROM bookings WHERE id=?").get(bookingId);
  });
  return transaction();
}

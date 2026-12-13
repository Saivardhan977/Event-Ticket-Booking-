import express from "express";
import cors from "cors";
import { register, login, authenticate, adminOnly } from "./auth.js";
import { listEvents, getEvent, createEvent, updateEvent, deleteEvent, addSeats } from "./events.js";
import { bookTickets, myBookings, cancelBooking } from "./bookings.js";
import { HttpError } from "./errors.js";

export const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || true }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "event-booking-api" }));
app.post("/api/auth/register", (req, res, next) => { try { res.status(201).json({ user: register(req.body) }); } catch(e) { next(e); } });
app.post("/api/auth/login", (req, res, next) => { try { res.json(login(req.body)); } catch(e) { next(e); } });

app.get("/api/events", (req, res) => res.json(listEvents(req.query)));
app.get("/api/events/search", (req, res) => res.json(listEvents(req.query)));
app.get("/api/events/:id", (req, res, next) => { try { res.json(getEvent(Number(req.params.id))); } catch(e) { next(e); } });
app.post("/api/events", authenticate, adminOnly, (req, res, next) => { try { res.status(201).json(createEvent(req.body)); } catch(e) { next(e); } });
app.put("/api/events/:id", authenticate, adminOnly, (req, res, next) => { try { res.json(updateEvent(Number(req.params.id), req.body)); } catch(e) { next(e); } });
app.delete("/api/events/:id", authenticate, adminOnly, (req, res, next) => { try { deleteEvent(Number(req.params.id)); res.status(204).end(); } catch(e) { next(e); } });
app.post("/api/events/:id/add-seats", authenticate, adminOnly, (req, res, next) => { try { res.json(addSeats(Number(req.params.id), req.body.seats)); } catch(e) { next(e); } });
app.post("/api/events/:id/book", authenticate, (req, res, next) => { try { res.status(201).json(bookTickets(req.user.id, Number(req.params.id), req.body.tickets)); } catch(e) { next(e); } });
app.get("/api/bookings/me", authenticate, (req, res) => res.json(myBookings(req.user.id)));
app.post("/api/bookings/:id/cancel", authenticate, (req, res, next) => { try { res.json(cancelBooking(req.user.id, Number(req.params.id))); } catch(e) { next(e); } });

app.use((err, _req, res, _next) => {
  const status = err instanceof HttpError ? err.status : 500;
  res.status(status).json({ error: status === 500 ? "Internal server error" : err.message });
});

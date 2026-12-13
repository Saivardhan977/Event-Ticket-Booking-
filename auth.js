import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { db } from "./db.js";
import { badRequest, unauthorized, forbidden } from "./errors.js";

const secret = () => process.env.JWT_SECRET || "development-only-change-me";

export function register({ name, email, password }) {
  if (!name?.trim() || !email?.trim() || !password || password.length < 8)
    throw badRequest("Name, valid email and a password of at least 8 characters are required.");
  const normalized = email.trim().toLowerCase();
  try {
    const result = db.prepare("INSERT INTO users(name,email,password_hash) VALUES(?,?,?)")
      .run(name.trim(), normalized, bcrypt.hashSync(password, 10));
    return { id: Number(result.lastInsertRowid), name: name.trim(), email: normalized, role: "user" };
  } catch (error) {
    if (String(error.code).includes("CONSTRAINT")) throw badRequest("An account with this email already exists.");
    throw error;
  }
}

export function login({ email, password }) {
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email?.trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password || "", user.password_hash))
    throw unauthorized("Invalid email or password.");
  const token = jwt.sign({ id: user.id, role: user.role }, secret(), { expiresIn: "12h" });
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

export function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) throw unauthorized();
    req.user = jwt.verify(header.slice(7), secret());
    next();
  } catch (error) { next(error.status ? error : unauthorized("Invalid or expired token.")); }
}

export function adminOnly(req, _res, next) {
  if (req.user?.role !== "admin") return next(forbidden("Admin access required."));
  next();
}

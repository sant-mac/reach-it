import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb } from "../db.js";
import { JWT_SECRET } from "../config.js";

const router = Router();

function validateRegisterPayload(body) {
  if (!body.name?.trim()) return "El nombre es obligatorio";
  if (!body.email?.trim() || !body.email.includes("@")) return "Email invalido";
  if (!body.password || body.password.length < 6) return "La contrasena debe tener al menos 6 caracteres";
  return null;
}

router.post("/register", async (req, res) => {
  const error = validateRegisterPayload(req.body);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const db = await getDb();
  const { name, email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await db.get("SELECT id FROM users WHERE email = ?", normalizedEmail);

  if (existingUser) {
    return res.status(409).json({ message: "El email ya esta registrado" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await db.run(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'user')",
    [name.trim(), normalizedEmail, passwordHash]
  );

  return res.status(201).json({
    id: result.lastID,
    name: name.trim(),
    email: normalizedEmail,
    role: "user",
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    return res.status(400).json({ message: "Email y contrasena son obligatorios" });
  }

  const db = await getDb();
  const user = await db.get("SELECT * FROM users WHERE email = ?", email.trim().toLowerCase());

  if (!user) {
    return res.status(401).json({ message: "Credenciales invalidas" });
  }

  const isValidPassword = await bcrypt.compare(password, user.password_hash);

  if (!isValidPassword) {
    return res.status(401).json({ message: "Credenciales invalidas" });
  }

  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

  return res.json({ token, user: payload });
});

export default router;

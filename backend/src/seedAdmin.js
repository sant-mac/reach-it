import bcrypt from "bcryptjs";
import { initDb } from "./db.js";

async function seedAdmin() {
  const db = await initDb();
  const email = "admin@reachit.com";
  const existing = await db.get("SELECT id FROM users WHERE email = ?", email);

  if (existing) {
    console.log("Admin already exists");
    return;
  }

  const passwordHash = await bcrypt.hash("admin123", 10);
  await db.run(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
    ["Reach It Admin", email, passwordHash]
  );

  console.log("Admin created: admin@reachit.com / admin123");
}

seedAdmin().catch((error) => {
  console.error(error);
  process.exit(1);
});

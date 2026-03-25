import initSqlJs from "sql.js";
import * as fs from "fs";

const dbPath = process.env.DATABASE_URL?.replace("sqlite://", "").replace("file:", "") || "./data.db";

async function seedDb() {
  console.log("Seeding database at:", dbPath);

  const SQL = await initSqlJs();
  
  if (!fs.existsSync(dbPath)) {
    console.error("Database file not found. Run init-db first.");
    process.exit(1);
  }

  const fileBuffer = fs.readFileSync(dbPath);
  const db = new SQL.Database(fileBuffer);

  // Insert sample employees
  const employees = [
    { name: "Marie Dupont", email: "marie@example.com", role: "employee", total_leave_days: 25 },
    { name: "Jean Martin", email: "jean@example.com", role: "employee", total_leave_days: 25 },
    { name: "Sophie Bernard", email: "sophie@example.com", role: "employee", total_leave_days: 25 },
    { name: "Pierre Leroy", email: "pierre@example.com", role: "employee", total_leave_days: 25 },
    { name: "Admin User", email: "admin@example.com", role: "admin", total_leave_days: 30 },
  ];

  for (const emp of employees) {
    try {
      db.run(
        `INSERT OR IGNORE INTO employees (name, email, role, total_leave_days) VALUES (?, ?, ?, ?)`,
        [emp.name, emp.email, emp.role, emp.total_leave_days]
      );
    } catch (e) {
      console.log(`Employee ${emp.email} already exists`);
    }
  }

  // Save the database to file
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);

  console.log("Database seeded successfully!");
  db.close();
}

seedDb().catch(console.error);
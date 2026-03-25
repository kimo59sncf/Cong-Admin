import { Router, type IRouter } from "express";
import { db, employeesTable, loginSchema } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// Admin login endpoint
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    
    const [admin] = await db
      .select()
      .from(employeesTable)
      .where(eq(employeesTable.email, email));
    
    if (!admin || admin.role !== 'admin') {
      return res.status(401).json({ error: "Accès non autorisé" });
    }
    
    if (admin.password !== password) {
      return res.status(401).json({ error: "Mot de passe incorrect" });
    }
    
    // Return admin without password
    const { password: _, ...adminWithoutPassword } = admin;
    res.json({ 
      message: "Connexion réussie", 
      admin: adminWithoutPassword 
    });
  } catch (err) {
    req.log.error({ err }, "Failed to login");
    res.status(400).json({ error: "Données invalides" });
  }
});

router.get("/employees", async (req, res) => {
  try {
    const employees = await db.select().from(employeesTable);
    // Sort by name in JavaScript since SQLite might have issues with orderBy
    employees.sort((a, b) => a.name.localeCompare(b.name));
    res.json(employees);
  } catch (err) {
    req.log.error({ err }, "Failed to list employees");
    res.status(500).json({ error: "Internal server error", details: String(err) });
  }
});

router.post("/employees", async (req, res) => {
  try {
    const { name, email, role, totalLeaveDays } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "name and email are required" });
    }
    
    const employeeData = {
      name,
      email,
      role: role || "employee",
      totalLeaveDays: totalLeaveDays ?? 25,
    };
    
    req.log.info({ employeeData }, "Creating employee");
    
    const [employee] = await db
      .insert(employeesTable)
      .values(employeeData)
      .returning();
    res.status(201).json(employee);
  } catch (err) {
    req.log.error({ err }, "Failed to create employee");
    res.status(500).json({ error: "Internal server error", details: String(err) });
  }
});

router.get("/employees/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, id));
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json(employee);
  } catch (err) {
    req.log.error({ err }, "Failed to get employee");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

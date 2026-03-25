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

export default router;
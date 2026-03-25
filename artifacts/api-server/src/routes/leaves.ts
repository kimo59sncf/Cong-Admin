import { Router, type IRouter } from "express";
import { db, leavesTable, employeesTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";

const router: IRouter = Router();

function calcBusinessDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

router.get("/leaves", async (req, res) => {
  try {
    const { employeeId, year, month, status } = req.query;
    const conditions = [];

    if (employeeId) {
      conditions.push(eq(leavesTable.employeeId, parseInt(employeeId as string, 10)));
    }
    if (status) {
      conditions.push(eq(leavesTable.status, status as any));
    }
    if (year) {
      conditions.push(sql`strftime('%Y', ${leavesTable.startDate}) = ${year.toString()}`);
    }
    if (month) {
      conditions.push(sql`strftime('%m', ${leavesTable.startDate}) = ${month.toString().padStart(2, '0')}`);
    }

    const leaves = await db
      .select({
        id: leavesTable.id,
        employeeId: leavesTable.employeeId,
        employeeName: employeesTable.name,
        leaveType: leavesTable.leaveType,
        startDate: leavesTable.startDate,
        endDate: leavesTable.endDate,
        totalDays: leavesTable.totalDays,
        reason: leavesTable.reason,
        status: leavesTable.status,
        adminComment: leavesTable.adminComment,
        proposedStartDate: leavesTable.proposedStartDate,
        proposedEndDate: leavesTable.proposedEndDate,
        createdAt: leavesTable.createdAt,
        updatedAt: leavesTable.updatedAt,
      })
      .from(leavesTable)
      .innerJoin(employeesTable, eq(leavesTable.employeeId, employeesTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(leavesTable.createdAt);

    res.json(leaves);
  } catch (err) {
    req.log.error({ err }, "Failed to list leaves");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/leaves", async (req, res) => {
  try {
    const { employeeId, leaveType, startDate, endDate, reason } = req.body;
    if (!employeeId || !leaveType || !startDate || !endDate) {
      return res.status(400).json({ error: "employeeId, leaveType, startDate, and endDate are required" });
    }
    const totalDays = calcBusinessDays(startDate, endDate);
    const [leave] = await db
      .insert(leavesTable)
      .values({ employeeId, leaveType, startDate, endDate, totalDays, reason, status: "pending" })
      .returning();

    const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, employeeId));
    res.status(201).json({ ...leave, employeeName: employee?.name ?? "" });
  } catch (err) {
    req.log.error({ err }, "Failed to create leave");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/leaves/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const [leave] = await db
      .select({
        id: leavesTable.id,
        employeeId: leavesTable.employeeId,
        employeeName: employeesTable.name,
        leaveType: leavesTable.leaveType,
        startDate: leavesTable.startDate,
        endDate: leavesTable.endDate,
        totalDays: leavesTable.totalDays,
        reason: leavesTable.reason,
        status: leavesTable.status,
        adminComment: leavesTable.adminComment,
        proposedStartDate: leavesTable.proposedStartDate,
        proposedEndDate: leavesTable.proposedEndDate,
        createdAt: leavesTable.createdAt,
        updatedAt: leavesTable.updatedAt,
      })
      .from(leavesTable)
      .innerJoin(employeesTable, eq(leavesTable.employeeId, employeesTable.id))
      .where(eq(leavesTable.id, id));

    if (!leave) return res.status(404).json({ error: "Leave not found" });
    res.json(leave);
  } catch (err) {
    req.log.error({ err }, "Failed to get leave");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/leaves/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const { status, adminComment, proposedStartDate, proposedEndDate } = req.body;
    if (!status) return res.status(400).json({ error: "status is required" });

    const updateData: Record<string, any> = {
      status,
      adminComment: adminComment ?? null,
      updatedAt: new Date(),
    };

    if (status === "proposed") {
      if (!proposedStartDate || !proposedEndDate) {
        return res.status(400).json({ error: "proposedStartDate and proposedEndDate are required when status is proposed" });
      }
      updateData.proposedStartDate = proposedStartDate;
      updateData.proposedEndDate = proposedEndDate;
    }

    const [updated] = await db
      .update(leavesTable)
      .set(updateData)
      .where(eq(leavesTable.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Leave not found" });

    const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, updated.employeeId));
    res.json({ ...updated, employeeName: employee?.name ?? "" });
  } catch (err) {
    req.log.error({ err }, "Failed to update leave status");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/leaves/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db.delete(leavesTable).where(eq(leavesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete leave");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/leave-balance/:employeeId", async (req, res) => {
  try {
    const employeeId = parseInt(req.params.employeeId, 10);
    if (isNaN(employeeId)) return res.status(400).json({ error: "Invalid employeeId" });

    const year = req.query.year ? parseInt(req.query.year as string, 10) : new Date().getFullYear();

    const [employee] = await db
      .select()
      .from(employeesTable)
      .where(eq(employeesTable.id, employeeId));

    if (!employee) return res.status(404).json({ error: "Employee not found" });

    const leaves = await db
      .select()
      .from(leavesTable)
      .where(
        and(
          eq(leavesTable.employeeId, employeeId),
          sql`strftime('%Y', ${leavesTable.startDate}) = ${year.toString()}`
        )
      );

    const approvedLeaves = leaves.filter(l => l.status === "approved");
    const pendingLeaves = leaves.filter(l => l.status === "pending" || l.status === "proposed");

    const usedDays = approvedLeaves.reduce((sum, l) => sum + l.totalDays, 0);
    const pendingDays = pendingLeaves.reduce((sum, l) => sum + l.totalDays, 0);
    const remainingDays = employee.totalLeaveDays - usedDays;

    res.json({
      employeeId,
      year,
      totalDays: employee.totalLeaveDays,
      usedDays,
      pendingDays,
      remainingDays,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get leave balance");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
import { z } from "zod/v4";
import { employeesTable } from "./employees";

export const leaveTypeEnum = ["paid", "unpaid", "sick", "maternity", "paternity", "other"] as const;
export const leaveStatusEnum = ["pending", "approved", "rejected", "proposed"] as const;

export const leavesTable = sqliteTable("leaves", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  employeeId: integer("employee_id").notNull().references(() => employeesTable.id, { onDelete: "cascade" }),
  leaveType: text("leave_type", { enum: leaveTypeEnum }).notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  totalDays: integer("total_days").notNull(),
  reason: text("reason"),
  status: text("status", { enum: leaveStatusEnum }).notNull().default("pending"),
  adminComment: text("admin_comment"),
  proposedStartDate: text("proposed_start_date"),
  proposedEndDate: text("proposed_end_date"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const insertLeaveSchema = z.object({
  employeeId: z.number().int().positive(),
  leaveType: z.enum(leaveTypeEnum),
  startDate: z.string(),
  endDate: z.string(),
  totalDays: z.number().int().positive(),
  reason: z.string().optional(),
  status: z.enum(leaveStatusEnum).optional().default("pending"),
  adminComment: z.string().optional(),
  proposedStartDate: z.string().optional(),
  proposedEndDate: z.string().optional(),
});

export type InsertLeave = z.infer<typeof insertLeaveSchema>;
export type Leave = typeof leavesTable.$inferSelect;
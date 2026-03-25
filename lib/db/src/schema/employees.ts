import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
import { z } from "zod/v4";

export const employeesTable = sqliteTable("employees", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password"),
  role: text("role", { enum: ["employee", "admin"] }).notNull().default("employee"),
  totalLeaveDays: integer("total_leave_days").notNull().default(25),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const insertEmployeeSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(["employee", "admin"]).optional().default("employee"),
  totalLeaveDays: z.number().int().positive().optional().default(25),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
export type Employee = typeof employeesTable.$inferSelect;

// Drizzle's description of the tables. The source of truth is db/migrations/*.sql.
import { boolean, date, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import type { Inspection, Outcome, ReasonCategory, ReturnStatus, Role } from "../domain/types";

const when = (name: string) => timestamp(name, { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").$type<Role>().notNull(),
  passwordHash: text("password_hash").notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull(),
  orderDate: date("order_date", { mode: "string" }).notNull(),
  lookupCodeHash: text("lookup_code_hash").notNull(),
});

export const orderLines = pgTable("order_lines", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  product: text("product").notNull(),
  quantity: integer("quantity").notNull(),
});

export const returnRequests = pgTable("return_requests", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  reason: text("reason").notNull(),
  reasonCategory: text("reason_category").$type<ReasonCategory>().notNull(),
  status: text("status").$type<ReturnStatus>().notNull().default("Requested"),
  outcome: text("outcome").$type<Outcome>().notNull(),
  isSpecialCase: boolean("is_special_case").notNull().default(false),
  customerExplanation: text("customer_explanation"),
  createdAt: when("created_at"),
  rejectedAt: timestamp("rejected_at", { withTimezone: true }),
});

export const returnLines = pgTable("return_lines", {
  id: serial("id").primaryKey(),
  returnId: integer("return_id").notNull(),
  orderId: integer("order_id").notNull(),
  orderLineId: integer("order_line_id").notNull(),
  quantity: integer("quantity").notNull(),
  inspection: text("inspection").$type<Inspection>(),
});

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  returnId: integer("return_id").notNull(),
  authorId: integer("author_id").notNull(),
  text: text("text").notNull(),
  createdAt: when("created_at"),
});

export const statusHistory = pgTable("status_history", {
  id: serial("id").primaryKey(),
  returnId: integer("return_id").notNull(),
  fromStatus: text("from_status").$type<ReturnStatus>(),
  toStatus: text("to_status").$type<ReturnStatus>().notNull(),
  changedBy: integer("changed_by").notNull(),
  changedAt: when("changed_at"),
});

export const specialDecisions = pgTable("special_decisions", {
  id: serial("id").primaryKey(),
  returnId: integer("return_id").notNull(),
  decision: text("decision").$type<"approved" | "rejected" | "escalated">().notNull(),
  reason: text("reason").notNull(),
  decidedBy: integer("decided_by").notNull(),
  createdAt: when("created_at"),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id"),
  orderId: integer("order_id"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

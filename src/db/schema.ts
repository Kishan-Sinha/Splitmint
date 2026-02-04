import { pgTable, text, timestamp, uuid, integer } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    avatarUrl: text("avatar_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const groups = pgTable("groups", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    createdBy: uuid("created_by").references(() => users.id).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const participants = pgTable("participants", {
    id: uuid("id").defaultRandom().primaryKey(),
    groupId: uuid("group_id").references(() => groups.id).notNull(),
    name: text("name").notNull(),
    // Optional: link to a registered user if they exist
    userId: uuid("user_id").references(() => users.id),
    avatarUrl: text("avatar_url"),
});

// Enum for split types as text for simplicity
export const expenses = pgTable("expenses", {
    id: uuid("id").defaultRandom().primaryKey(),
    groupId: uuid("group_id").references(() => groups.id).notNull(),
    payerId: uuid("payer_id").references(() => participants.id).notNull(),
    description: text("description").notNull(),
    amount: integer("amount").notNull(), // Store in cents
    date: timestamp("date").defaultNow().notNull(),
    splitType: text("split_type").notNull(), // 'EQUAL', 'PERCENTAGE', 'CUSTOM'
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const expenseSplits = pgTable("expense_splits", {
    id: uuid("id").defaultRandom().primaryKey(),
    expenseId: uuid("expense_id").references(() => expenses.id).notNull(),
    participantId: uuid("participant_id").references(() => participants.id).notNull(),
    amountOwed: integer("amount_owed").notNull(), // Share of the expense this person owes
});

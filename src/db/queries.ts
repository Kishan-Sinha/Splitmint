import { db } from "./index";
import { groups, participants, expenses } from "./schema";
import { eq, asc, desc } from "drizzle-orm";

export async function getGroup(id: string) {
    const [group] = await db.select().from(groups).where(eq(groups.id, id));
    return group;
}

export async function getGroupParticipants(groupId: string) {
    return db.select().from(participants).where(eq(participants.groupId, groupId));
}

export async function getGroupExpenses(groupId: string) {
    return db.select({
        id: expenses.id,
        description: expenses.description,
        amount: expenses.amount,
        date: expenses.date,
        payerId: expenses.payerId,
        payerName: participants.name,
        payerAvatar: participants.avatarUrl,
        splitType: expenses.splitType,
    })
        .from(expenses)
        .leftJoin(participants, eq(expenses.payerId, participants.id))
        .where(eq(expenses.groupId, groupId))
        .orderBy(desc(expenses.date));
}

// Global Queries
export async function getAllGroups() {
    return await db.select().from(groups).orderBy(desc(groups.createdAt));
}

export async function getAllExpenses() {
    return await db.select({
        expense: expenses,
        groupName: groups.name,
        payerName: participants.name
    })
        .from(expenses)
        .innerJoin(groups, eq(expenses.groupId, groups.id))
        .innerJoin(participants, eq(expenses.payerId, participants.id))
        .orderBy(desc(expenses.date));
}

'use server';

import { db } from "@/db";
import { groups, users, participants, expenses, expenseSplits } from "@/db/schema";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function createGroup(formData: FormData) {
    const groupName = formData.get("groupName") as string;
    const userName = formData.get("userName") as string;

    if (!groupName || !userName) {
        throw new Error("Missing fields");
    }

    // 1. Create User (Owner)
    const [newUser] = await db.insert(users).values({
        name: userName,
        email: `temp_${Date.now()}@splitmint.app`, // Mock email for now
    }).returning();

    // 2. Create Group
    const [newGroup] = await db.insert(groups).values({
        name: groupName,
        createdBy: newUser.id,
    }).returning();

    // 3. Add Owner as Participant
    await db.insert(participants).values({
        groupId: newGroup.id,
        name: userName,
        userId: newUser.id,
    });

    redirect(`/groups/${newGroup.id}`);
}

export async function addParticipant(formData: FormData) {
    const groupId = formData.get("groupId") as string;
    const name = formData.get("name") as string;
    const email = formData.get("email") as string || undefined;

    if (!groupId || !name) return;

    let userId = null;
    if (email) {
        const [existingUser] = await db.select().from(users).where(eq(users.email, email));
        if (existingUser) {
            userId = existingUser.id;
        }
    }

    // Create participant, effectively linking the real user if they exist
    await db.insert(participants).values({
        groupId,
        name,
        userId,
    });

    revalidatePath(`/groups/${groupId}`);
    revalidatePath(`/groups/${groupId}/settings`);
}

export async function addExpense(formData: FormData) {
    const groupId = formData.get("groupId") as string;
    const payerId = formData.get("payerId") as string;
    const description = formData.get("description") as string;
    const amountStr = formData.get("amount") as string;
    const splitType = formData.get("splitType") as string || 'EQUAL';

    // Parse custom split data if present
    const splitDataJson = formData.get("splitData") as string;
    const splitData = splitDataJson ? JSON.parse(splitDataJson) : {}; // { userId: value }

    const amount = Math.round(parseFloat(amountStr) * 100); // Store in cents

    // 1. Create Expense
    const [newExpense] = await db.insert(expenses).values({
        groupId,
        payerId,
        description,
        amount,
        splitType,
    }).returning();

    // 2. Fetch Participants
    const groupParticipants = await db.select().from(participants).where(eq(participants.groupId, groupId));

    // 3. Calculate Splits based on Type
    let splitsToInsert: { expenseId: string; participantId: string; amountOwed: number }[] = [];

    if (splitType === 'EQUAL') {
        const count = groupParticipants.length;
        const baseAmount = Math.floor(amount / count);
        const remainder = amount % count;

        splitsToInsert = groupParticipants.map((p, i) => {
            const extra = i < remainder ? 1 : 0;
            return {
                expenseId: newExpense.id,
                participantId: p.id,
                amountOwed: baseAmount + extra,
            };
        });
    }
    else if (splitType === 'PERCENTAGE') {
        let runningTotal = 0;

        splitsToInsert = groupParticipants.map((p, i) => {
            const percentage = splitData[p.id] || 0;
            let share = Math.round(amount * (percentage / 100));

            if (i === groupParticipants.length - 1) {
                share = amount - runningTotal;
            } else {
                runningTotal += share;
            }

            return {
                expenseId: newExpense.id,
                participantId: p.id,
                amountOwed: share,
            };
        });
    }
    else if (splitType === 'EXACT') {
        splitsToInsert = groupParticipants.map((p) => {
            const val = splitData[p.id] || 0;
            return {
                expenseId: newExpense.id,
                participantId: p.id,
                amountOwed: Math.round(val * 100),
            };
        });
    }

    if (splitsToInsert.length > 0) {
        await db.insert(expenseSplits).values(splitsToInsert);
    }

    redirect(`/groups/${groupId}`);
}

export async function settleDebt(formData: FormData) {
    const groupId = formData.get("groupId") as string;
    const fromId = formData.get("fromId") as string;
    const toId = formData.get("toId") as string;
    const amount = parseInt(formData.get("amount") as string);

    // Create a "Payment" expense
    // "From" person paid "To" person.
    // In our expense logic: Payer = From. Split = 100% to "To".
    // This means "From" paid $X, and "To" owes $X. 
    // Wait, standard settlement: Alice owes Bob $50. Alice pays Bob $50.
    // We record: Alice paid $50. Split: Bob owes $50.
    // Net effect: Alice +50, Bob -50.
    // If Alice started at -50 (owing), she goes to 0. Bob started at +50 (owed), goes to 0. Correct.

    const [payment] = await db.insert(expenses).values({
        groupId,
        payerId: fromId,
        description: "Payment",
        amount: amount,
        splitType: 'SETTLEMENT',
    }).returning();

    await db.insert(expenseSplits).values({
        expenseId: payment.id,
        participantId: toId,
        amountOwed: amount,
    });

    revalidatePath(`/groups/${groupId}`);
}

export async function login(formData: FormData) {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;

    if (!name || !email) return;

    // Check if user exists
    const [existingUser] = await db.select().from(users).where(eq(users.email, email));

    if (!existingUser) {
        // Create new user
        await db.insert(users).values({
            name,
            email,
        });
    }

    redirect("/groups");
}

export async function updateGroup(formData: FormData) {
    const groupId = formData.get("groupId") as string;
    const name = formData.get("name") as string;

    await db.update(groups)
        .set({ name })
        .where(eq(groups.id, groupId));

    revalidatePath(`/groups/${groupId}`);
    redirect(`/groups/${groupId}/settings`);
}

export async function deleteGroup(formData: FormData) {
    const groupId = formData.get("groupId") as string;

    // Manual cascading delete
    await db.delete(expenseSplits).where(eq(expenseSplits.expenseId,
        db.select({ id: expenses.id }).from(expenses).where(eq(expenses.groupId, groupId)) as any
    ));
    await db.delete(expenses).where(eq(expenses.groupId, groupId));
    await db.delete(participants).where(eq(participants.groupId, groupId));
    await db.delete(groups).where(eq(groups.id, groupId));

    redirect("/");
}

export async function updateParticipant(formData: FormData) {
    const participantId = formData.get("participantId") as string;
    const groupId = formData.get("groupId") as string;
    const name = formData.get("name") as string;

    await db.update(participants)
        .set({ name })
        .where(eq(participants.id, participantId));

    revalidatePath(`/groups/${groupId}/settings`);
}

export async function removeParticipant(formData: FormData) {
    const participantId = formData.get("participantId") as string;
    const groupId = formData.get("groupId") as string;

    // 1. Handle expenses where this user is the PAYER
    // If the payer is removed, the expense is invalid (creditor is gone). Delete it.
    await db.delete(expenses).where(eq(expenses.payerId, participantId));

    // 2. Handle expenses where this user has a SPLIT (Amount Owed)
    // We need to redistribute the total amount of these expenses to the remaining people.
    const userSplits = await db.select().from(expenseSplits).where(eq(expenseSplits.participantId, participantId));

    for (const split of userSplits) {
        // Get the full expense details
        const [expense] = await db.select().from(expenses).where(eq(expenses.id, split.expenseId));
        if (!expense) continue; // Already deleted (maybe they were payer too)

        // Get ALL splits for this expense
        const allSplits = await db.select().from(expenseSplits).where(eq(expenseSplits.expenseId, expense.id));
        const remainingSplits = allSplits.filter(s => s.participantId !== participantId);

        if (remainingSplits.length === 0) {
            // No one else left to pay? Delete the expense.
            await db.delete(expenses).where(eq(expenses.id, expense.id));
        } else {
            // Redistribute the FULL amount among remaining people
            // We assume EQUAL split logic for re-balancing to keep it simple as requested.
            const newAmountPerPerson = Math.floor(expense.amount / remainingSplits.length);
            const remainder = expense.amount % remainingSplits.length;

            // Update remaining participants
            // We also need to delete the removed user's split first or during this process.
            await db.delete(expenseSplits).where(eq(expenseSplits.participantId, participantId));

            for (let i = 0; i < remainingSplits.length; i++) {
                const s = remainingSplits[i];
                const extra = i < remainder ? 1 : 0;
                await db.update(expenseSplits)
                    .set({ amountOwed: newAmountPerPerson + extra })
                    .where(eq(expenseSplits.id, s.id));
            }
        }
    }

    // 3. Finally remove the participant
    await db.delete(participants).where(eq(participants.id, participantId));

    revalidatePath(`/groups/${groupId}/settings`);
    revalidatePath(`/groups/${groupId}`);
}

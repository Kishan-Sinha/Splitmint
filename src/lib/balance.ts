import { getGroupExpenses, getGroupParticipants } from "@/db/queries";
import { db } from "@/db";
import { expenseSplits, expenses } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function calculateBalances(groupId: string) {
    const participants = await db.select().from(expenseSplits)
        .innerJoin(expenses, eq(expenseSplits.expenseId, expenses.id))
        .where(eq(expenses.groupId, groupId));

    const allExpenses = await db.select().from(expenses).where(eq(expenses.groupId, groupId));

    // Map of participantId -> Net Balance (in cents)
    const balances: Record<string, number> = {};

    // Credit Payer
    for (const exp of allExpenses) {
        balances[exp.payerId] = (balances[exp.payerId] || 0) + exp.amount;
    }

    // Debit Splitters
    for (const split of participants) {
        const { expense_splits } = split;
        balances[expense_splits.participantId] = (balances[expense_splits.participantId] || 0) - expense_splits.amountOwed;
    }

    return balances;
}

export type Settlement = {
    from: string;
    to: string;
    amount: number;
};

// Greedy algorithm to minimize transactions
export function calculateSettlements(balances: Record<string, number>): Settlement[] {
    const debtors: { id: string; amount: number }[] = [];
    const creditors: { id: string; amount: number }[] = [];

    // Separate into who owes (negative) and who is owed (positive)
    Object.entries(balances).forEach(([id, amount]) => {
        if (amount < -1) debtors.push({ id, amount }); // Using -1 to ignore tiny rounding errors
        if (amount > 1) creditors.push({ id, amount });
    });

    // Sort by magnitude to optimize matching (largest debtor pays largest creditor)
    debtors.sort((a, b) => a.amount - b.amount); // Ascending (most negative first)
    creditors.sort((a, b) => b.amount - a.amount); // Descending (most positive first)

    const settlements: Settlement[] = [];
    let i = 0; // debtor index
    let j = 0; // creditor index

    while (i < debtors.length && j < creditors.length) {
        const debtor = debtors[i];
        const creditor = creditors[j];

        // The amount to settle is the minimum of what debtor owes and creditor is owed
        const amount = Math.min(Math.abs(debtor.amount), creditor.amount);

        // Add settlement
        settlements.push({
            from: debtor.id,
            to: creditor.id,
            amount: Math.round(amount),
        });

        // Update remaining amounts
        debtor.amount += amount;
        creditor.amount -= amount;

        // If settled, move to next person
        if (Math.abs(debtor.amount) < 1) i++;
        if (creditor.amount < 1) j++;
    }

    return settlements;
}

export async function getGroupStats(groupId: string) {
    const allExpenses = await db.select().from(expenses).where(eq(expenses.groupId, groupId));

    const totalSpent = allExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const expenseCount = allExpenses.length;

    // Find biggest spender? (Future)

    return {
        totalSpent,
        expenseCount
    };
}

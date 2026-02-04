import { expenses, participants } from "@/db/schema";

interface SpendingChartProps {
    expenses: {
        id: string;
        amount: number;
        payerId: string;
        splitType: string;
    }[];
    participants: {
        id: string;
        name: string;
    }[];
}

export function SpendingChart({ expenses, participants }: SpendingChartProps) {
    // 1. Calculate totals per participant
    const totals: Record<string, number> = {};
    let maxTotal = 0;

    participants.forEach(p => {
        totals[p.id] = 0;
    });

    expenses.forEach(e => {
        if (e.splitType === 'SETTLEMENT') return; // Ignore settlements for spending stats
        if (totals[e.payerId] !== undefined) {
            totals[e.payerId] += e.amount;
        }
    });

    // Find max for scaling
    Object.values(totals).forEach(val => {
        if (val > maxTotal) maxTotal = val;
    });

    const data = participants.map(p => ({
        name: p.name,
        amount: totals[p.id] || 0,
        percent: maxTotal > 0 ? ((totals[p.id] || 0) / maxTotal) * 100 : 0
    })).sort((a, b) => b.amount - a.amount); // Sort by highest spender

    return (
        <div className="glass-panel p-6">
            <h3 className="text-lg font-bold text-white mb-6">Spending Distribution</h3>

            {data.every(d => d.amount === 0) ? (
                <div className="text-center text-slate-500 py-8 text-sm">
                    No spending data yet.
                </div>
            ) : (
                <div className="space-y-4">
                    {data.map((item, i) => (
                        <div key={i} className="space-y-1">
                            <div className="flex justify-between text-xs font-medium text-slate-300">
                                <span>{item.name}</span>
                                <span>₹{(item.amount / 100).toFixed(2)}</span>
                            </div>
                            <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${item.percent}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

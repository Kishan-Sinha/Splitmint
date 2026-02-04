import { getAllExpenses } from "@/db/queries";
import Link from 'next/link';

export default async function ExpensesPage() {
    const expenses = await getAllExpenses();

    return (
        <div className="space-y-10 py-8">
            <div className="flex items-center justify-between border-b border-white/5 pb-8">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-white">All Expenses</h1>
                    <p className="text-slate-400 mt-2">Global history across all your groups.</p>
                </div>
            </div>

            <div className="glass-panel p-8 min-h-[400px]">
                {expenses.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-slate-500 py-20">
                        <div className="text-5xl opacity-50 mb-4">🧾</div>
                        <p className="text-lg font-medium text-slate-300">No activity yet.</p>
                        <Link href="/groups" className="text-purple-400 hover:text-purple-300 mt-2">
                            Go to Groups →
                        </Link>
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {expenses.map(({ expense, groupName, payerName }) => {
                            const isSettlement = expense.splitType === 'SETTLEMENT';
                            return (
                                <li key={expense.id} className="group flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all cursor-pointer">
                                    <div className="flex items-center gap-5">
                                        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl border border-white/5 ${isSettlement ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800/80 text-white'}`}>
                                            {isSettlement ? '💸' : '🧾'}
                                        </div>
                                        <div>
                                            <p className="font-bold text-white text-lg">{expense.description}</p>
                                            <div className="flex items-center gap-2 text-sm text-slate-400 mt-0.5">
                                                <span className={`${isSettlement ? 'text-emerald-400' : 'text-purple-400'} font-medium`}>
                                                    {payerName}
                                                </span>
                                                <span>•</span>
                                                <span className="text-slate-500">{groupName}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`font-bold text-xl ${isSettlement ? 'text-emerald-400' : 'text-white'}`}>
                                            ₹{(expense.amount / 100).toFixed(2)}
                                        </div>
                                        <div className="text-xs text-slate-500 font-medium mt-1">
                                            {new Date(expense.date).toLocaleDateString()}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}

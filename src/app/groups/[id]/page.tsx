import { getGroup, getGroupParticipants, getGroupExpenses } from "@/db/queries";
import { calculateBalances, calculateSettlements, getGroupStats } from "@/lib/balance";
import { SpendingChart } from "@/components/SpendingChart";
import { notFound } from "next/navigation";
import Link from 'next/link';
import { addParticipant, settleDebt } from "@/app/actions";

export default async function GroupPage(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const group = await getGroup(params.id);

    if (!group) {
        notFound();
    }

    const participants = await getGroupParticipants(group.id);
    const expensesList = await getGroupExpenses(group.id);
    const balances = await calculateBalances(group.id);
    const settlements = calculateSettlements(balances);
    const stats = await getGroupStats(group.id);

    const getName = (id: string) => participants.find(p => p.id === id)?.name || 'Unknown';

    return (
        <div className="space-y-8 py-6">
            {/* Group Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/5 pb-8">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-white mb-2">{group.name}</h1>
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                        <span className="bg-white/5 px-2 py-1 rounded-md text-slate-300">{stats.expenseCount} transactions</span>
                        <span>•</span>
                        <span>Created {group.createdAt.toLocaleDateString()}</span>
                    </div>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <Link href={`/groups/${group.id}/add-expense`} className="btn-primary flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 px-6 py-3 w-full md:w-auto">
                        <span className="text-xl leading-none">+</span>
                        <span>Add Expense</span>
                    </Link>
                    <Link href={`/groups/${group.id}/settings`} className="px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-colors text-slate-300 hover:text-white flex items-center justify-center gap-2">
                        <span className="text-xl">⚙️</span>
                        <span className="font-medium hidden md:inline">Manage Group</span>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* Main Content Area (Left) */}
                <div className="lg:col-span-8 space-y-8">

                    {/* Spending Overview Chart */}
                    <div className="relative group">
                        {/* Glow removed */}
                        <div className="relative">
                            <SpendingChart expenses={expensesList} participants={participants} />
                        </div>
                    </div>

                    {/* Recent Expenses List */}
                    <div className="glass-panel p-8 min-h-[400px] flex flex-col">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <span>🧾</span> Recent Expenses
                            </h3>
                            <Link href="/expenses" className="text-xs font-medium text-purple-400 hover:text-purple-300 uppercase tracking-wider">
                                View Full History →
                            </Link>
                        </div>

                        {expensesList.length === 0 ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-4 py-12 border-2 border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                                <div className="text-4xl opacity-50">💸</div>
                                <div className="text-center">
                                    <p className="font-medium text-slate-300">No expenses yet</p>
                                    <p className="text-sm mt-1">Start by adding an expense above.</p>
                                </div>
                            </div>
                        ) : (
                            <ul className="space-y-3">
                                {expensesList.map((expense) => {
                                    const isSettlement = expense.splitType === 'SETTLEMENT';
                                    return (
                                        <li key={expense.id} className="group flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all cursor-default relative overflow-hidden">
                                            {isSettlement && <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500/50"></div>}

                                            <div className="flex items-center gap-4 pl-2">
                                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl border border-white/5 group-hover:scale-110 transition-transform ${isSettlement ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800/50'}`}>
                                                    {isSettlement ? '🤝' : '🧾'}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-slate-200 text-lg">{expense.description}</p>
                                                    <p className="text-sm text-slate-400">
                                                        <span className={`${isSettlement ? 'text-emerald-400' : 'text-purple-400'} font-medium`}>{expense.payerName || 'Unknown'}</span> {isSettlement ? 'settled' : 'paid'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className={`font-bold text-lg ${isSettlement ? 'text-emerald-400' : 'text-white'}`}>
                                                    ₹{(expense.amount / 100).toFixed(2)}
                                                </div>
                                                <div className="text-xs text-slate-500">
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

                {/* Sidebar (Right) */}
                <div className="lg:col-span-4 space-y-6">

                    {/* Total Spent Hero Card */}
                    <div className="glass-panel p-6 bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10">
                        <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">Group Spending</span>
                        <div className="text-4xl font-bold text-white mt-2">
                            ₹{(stats.totalSpent / 100).toFixed(2)}
                        </div>
                    </div>

                    {/* Settlements Widget */}
                    <div className="glass-panel p-6 relative overflow-hidden ring-1 ring-purple-500/30">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>

                        <h3 className="text-lg font-bold mb-6 text-white flex items-center gap-2">
                            <span>⚖️</span> How to Settle
                        </h3>

                        {settlements.length === 0 ? (
                            <div className="text-center py-8 text-slate-500 text-sm italic">
                                All settled up! 🎉
                            </div>
                        ) : (
                            <ul className="space-y-3 relative">
                                {settlements.map((s, i) => (
                                    <li key={i} className="flex flex-col gap-3 p-4 rounded-xl bg-white/5 border border-white/5">
                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-200">{getName(s.from)}</span>
                                                <span className="text-xs text-slate-400">owes {getName(s.to)}</span>
                                            </div>
                                            <div className="text-emerald-400 font-bold text-lg">
                                                ₹{(s.amount / 100).toFixed(2)}
                                            </div>
                                        </div>
                                        <form action={settleDebt}>
                                            <input type="hidden" name="groupId" value={group.id} />
                                            <input type="hidden" name="fromId" value={s.from} />
                                            <input type="hidden" name="toId" value={s.to} />
                                            <input type="hidden" name="amount" value={s.amount} />
                                            <button className="w-full py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase rounded-lg transition-colors border border-emerald-500/20">
                                                Mark as Paid
                                            </button>
                                        </form>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* Participants Widget */}
                    <div className="glass-panel p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-white">Participants</h3>
                            <span className="bg-white/10 text-xs py-1 px-2 rounded-md font-medium">{participants.length} / 3</span>
                        </div>
                        <ul className="space-y-3 mb-6">
                            {participants.map((p) => (
                                <li key={p.id} className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-lg transition-colors">
                                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white shadow-inner border border-white/5">
                                        {p.name.substring(0, 1).toUpperCase()}
                                    </div>
                                    <span className="text-sm font-medium text-slate-300">{p.name}</span>
                                </li>
                            ))}
                        </ul>

                        <form action={addParticipant} className="flex gap-2">
                            <input type="hidden" name="groupId" value={group.id} />
                            <input
                                name="name"
                                required
                                placeholder="Add Name..."
                                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
                            />
                            <button className="px-3 bg-purple-600 hover:bg-purple-500 rounded-lg text-white font-bold transition-colors">
                                +
                            </button>
                        </form>
                    </div>

                    {/* Manage Group Button - Relocated to Header */}
                </div>
            </div>
        </div>
    );
}

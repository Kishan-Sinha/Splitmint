'use client';

import { useState, useEffect } from "react";
import { addExpense } from "@/app/actions";

type Participant = {
    id: string;
    name: string;
    avatarUrl: string | null;
};

export function ExpenseForm({
    groupId,
    participants
}: {
    groupId: string;
    participants: Participant[]
}) {
    const [amount, setAmount] = useState<number | string>("");
    const [description, setDescription] = useState("");
    const [payerId, setPayerId] = useState(participants[0]?.id || "");
    const [splitType, setSplitType] = useState<"EQUAL" | "PERCENTAGE" | "EXACT">("EQUAL");

    // State for split values
    const [splits, setSplits] = useState<Record<string, number>>({});

    // Initialize splits
    useEffect(() => {
        const initialSplits: Record<string, number> = {};
        participants.forEach(p => initialSplits[p.id] = 0);
        setSplits(initialSplits);
    }, [participants]);

    const handleSplitChange = (userId: string, value: string) => {
        setSplits(prev => ({
            ...prev,
            [userId]: parseFloat(value) || 0
        }));
    };

    // Validation
    const totalSplitValue = Object.values(splits).reduce((a, b) => a + b, 0);
    const isValid = () => {
        if (!amount || !description) return false;
        if (splitType === 'PERCENTAGE') return Math.abs(totalSplitValue - 100) < 0.1;
        if (splitType === 'EXACT') return Math.abs(totalSplitValue - Number(amount)) < 0.01;
        return true;
    };

    return (
        <form action={addExpense} className="space-y-6">
            <input type="hidden" name="groupId" value={groupId} />
            <input type="hidden" name="splitData" value={JSON.stringify(splits)} />

            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Description</label>
                <input
                    name="description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    required
                    placeholder="e.g. Dinner at Mario's"
                    className="w-full bg-white/5 border-white/10 focus:border-purple-500 rounded-xl"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Amount (₹)</label>
                    <div className="relative">
                        <input
                            type="number"
                            name="amount"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            step="0.01"
                            required
                            placeholder="0.00"
                            className="w-full text-lg font-bold bg-white/5 border-white/10 rounded-xl pr-2"
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Paid By</label>
                    <div className="relative">
                        <select
                            name="payerId"
                            value={payerId}
                            onChange={e => setPayerId(e.target.value)}
                            required
                            className="w-full appearance-none bg-white/5 border border-white/10 text-white rounded-2xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500/50 cursor-pointer hover:bg-white/10 transition-colors"
                        >
                            {participants.map((p) => (
                                <option key={p.id} value={p.id} className="bg-slate-900 text-white py-2">
                                    {p.name}
                                </option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
                <label className="text-sm font-medium text-slate-300">Split Method</label>
                <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/10">
                    {(["EQUAL", "PERCENTAGE", "EXACT"] as const).map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => setSplitType(type)}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${splitType === type
                                ? "bg-purple-600 text-white shadow-lg"
                                : "text-slate-400 hover:text-white"
                                }`}
                        >
                            {type === "EQUAL" ? "Equal" : type === "PERCENTAGE" ? "% Split" : "Exact ₹"}
                        </button>
                    ))}
                </div>
                <input type="hidden" name="splitType" value={splitType} />

                {/* Dynamic Split Inputs */}
                {splitType !== "EQUAL" && (
                    <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/5">
                        {participants.map((p) => (
                            <div key={p.id} className="flex items-center justify-between gap-4">
                                <span className="text-sm text-slate-300 truncate w-1/3">{p.name}</span>
                                <div className="flex-1 flex items-center bg-black/20 focus-within:bg-black/40 border border-transparent focus-within:border-purple-500/50 rounded-xl overflow-hidden transition-colors">
                                    <input
                                        type="number"
                                        step={splitType === "PERCENTAGE" ? "1" : "0.01"}
                                        placeholder="0"
                                        value={splits[p.id] || ""}
                                        onChange={(e) => handleSplitChange(p.id, e.target.value)}
                                        className="w-full bg-transparent border-none text-right py-2.5 pl-3 focus:ring-0 placeholder:text-slate-600 text-white"
                                    />
                                    <div className="px-4 py-2.5 text-slate-400 text-sm font-medium bg-white/5 min-w-[3rem] flex justify-center">
                                        {splitType === "PERCENTAGE" ? "%" : "₹"}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Validation Feedback */}
                        <div className="flex justify-between items-center text-xs pt-2 border-t border-white/5">
                            <span className="text-slate-400">Total:</span>
                            <span className={`font-bold ${isValid() ? "text-green-400" : "text-red-400"}`}>
                                {totalSplitValue.toFixed(2)}{splitType === "PERCENTAGE" ? "%" : "₹"}
                                {splitType === "EXACT" && Number(amount) > 0 && ` / ${Number(amount).toFixed(2)}`}
                            </span>
                        </div>
                    </div>
                )}
            </div>

            <button
                type="submit"
                disabled={!isValid()}
                className={`w-full py-4 rounded-xl font-bold mt-4 transition-all ${isValid()
                    ? "btn-primary shadow-lg"
                    : "bg-slate-700 text-slate-500 cursor-not-allowed"
                    }`}
            >
                Save Expense
            </button>
        </form>
    );
}

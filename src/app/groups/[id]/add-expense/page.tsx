import { getGroup, getGroupParticipants } from "@/db/queries";
import { notFound } from "next/navigation";
import { ExpenseForm } from "@/components/ExpenseForm";

export default async function AddExpensePage(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const group = await getGroup(params.id);

    if (!group) {
        notFound();
    }

    const participants = await getGroupParticipants(group.id);

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] py-12">
            <div className="glass-panel p-8 w-full max-w-lg space-y-6">
                <div className="text-center space-y-2 mb-6">
                    <h1 className="text-3xl font-bold">Add Expense</h1>
                    <p className="text-slate-400">to <span className="text-purple-400">{group.name}</span></p>
                </div>

                <ExpenseForm groupId={group.id} participants={participants} />
            </div>
        </div>
    );
}

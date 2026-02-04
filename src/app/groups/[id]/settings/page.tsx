import { getGroup, getGroupParticipants } from "@/db/queries";
import { updateGroup, deleteGroup, updateParticipant, removeParticipant, addParticipant } from "@/app/actions";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function SettingsPage(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const group = await getGroup(params.id);

    if (!group) {
        notFound();
    }

    const participants = await getGroupParticipants(group.id);

    return (
        <div className="space-y-10 py-8 max-w-3xl mx-auto">
            <div className="flex items-center justify-between border-b border-white/5 pb-8">
                <div>
                    <Link href={`/groups/${group.id}`} className="text-sm text-purple-400 hover:text-purple-300 mb-2 block">
                        ← Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight text-white">Group Settings</h1>
                </div>
            </div>

            {/* Rename Group */}
            <section className="glass-panel p-6 space-y-4">
                <h2 className="text-xl font-bold text-white">General</h2>
                <form action={updateGroup} className="space-y-4">
                    <input type="hidden" name="groupId" value={group.id} />
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Group Name</label>
                        <div className="flex gap-4">
                            <input
                                name="name"
                                defaultValue={group.name}
                                required
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                            />
                            <button className="btn-primary py-2 px-6 rounded-xl text-sm shadow-lg">
                                Save
                            </button>
                        </div>
                    </div>
                </form>
            </section>

            <section className="glass-panel p-6 space-y-6">
                <h2 className="text-xl font-bold text-white">Participants</h2>
                <ul className="space-y-4">
                    {participants.map((p) => (
                        <li key={p.id} className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-300">
                                {p.name.charAt(0)}
                            </div>

                            <form action={updateParticipant} className="flex-1 flex gap-2">
                                <input type="hidden" name="participantId" value={p.id} />
                                <input type="hidden" name="groupId" value={group.id} />
                                <input
                                    name="name"
                                    defaultValue={p.name}
                                    className="flex-1 bg-transparent border-b border-white/10 focus:border-purple-500 py-1 text-sm text-white focus:outline-none"
                                />
                                <button className="text-xs text-purple-400 hover:text-purple-300 font-medium">
                                    Update
                                </button>
                            </form>

                            <form action={removeParticipant}>
                                <input type="hidden" name="participantId" value={p.id} />
                                <input type="hidden" name="groupId" value={group.id} />
                                <button className="text-xs text-red-500 hover:text-red-400 font-medium bg-red-500/10 px-3 py-1.5 rounded-lg transition-colors">
                                    Remove
                                </button>
                            </form>
                        </li>
                    ))}
                </ul>

                {/* Add New Participant Form */}
                <div className="pt-4 border-t border-white/5">
                    <h3 className="text-sm font-bold text-slate-300 mb-3">Add New Participant</h3>
                    <form action={addParticipant} className="flex flex-col md:flex-row gap-4">
                        <input type="hidden" name="groupId" value={group.id} />
                        <input
                            name="name"
                            placeholder="Name"
                            required
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
                        />
                        <input
                            name="email"
                            type="email"
                            placeholder="Email (Optional - for Invite)"
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
                        />
                        <button className="btn-primary py-2 px-6 rounded-xl text-sm shadow-lg whitespace-nowrap">
                            Add Person
                        </button>
                    </form>
                    <p className="text-xs text-slate-500 mt-2">
                        * Use their email to link them if they are already registered.
                    </p>
                </div>
            </section>

            {/* Danger Zone */}
            <section className="border border-red-500/20 bg-red-500/5 rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-bold text-red-400">Danger Zone</h2>
                <p className="text-sm text-slate-400">
                    Once you delete a group, there is no going back. All expenses and history will be lost.
                </p>
                <form action={deleteGroup}>
                    <input type="hidden" name="groupId" value={group.id} />
                    <button className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 px-6 py-3 rounded-xl font-bold text-sm transition-all w-full md:w-auto">
                        Delete Group Permanently
                    </button>
                </form>
            </section>
        </div>
    );
}

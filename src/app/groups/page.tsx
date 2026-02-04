import { getAllGroups } from "@/db/queries";
import Link from 'next/link';

export default async function GroupsListPage() {
    const groups = await getAllGroups();

    return (
        <div className="space-y-10 py-8">
            <div className="flex items-center justify-between border-b border-white/5 pb-8">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-white">Your Groups</h1>
                    <p className="text-slate-400 mt-2">Manage split bills with friends and roommates.</p>
                </div>
                <Link href="/" className="btn-primary flex items-center gap-2 shadow-lg shadow-purple-500/20">
                    <span className="text-xl leading-none">+</span>
                    <span>Create Group</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groups.map((group) => (
                    <Link key={group.id} href={`/groups/${group.id}`} className="block group">
                        <div className="glass-panel p-6 h-full border border-white/5 hover:border-purple-500/30 hover:bg-white/[0.03] transition-all duration-300 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -mr-16 -mt-16 transition-opacity group-hover:opacity-100 opacity-50"></div>

                            <div className="flex items-center justify-between mb-6 relative z-10">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-2xl shadow-inner border border-white/5 group-hover:scale-105 transition-transform">
                                    📁
                                </div>
                                <span className="text-xs font-medium text-slate-500 bg-white/5 px-2 py-1 rounded-md">
                                    Active
                                </span>
                            </div>

                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-purple-300 transition-colors truncate">
                                {group.name}
                            </h3>
                            <p className="text-sm text-slate-500">
                                Created {new Date(group.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    </Link>
                ))}

                {/* Create New Card */}
                <Link href="/" className="block group">
                    <div className="glass-panel p-6 h-full border-2 border-dashed border-white/10 hover:border-purple-500/50 hover:bg-purple-500/5 transition-all duration-300 flex flex-col items-center justify-center text-center">
                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-2xl text-slate-400 mb-4 group-hover:scale-110 transition-transform">
                            +
                        </div>
                        <h3 className="text-lg font-bold text-slate-300 group-hover:text-white transition-colors">
                            Create New Group
                        </h3>
                    </div>
                </Link>
            </div>
        </div>
    );
}

import { createGroup } from "@/app/actions";

export default function CreateGroupPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
            <div className="w-full max-w-lg">
                <div className="glass-panel p-10 md:p-12 space-y-8">

                    <div className="text-center space-y-3">
                        <h1 className="text-4xl font-bold tracking-tight text-white">
                            Create a Group
                        </h1>
                        <p className="text-slate-400 text-lg">
                            Start a new ledger for your trip, house, or event.
                        </p>
                    </div>

                    <form action={createGroup} className="space-y-6 mt-8">
                        <div className="space-y-2">
                            <label htmlFor="userName">Your Name</label>
                            <input
                                type="text"
                                name="userName"
                                id="userName"
                                placeholder="e.g. Alex"
                                required
                                className="w-full"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="groupName">Group Name</label>
                            <input
                                type="text"
                                name="groupName"
                                id="groupName"
                                placeholder="e.g. Vegas Trip 2026"
                                required
                                className="w-full"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full btn-primary py-4 text-lg mt-4 shadow-xl shadow-purple-900/20"
                        >
                            🚀 Create Group
                        </button>
                    </form>

                </div>

                <p className="text-center text-slate-600 text-sm mt-8">
                    By creating a group, you agree to our Terms of Service.
                </p>
            </div>
        </div>
    );
}

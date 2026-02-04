
import { login } from "@/app/actions";
import Link from "next/link";

export default function LoginPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh]">
            <div className="glass-panel p-8 w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
                    <p className="text-slate-400">Sign in to manage your expenses</p>
                </div>

                <form action={login} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Name</label>
                        <input
                            name="name"
                            required
                            placeholder="Your Name"
                            className="w-full bg-white/5 border-white/10 focus:border-purple-500 rounded-xl"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Email</label>
                        <input
                            name="email"
                            type="email"
                            required
                            placeholder="you@example.com"
                            className="w-full bg-white/5 border-white/10 focus:border-purple-500 rounded-xl"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full btn-primary py-3 rounded-xl font-bold text-lg shadow-lg hover:shadow-purple-500/25"
                    >
                        Sign In with Email
                    </button>
                </form>

                <div className="text-center text-sm text-slate-500">
                    Don't have an account?{" "}
                    <Link href="/login" className="text-purple-400 hover:text-purple-300">
                        It will be created automatically.
                    </Link>
                </div>
            </div>
        </div>
    );
}

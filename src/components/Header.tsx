import Link from 'next/link';

export function Header() {
    return (
        <header className="fixed top-4 left-4 right-4 z-50">
            <div className="glass-panel px-6 py-4 flex items-center justify-between max-w-5xl mx-auto backdrop-blur-md">
                <Link href="/" className="text-2xl font-bold tracking-tight">
                    <span className="text-gradient">Splitmint</span>
                </Link>

                <nav className="flex items-center gap-6">
                    <Link href="/groups" className="text-sm font-medium hover:text-white transition-colors text-slate-300">
                        Groups
                    </Link>
                    <Link href="/expenses" className="text-sm font-medium hover:text-white transition-colors text-slate-300">
                        My Expenses
                    </Link>
                    <Link href="/login" className="btn-primary text-sm py-2 px-4 shadow-lg hover:shadow-xl">
                        Sign In
                    </Link>
                </nav>
            </div>
        </header>
    );
}

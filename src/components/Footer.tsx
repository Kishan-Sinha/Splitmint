export function Footer() {
    return (
        <footer className="w-full py-8 mt-20 border-t border-[rgba(255,255,255,0.05)]">
            <div className="max-w-5xl mx-auto px-6 text-center text-slate-500 text-sm">
                <p>&copy; {new Date().getFullYear()} Splitmint. All rights reserved.</p>
            </div>
        </footer>
    );
}

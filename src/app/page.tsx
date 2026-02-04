"use client";

import Link from "next/link";
import { useState } from "react";
import DemoModal from "@/components/DemoModal";

export default function Home() {
  const [showDemo, setShowDemo] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center pt-20 pb-20 space-y-24">
      <DemoModal isOpen={showDemo} onClose={() => setShowDemo(false)} />
      {/* Hero Section */}
      <div className="flex flex-col items-center text-center space-y-8 max-w-3xl mx-auto px-6">
        <h1 className="text-6xl md:text-8xl font-bold tracking-tighter">
          Split bills, <br />
          <span className="text-gradient">keep friends.</span>
        </h1>

        <p className="text-xl md:text-2xl text-slate-400 max-w-xl font-light">
          The premium finance tracker. No awkward math, just clear balances and instant settlements.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
          <Link href="/groups/create" className="btn-primary text-lg px-10 py-4 min-w-[200px] text-center">
            Start a Group
          </Link>
          <button
            onClick={() => setShowDemo(true)}
            className="text-slate-400 hover:text-white font-medium transition-colors px-6 py-2"
          >
            View Demo &rarr;
          </button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl px-6">
        {[
          {
            title: "Smart Splitting",
            description: "Divide expenses equally, by percentage, or custom amounts. We handle the complex math automatically.",
            icon: "⚡",
          },
          {
            title: "Instant Balances",
            description: "No more spreadsheets. See exactly who owes whom in real-time with our zero-sum Balance Engine.",
            icon: "⚖️",
          },
          {
            title: "Premium Design",
            description: "Experience finance tracking that feels like the future. Fluid animations, dark mode, and glassmorphism.",
            icon: "✨",
          },
        ].map((feature, i) => (
          <div key={i} className="glass-panel p-8 flex flex-col items-start gap-4 hover:bg-white/[0.02] transition-colors">
            <div className="text-4xl bg-white/5 w-16 h-16 rounded-2xl flex items-center justify-center mb-2">
              {feature.icon}
            </div>
            <h3 className="text-2xl font-bold text-slate-100">{feature.title}</h3>
            <p className="text-slate-400 leading-relaxed text-base">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

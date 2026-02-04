"use client";

import { useState } from "react";
import Link from "next/link";

interface DemoModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function DemoModal({ isOpen, onClose }: DemoModalProps) {
    const [step, setStep] = useState(0);

    if (!isOpen) return null;

    const steps = [
        {
            title: "Create Account",
            description: "Get started in seconds. Just your name, email, and password. No credit card required.",
            visual: (
                <div className="bg-slate-800 p-6 rounded-lg w-full max-w-sm border border-slate-700 shadow-xl">
                    <div className="space-y-4">
                        <div className="h-8 w-32 bg-slate-600 rounded animate-pulse" />
                        <div className="space-y-2">
                            <div className="h-10 bg-slate-700 rounded w-full border border-slate-600" />
                            <div className="h-10 bg-slate-700 rounded w-full border border-slate-600" />
                            <div className="h-10 bg-blue-600 rounded w-full mt-4" />
                        </div>
                    </div>
                </div>
            ),
        },
        {
            title: "Create a Group",
            description: "Give your group a name—'Trip to Cabo', 'House Rent', or 'Friday Drinks'. Add friends instantly.",
            visual: (
                <div className="bg-slate-800 p-6 rounded-lg w-full max-w-sm border border-slate-700 shadow-xl">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">T</div>
                            <div className="h-6 w-32 bg-slate-600 rounded" />
                        </div>
                        <div className="h-12 bg-slate-700 rounded w-full border border-slate-600 flex items-center px-3 text-slate-400">
                            Trip to Cabo
                        </div>
                        <div className="flex gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-600" />
                            <div className="w-8 h-8 rounded-full bg-slate-600" />
                            <div className="w-8 h-8 rounded-full bg-slate-600 border-2 border-dashed border-slate-500" />
                        </div>
                    </div>
                </div>
            ),
        },
        {
            title: "Track & Settle",
            description: "Add expenses and let Splitmint handle the math. See who owes whom and settle up with one click.",
            visual: (
                <div className="bg-slate-800 p-6 rounded-lg w-full max-w-sm border border-slate-700 shadow-xl">
                    <div className="space-y-3">
                        <div className="flex justify-between items-center bg-slate-700/50 p-3 rounded border border-slate-600">
                            <div className="flex flex-col">
                                <span className="text-sm text-white font-medium">Dinner</span>
                                <span className="text-xs text-slate-400">paid by You</span>
                            </div>
                            <div className="text-green-400 font-bold">+$45.00</div>
                        </div>
                        <div className="flex justify-between items-center bg-slate-700/50 p-3 rounded border border-slate-600">
                            <div className="flex flex-col">
                                <span className="text-sm text-white font-medium">Uber</span>
                                <span className="text-xs text-slate-400">paid by Alex</span>
                            </div>
                            <div className="text-red-400 font-bold">-$12.50</div>
                        </div>
                        <div className="mt-2 text-center text-xs text-slate-500">
                            You are owed <span className="text-green-400">$32.50</span> overall
                        </div>
                    </div>
                </div>
            ),
        },
    ];

    const handleNext = () => {
        if (step < steps.length - 1) {
            setStep(step + 1);
        }
    };

    const handlePrev = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div className="relative bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>

                <div className="grid md:grid-cols-2 h-full min-h-[400px]">
                    {/* Visual Side */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 flex items-center justify-center border-r border-slate-800">
                        {steps[step].visual}
                    </div>

                    {/* Text Side */}
                    <div className="p-8 flex flex-col justify-between">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-blue-500 font-mono text-sm">
                                <span>Step {step + 1}</span>
                                <span>/</span>
                                <span>{steps.length}</span>
                            </div>

                            <h3 className="text-2xl font-bold text-white">
                                {steps[step].title}
                            </h3>

                            <p className="text-slate-400 leading-relaxed">
                                {steps[step].description}
                            </p>
                        </div>

                        <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-800">
                            <button
                                onClick={handlePrev}
                                disabled={step === 0}
                                className={`text-sm font-medium transition-colors ${step === 0
                                        ? "text-slate-600 cursor-not-allowed"
                                        : "text-slate-400 hover:text-white"
                                    }`}
                            >
                                Back
                            </button>

                            {step === steps.length - 1 ? (
                                <Link
                                    href="/groups/create"
                                    onClick={onClose}
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-full font-medium transition-all shadow-lg shadow-blue-500/20"
                                >
                                    Get Started
                                </Link>
                            ) : (
                                <button
                                    onClick={handleNext}
                                    className="bg-white text-slate-900 px-6 py-2 rounded-full font-medium hover:bg-slate-200 transition-colors"
                                >
                                    Next
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

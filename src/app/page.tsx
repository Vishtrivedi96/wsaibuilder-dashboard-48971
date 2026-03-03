"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight } from "lucide-react";

export default function Gateway() {
    const router = useRouter();
    const [isSpinning, setIsSpinning] = useState(false);

    const handleInitialize = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSpinning(true);
        // Simulate network delay to boot up the Dashboard system
        setTimeout(() => {
            router.push("/fleet");
        }, 800);
    };

    return (
        <div className="flex h-screen bg-gray-50 flex-col items-center justify-center font-sans relative overflow-hidden">
            {/* Background Decorative Element */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-200 via-gray-400 to-gray-200"></div>

            <div className="w-full max-w-sm bg-white border border-gray-200 p-8 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] z-10">
                <div className="flex items-center justify-center mb-6">
                    <div className="w-12 h-12 bg-gray-900 text-white rounded-lg flex items-center justify-center shadow-inner">
                        <Activity className="w-6 h-6" />
                    </div>
                </div>
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-semibold tracking-tight text-gray-900 mb-2">Frontend Growth & Risk Control Panel</h1>
                    <p className="text-sm text-gray-500">Autonomous detection, resolution, and governance across performance and compliance.</p>
                </div>

                <form onSubmit={handleInitialize} className="space-y-4">
                    <button
                        type="submit"
                        disabled={isSpinning}
                        className="w-full bg-gray-900 hover:bg-gray-800 text-white px-4 py-3 rounded-md text-sm font-medium transition-all shadow-md flex items-center justify-center group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isSpinning ? (
                            <span className="flex items-center">
                                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2"></span>
                                Authenticating...
                            </span>
                        ) : (
                            <span className="flex items-center">
                                Continue with Single Sign-On
                                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </span>
                        )}
                    </button>
                </form>
            </div>

            {/* Subtle footer branding */}
            <div className="absolute bottom-10 text-[11px] text-gray-400 font-medium uppercase tracking-widest">
                Built for Wealthsimple Engineering Teams
            </div>
        </div>
    );
}

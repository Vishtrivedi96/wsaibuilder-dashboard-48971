"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Filter, ShieldCheck, AlertTriangle, ArrowRight, Zap, Scale, Activity, Info } from "lucide-react";

// Hardcoded Mock Data for 5 Demo Pages
const mockFleetData = [
    { id: 1, url: "/en-ca/learn/how-to-buy-stocks", title: "How to Buy Stocks (EN)", seoRank: "Top 10", seoBlockers: ["2 missing meta tags"], psiScore: 94, a11yViolations: ["ARIA IDs not unique", "Missing alt text", "Low contrast", "Form element missing label"], status: "critical" },
    { id: 2, url: "/en-ca/accounts/tfsa", title: "TFSA Landing Page", seoRank: "Top 1", seoBlockers: [], psiScore: 88, a11yViolations: [], status: "healthy" },
    { id: 3, url: "/en-ca/accounts/rrsp", title: "RRSP Landing Page", seoRank: "Top 1", seoBlockers: [], psiScore: 92, a11yViolations: [], status: "healthy" },
    { id: 4, url: "/en-ca/pricing", title: "Pricing & Fees", seoRank: "Top 3", seoBlockers: [], psiScore: 96, a11yViolations: ["Contrast ratio", "Buttons do not have an accessible name"], status: "warning" },
    { id: 5, url: "/en-ca/crypto", title: "Crypto Trading", seoRank: "Top 5", seoBlockers: ["1 missing H1"], psiScore: 95, a11yViolations: [], status: "warning" },
];

const additionalFleetData = [
    { id: 6, url: "/en-ca/tax", title: "Tax Software", seoRank: "Top 1", seoBlockers: [], psiScore: 95, a11yViolations: [], status: "healthy" },
    { id: 7, url: "/en-ca/spend", title: "Cash & Spend", seoRank: "Top 2", seoBlockers: [], psiScore: 91, a11yViolations: ["Contrast ratio"], status: "warning" },
    { id: 8, url: "/en-ca/invest", title: "Invest", seoRank: "Top 1", seoBlockers: [], psiScore: 96, a11yViolations: [], status: "healthy" },
    { id: 9, url: "/fr-ca/comptes/celi", title: "CELI (FR)", seoRank: "Top 2", seoBlockers: [], psiScore: 89, a11yViolations: [], status: "healthy" },
    { id: 10, url: "/en-ca/mortgages", title: "Mortgages", seoRank: "Top 4", seoBlockers: ["1 missing H1"], psiScore: 88, a11yViolations: [], status: "warning" },
];

export default function FleetCommand() {
    const router = useRouter();
    const [isInitializing, setIsInitializing] = useState<number | null>(null);
    const [isExpanded, setIsExpanded] = useState<boolean>(false);

    // Tooltip interaction state
    const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

    const displayedData = isExpanded ? [...mockFleetData, ...additionalFleetData] : mockFleetData;

    // Custom Interactive Tooltip Component
    const HeaderTooltip = ({ id, title }: { id: string, title: string }) => {
        const isVisible = activeTooltip === id;

        return (
            <div
                className="relative ml-1.5 flex items-center"
                onMouseEnter={() => setActiveTooltip(id)}
                onMouseLeave={() => setActiveTooltip(null)}
                onClick={(e) => {
                    e.stopPropagation();
                    setActiveTooltip(isVisible ? null : id);
                }}
            >
                <Info className={`w-3.5 h-3.5 cursor-pointer transition-colors ${isVisible ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'}`} />
                {isVisible && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg z-50 text-center font-normal normal-case pointer-events-none tracking-normal">
                        {title}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                    </div>
                )}
            </div>
        );
    };

    const handleRowClick = (id: number, url: string, status: string) => {
        if (status !== 'critical') return; // Only allow drilling into issues for the demo

        setIsInitializing(id);
        // Boot up the AI Orchestrator by routing to the deep-dive view with the URL parameter
        router.push(`/dashboard?target=${encodeURIComponent(url)}`);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'healthy':
                return <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center w-fit"><ShieldCheck className="w-3 h-3 mr-1" /> Optimal</span>;
            case 'warning':
                return <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center w-fit"><Activity className="w-3 h-3 mr-1" /> Monitoring</span>;
            case 'critical':
                return <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center w-fit animate-pulse"><AlertTriangle className="w-3 h-3 mr-1" /> Action Req</span>;
        }
    };

    const getScoreColor = (score: number, inverse = false) => {
        if (inverse) {
            if (score === 0) return "text-green-600";
            if (score < 3) return "text-amber-500";
            return "text-red-500 font-semibold";
        }
        if (score >= 90) return "text-green-600";
        if (score >= 50) return "text-amber-500";
        return "text-red-500 font-semibold";
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            {/* Header */}
            <header className="h-16 bg-white border-b border-gray-200 px-8 flex items-center justify-between sticky top-0 z-20">
                <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
                    <div className="w-8 h-8 bg-gray-900 text-white rounded flex items-center justify-center">
                        <Activity className="w-4 h-4" />
                    </div>
                    <span className="font-semibold tracking-tight text-gray-900 text-lg">Frontend Growth & Risk Control Panel</span>
                </Link>
                <div className="flex items-center space-x-4">
                    <div className="relative">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search monitored domains..."
                            className="pl-9 pr-4 py-1.5 text-sm bg-gray-100 border-transparent rounded-md focus:bg-white focus:border-gray-300 focus:ring-2 focus:ring-gray-900 transition-all outline-none w-64"
                        />
                    </div>
                    <button className="text-gray-500 hover:text-gray-900 bg-gray-100 p-2 rounded-md transition-colors">
                        <Filter className="w-4 h-4" />
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-8">
                <div className="max-w-7xl mx-auto space-y-6">

                    <div className="flex items-end justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Funnel Health Overview</h1>
                            <p className="text-sm text-gray-500 mt-1">Real-time risk topography across top-of-funnel conversion surfaces.</p>
                        </div>
                        <div className="flex space-x-4">
                            <div className="flex items-center text-xs text-gray-500 font-medium">
                                Field Data (CrUX): 28-Day Rolling Average <span className="mx-2 opacity-50">|</span> Lab Data (Lighthouse): Swept 12m ago
                            </div>
                            <button className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center">
                                ↻ Run Manual Audit
                            </button>
                        </div>
                    </div>

                    {/* Data Table */}
                    <div className="bg-white border border-gray-200 rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="text-xs text-gray-500 uppercase font-semibold tracking-wider">
                                <tr className="border-b border-gray-200">
                                    <th className="px-6 py-4 bg-gray-50 rounded-tl-xl">
                                        <div className="flex items-center">Page Target <HeaderTooltip id="target" title="The specific web page being monitored for performance and compliance." /></div>
                                    </th>
                                    <th className="px-6 py-4 text-center bg-gray-50">
                                        <div className="flex items-center justify-center">Page Health <HeaderTooltip id="health" title="Aggregate status based on CI/CD governance rules." /></div>
                                    </th>
                                    <th className="px-6 py-4 text-center bg-gray-50">
                                        <div className="flex items-center justify-center">AI Search Visibility <HeaderTooltip id="ai" title="Estimated ranking in LLM-driven search engines." /></div>
                                    </th>
                                    <th className="px-6 py-4 text-center bg-gray-50">
                                        <div className="flex items-center justify-center">SEO Gaps <HeaderTooltip id="seo" title="Missing metadata, canonical tags, or crawlability issues." /></div>
                                    </th>
                                    <th className="px-6 py-4 text-center bg-gray-50">
                                        <div className="flex items-center justify-center">Core Web Vitals Score <HeaderTooltip id="cwv" title="Rolling 28-day CrUX field data (LCP, INP, CLS)." /></div>
                                    </th>
                                    <th className="px-6 py-4 text-center bg-gray-50">
                                        <div className="flex items-center justify-center">A11y Gaps <HeaderTooltip id="a11y" title="WCAG 2.1 AA violations detected via Lighthouse." /></div>
                                    </th>
                                    <th className="px-6 py-4 text-right bg-gray-50 rounded-tr-xl">
                                        <div className="flex items-center justify-end">Remediation <HeaderTooltip id="rem" title="AI agent task delegation and PR generation." /></div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {displayedData.map((row) => (
                                    <tr
                                        key={row.id}
                                        onClick={() => handleRowClick(row.id, row.url, row.status)}
                                        className={`group transition-colors ${row.status === 'critical' ? 'hover:bg-red-50 cursor-pointer bg-red-50/30' : 'hover:bg-gray-50'}`}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{row.title}</div>
                                            <a
                                                href={`https://www.wealthsimple.com${row.url}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={(e) => e.stopPropagation()}
                                                className="text-blue-600 hover:text-blue-800 hover:underline text-xs font-mono mt-0.5 inline-block"
                                            >
                                                {row.url}
                                            </a>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center">{getStatusBadge(row.status)}</div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="font-semibold text-gray-700">{row.seoRank}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {row.seoBlockers && row.seoBlockers.length > 0 ? (
                                                <span className="text-red-500 font-medium text-xs">{row.seoBlockers[0]}</span>
                                            ) : (
                                                <span className="text-gray-400 text-xs">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`font-semibold ${getScoreColor(row.psiScore)}`}>{row.psiScore}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {row.a11yViolations.length > 0 ? (
                                                <div className="flex flex-col items-center space-y-1">
                                                    <span className={`font-semibold ${getScoreColor(row.a11yViolations.length, true)}`}>{row.a11yViolations.length}</span>
                                                    <div className="text-[10px] text-gray-500 max-w-[150px] truncate" title={row.a11yViolations.join(', ')}>
                                                        {row.a11yViolations[0]}
                                                        {row.a11yViolations.length > 1 && <span className="ml-1 opacity-70">(+{row.a11yViolations.length - 1})</span>}
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className={`font-semibold ${getScoreColor(0, true)}`}>0</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {row.status === 'critical' ? (
                                                <button
                                                    disabled={isInitializing === row.id}
                                                    className="bg-gray-900 text-white px-3 py-1.5 rounded-md text-xs font-medium opacity-100 transition-all flex items-center ml-auto disabled:opacity-70 disabled:cursor-wait hover:bg-gray-800"
                                                >
                                                    {isInitializing === row.id ? (
                                                        <>Booting Agents<span className="w-3 h-3 ml-1.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span></>
                                                    ) : (
                                                        <>Delegate to AI Agent <ArrowRight className="w-3 h-3 ml-1" /></>
                                                    )}
                                                </button>
                                            ) : (
                                                <span className="text-gray-400 text-xs font-medium">No action needed</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Pagination Footer */}
                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between rounded-b-xl">
                            <span className="text-sm text-gray-500 font-medium">
                                Showing {isExpanded ? '10' : '5'} of 1,328 Monitored Routes
                            </span>
                            {!isExpanded ? (
                                <button
                                    onClick={() => setIsExpanded(true)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-colors shadow-sm"
                                >
                                    Load More
                                </button>
                            ) : (
                                <span className="text-sm font-medium text-gray-400 px-4 py-1.5 border border-transparent">
                                    End of Results
                                </span>
                            )}
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
}

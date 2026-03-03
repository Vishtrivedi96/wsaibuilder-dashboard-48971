import { ShieldAlert, CheckCircle2, FileCode2, Code } from "lucide-react";

interface AgentCodeReviewProps {
    a11yScore?: number;
    a11yViolations?: string[];
}

export function AgentCodeReview({ a11yScore = 82, a11yViolations = [] }: AgentCodeReviewProps) {
    return (
        <div className="flex flex-col gap-6 pt-2">
            {/* Context / Top Section */}
            <div className="flex bg-amber-50 border border-amber-200 rounded-lg p-4 items-start">
                <ShieldAlert className="w-5 h-5 text-amber-500 mr-3 mt-0.5 shrink-0" />
                <div>
                    <h3 className="text-sm font-semibold text-amber-900">Lighthouse API Flag Detected</h3>
                    <p className="text-sm text-amber-800 mt-1 flex items-center">
                        <span className="font-mono bg-amber-200/50 px-1.5 py-0.5 rounded text-amber-900 text-xs mr-2">A11y Violation</span>
                        ARIA IDs are not unique (4 instances detected in mapping cycle).
                    </p>
                </div>
            </div>

            {/* Middle Section: The AI Diff */}
            <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-800 flex items-center">
                    <FileCode2 className="w-4 h-4 mr-2 text-indigo-600" /> Automated Agent Code Review
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Left: Bad Code */}
                    <div className="bg-[#0D1117] rounded-lg border border-red-900/50 shadow-sm overflow-hidden flex flex-col">
                        <div className="bg-[#161B22] border-b border-gray-800 px-4 py-2 flex items-center justify-between">
                            <span className="text-xs font-mono text-gray-400">StockList.tsx (Original)</span>
                            <span className="text-[10px] uppercase font-bold text-red-400 bg-red-400/10 px-2 py-0.5 rounded">Violation Target</span>
                        </div>
                        <div className="p-4 font-mono text-xs text-gray-300 overflow-x-auto leading-relaxed flex-1">
                            <span className="text-purple-400">export default function</span> <span className="text-blue-400">StockList</span>({'{'} stocks {'}'}) {'{'}
                            <br />
                            <br />{'  '}return (
                            <br />{'    <'}<span className="text-blue-300">div</span>{'>'}
                            <br />{'      {stocks.map((stock) => ('}
                            <div className="bg-red-500/10 border-l-2 border-red-500 -mx-4 px-4 my-1">
                                {'        <'}<span className="text-blue-300">div</span> <span className="text-cyan-200">id</span>=<span className="text-red-300">"stock-row"</span> <span className="text-cyan-200">key</span>={'{stock.symbol}'}{'>'}
                            </div>
                            <div className="bg-red-500/10 border-l-2 border-red-500 -mx-4 px-4 text-gray-500">
                                {'          {/* Conflicting ARIA ID causes screen reader loop */}'}
                            </div>
                            {'          <'}<span className="text-blue-300">StockRow</span> <span className="text-cyan-200">data</span>={'{stock}'} {'>'}
                            <br />{'        </'}<span className="text-blue-300">div</span>{'>'}
                            <br />{'      }))}'}
                            <br />{'    </'}<span className="text-blue-300">div</span>{'>'}
                            <br />{'  );'}
                            <br />{'}'}
                        </div>
                    </div>

                    {/* Right: Agent's Fix */}
                    <div className="bg-[#0D1117] rounded-lg border border-green-900/50 shadow-sm overflow-hidden flex flex-col">
                        <div className="bg-[#161B22] border-b border-gray-800 px-4 py-2 flex items-center justify-between">
                            <span className="text-xs font-mono text-gray-400">StockList.tsx (AI Proposal)</span>
                            <span className="text-[10px] uppercase font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded">Remediated</span>
                        </div>
                        <div className="p-4 font-mono text-xs text-gray-300 overflow-x-auto leading-relaxed flex-1">
                            <div className="bg-green-500/10 border-l-2 border-green-500 -mx-4 px-4 my-1">
                                <span className="text-purple-400">import</span> {'{'} useId {'}'} <span className="text-purple-400">from</span> <span className="text-green-300">'react'</span>;
                            </div>
                            <br />
                            <span className="text-purple-400">export default function</span> <span className="text-blue-400">StockList</span>({'{'} stocks {'}'}) {'{'}
                            <div className="bg-green-500/10 border-l-2 border-green-500 -mx-4 px-4 my-1">
                                {'  '}<span className="text-purple-400">const</span> stockRowId = <span className="text-blue-400">useId</span>();
                            </div>
                            <br />{'  '}return (
                            <br />{'    <'}<span className="text-blue-300">div</span>{'>'}
                            <br />{'      {stocks.map((stock, index) => ('}
                            <div className="bg-green-500/10 border-l-2 border-green-500 -mx-4 px-4 my-1">
                                {'        <'}<span className="text-blue-300">div</span> <span className="text-cyan-200">id</span>={'{`${stockRowId}-${index}`}'} <span className="text-cyan-200">key</span>={'{stock.symbol}'}{'>'}
                            </div>
                            {'          <'}<span className="text-blue-300">StockRow</span> <span className="text-cyan-200">data</span>={'{stock}'} {'>'}
                            <br />{'        </'}<span className="text-blue-300">div</span>{'>'}
                            <br />{'      }))}'}
                            <br />{'    </'}<span className="text-blue-300">div</span>{'>'}
                            <br />{'  );'}
                            <br />{'}'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

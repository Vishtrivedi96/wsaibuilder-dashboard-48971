import { X, ExternalLink, GitPullRequest, CheckCircle2, User, Clock } from "lucide-react";

interface ReviewTicketModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ReviewTicketModal({ isOpen, onClose }: ReviewTicketModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal Content - Simulated Linear/Jira Ticket */}
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-200 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                    <div className="flex items-center space-x-3">
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold tracking-wide">
                            FRCP-1042
                        </span>
                        <span className="text-gray-500 text-sm flex items-center">
                            <GitPullRequest className="w-4 h-4 mr-1.5" /> Code Review Request
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">
                        Automated Remediation: Duplicate ARIA IDs in Mapping Cycle
                    </h2>

                    <div className="grid grid-cols-3 gap-6 mb-6">
                        <div className="col-span-2 space-y-4">
                            <div className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-100 leading-relaxed">
                                <p className="mb-2"><strong>Context:</strong> Lighthouse CI flagged 4 instances of non-unique ARIA IDs on <code className="text-xs bg-gray-200 px-1 rounded">/en-ca/learn/how-to-buy-stocks</code>, violating WCAG 4.1.1.</p>
                                <p className="mb-2"><strong>Resolution:</strong> AI Code Review Agent identified a hardcoded <code className="text-xs bg-gray-200 px-1 rounded">id="stock-row"</code> inside a React mapping function. The AST was structurally rewritten to leverage the <code className="text-xs bg-gray-200 px-1 rounded">useId()</code> hook from React 18 to generate deterministic, globally unique identifiers.</p>
                                <p className="text-purple-600 font-medium text-xs mt-3 flex items-center">
                                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> All axe-core pre-flight checks passed on generated AST.
                                </p>
                            </div>
                        </div>

                        <div className="col-span-1 space-y-4">
                            <div>
                                <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Assignee</span>
                                <div className="flex items-center text-sm font-medium text-gray-900">
                                    <div className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center mr-2">
                                        <User className="w-3.5 h-3.5" />
                                    </div>
                                    Engineering Lead
                                </div>
                            </div>
                            <div>
                                <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Priority</span>
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                    CRITICAL (Compliance Risk)
                                </span>
                            </div>
                            <div>
                                <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">SLA Deadline</span>
                                <div className="flex items-center text-sm text-amber-600 font-medium">
                                    <Clock className="w-4 h-4 mr-1.5" /> 2 Hours
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-4 py-2 text-xs font-mono text-gray-600 border-b border-gray-200 flex justify-between">
                            <span>diff --git a/components/StockList.tsx b/components/StockList.tsx</span>
                            <span className="text-green-600">+3 lines, -1 line</span>
                        </div>
                        <div className="p-4 bg-[#0D1117] text-gray-300 font-mono text-xs overflow-x-auto leading-loose">
                            <div><span className="text-green-400">+ import &#123; useId &#125; from &apos;react&apos;;</span></div>
                            <div className="text-gray-500 mt-2">@@ -15,8 +16,9 @@</div>
                            <div>{'   export default function StockList({ stocks }) {'}</div>
                            <div><span className="text-green-400">+    const stockRowId = useId();</span></div>
                            <div>{'      return ('}</div>
                            <div>{'        <div>'}</div>
                            <div>{'          {stocks.map((stock, index) => ('}</div>
                            <div><span className="text-red-400">-            &lt;div id=&quot;stock-row&quot; key=&#123;stock.symbol&#125;&gt;</span></div>
                            <div><span className="text-green-400">+            &lt;div id=&#123;&#x60;$&#123;stockRowId&#125;-$&#123;index&#125;&#x60;&#125; key=&#123;stock.symbol&#125;&gt;</span></div>
                            <div>{'               <StockRow data={stock} />'}</div>
                            <div>{'             </div>'}</div>
                            <div>{'          ))}'}</div>
                            <div>{'        </div>'}</div>
                            <div>{'      );'}</div>
                            <div>{'   }'}</div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                    <button className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                        Reject Automated PR
                    </button>
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm font-medium transition-colors flex items-center shadow-sm">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open in GitHub
                    </button>
                </div>
            </div>
        </div>
    );
}

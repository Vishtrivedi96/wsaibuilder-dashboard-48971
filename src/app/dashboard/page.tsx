"use client";

import { ShieldAlert, GitPullRequest, CheckCircle2, AlertTriangle, Scale, Zap, ArrowLeft, Activity, Info } from "lucide-react";
import { AgentCodeReview } from "@/components/AgentConflictView";
import { useState, useEffect } from "react";
import { ReviewTicketModal } from "@/components/ReviewTicketModal";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface OrchestratorAIResult {
  ticket_id: string;
  metrics: {
    tbt: number;
    lcp: number;
    a11y_score: number;
  };
  strategy: string;
  target_component: string;
  summary: string;
  diff_snippet: string;
}

export default function Dashboard() {
  const searchParams = useSearchParams();
  const targetUrl = searchParams.get("target") || "https://www.wealthsimple.com/en-ca/learn/how-to-buy-stocks";

  const [aiData, setAiData] = useState<OrchestratorAIResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<{ time: string; msg: string; type: 'info' | 'success' | 'warn' | 'error' }[]>([]);

  // Double Governance Gate State
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isFixVerified, setIsFixVerified] = useState(false);
  const [isDelegateLoading, setIsDelegateLoading] = useState(false);
  const [prDrafted, setPrDrafted] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const InteractiveTooltip = ({ id, content, children, align = "center", position = "top" }: { id: string, content: string, children: React.ReactNode, align?: "center" | "right", position?: "top" | "bottom" }) => {
    const isVisible = activeTooltip === id;

    // Determine positioning logic based on alignment and position
    let positionClasses = "absolute left-1/2 -translate-x-1/2";
    let arrowClasses = "absolute left-1/2 -translate-x-1/2 border-4 border-transparent";

    if (position === "top") {
      positionClasses += " bottom-full mb-2";
      arrowClasses += " top-full border-t-gray-900";
    } else {
      positionClasses += " top-full mt-2";
      arrowClasses += " bottom-full border-b-gray-900";
    }

    if (align === "right") {
      positionClasses = positionClasses.replace("left-1/2 -translate-x-1/2", "right-0");
      arrowClasses = arrowClasses.replace("left-1/2 -translate-x-1/2", "right-4");
    }

    return (
      <div
        className="relative flex items-center"
        onMouseEnter={() => setActiveTooltip(id)}
        onMouseLeave={() => setActiveTooltip(null)}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setActiveTooltip(isVisible ? null : id);
        }}
      >
        {children}
        {isVisible && (
          <div className={`${positionClasses} w-max max-w-[220px] p-2.5 bg-gray-900 text-white text-xs rounded shadow-lg z-50 text-left font-normal normal-case pointer-events-none tracking-normal leading-relaxed`}>
            {content}
            <div className={arrowClasses}></div>
          </div>
        )}
      </div>
    );
  };

  const addLog = (msg: string, type: 'info' | 'success' | 'warn' | 'error' = 'info') => {
    setLogs(prev => [...prev, { time: new Date().toLocaleTimeString([], { hour12: false }), msg, type }]);
  };

  const getMetricColor = (val: number, type: 'lcp' | 'tbt' | 'a11y') => {
    if (type === 'lcp') return val <= 2500 ? 'text-green-600' : val <= 4000 ? 'text-amber-500' : 'text-red-600';
    if (type === 'tbt') return val <= 200 ? 'text-green-600' : val <= 600 ? 'text-amber-500' : 'text-red-600';
    if (type === 'a11y') return val >= 90 ? 'text-green-600' : val >= 50 ? 'text-amber-500' : 'text-red-600';
    return 'text-gray-900';
  };

  const handleStartAnalysis = async (forceFallback: boolean = false) => {
    setHasStarted(true);
    setIsLoading(true);
    setLogs([]);
    setError(null);

    addLog('Awaiting explicit user confirmation...', 'info');
    await new Promise(r => setTimeout(r, 600));

    if (forceFallback) {
      addLog('User initiated synthetic bypass. Injecting hardcoded fallback trace...', 'warn');
      await new Promise(r => setTimeout(r, 1200)); // Simulate mock delay
      setAiData({
        ticket_id: "WS-FALLBACK",
        metrics: {
          tbt: 8239,
          lcp: 1100,
          a11y_score: 82,
          seo_score: 100
        } as any, // Cast to any to handle internal type
        strategy: "REACT_USE_ID_REFACTOR",
        target_component: "src/components/StockList.tsx",
        summary: `Compliance Agent identified duplicate hardcoded ARIA IDs in a list rendering cycle. Proposed and applied React useId() hook to ensure unique DOM references, passing WCAG/axe-core validation.`,
        diff_snippet: "--- a/src/components/StockList.tsx\n+++ b/src/components/StockList.tsx\n@@ -X,Y +X,Y @@\n-  return <div id=\"stock-row\" key={item.id}>\n+  const stockRowId = useId();\n+  return <div id={`${stockRowId}-${index}`} key={item.id}>"
      });
      addLog('Gemini 2.5 AST structural parsing complete.', 'success');
      setIsLoading(false);
      addLog('Orchestration routine finalized.', 'info');
      return;
    }

    addLog(`Initiating connection for: ${targetUrl}`, 'info');
    await new Promise(r => setTimeout(r, 800));
    addLog('Extracting live CrUX telemetry from PageSpeed Insights API...', 'info');

    try {
      const res = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl })
      });

      addLog('PageSpeed data secured. Constructing prompt...', 'info');
      await new Promise(r => setTimeout(r, 600));
      addLog('Transmitting payload to Google Gemini 2.5 Flash...', 'info');

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed AI resolution");

      if (data.ticket_id === "WS-FALLBACK") {
        addLog('HTTP 429 Too Many Requests: Gemini API rate limit hit.', 'error');
        addLog('Injecting synthetic fallback trace to preserve UX flow.', 'warn');
      } else {
        addLog('Gemini 2.5 AST structural parsing complete.', 'success');
      }

      setAiData(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
        addLog(`Connection Error: ${err.message}`, 'error');
      } else {
        setError("An unknown error occurred");
        addLog("Critical system failure during fetch.", 'error');
      }
    } finally {
      setIsLoading(false);
      addLog('Supervisor AI triage complete. Awaiting human authorization.', 'info');
    }
  };

  const handleAuthorizeRemediation = async () => {
    setIsDelegateLoading(true);
    addLog('Supervisor authorized. Delegating AST analysis to A11y Agent...', 'warn');
    await new Promise(r => setTimeout(r, 1500));
    setIsAuthorized(true);
    setIsDelegateLoading(false);
    addLog('A11y Agent code review ready for final governance approval.', 'success');
  };

  const handleCreatePR = async () => {
    addLog('Executive Gov Gate passed. Minting Jira ticket and submitting PR...', 'info');
    await new Promise(r => setTimeout(r, 800));
    setPrDrafted(true);
    addLog('PR #1042 ready. Ticket FRONTEND-892 assigned.', 'success');
  };

  return (
    <div className="flex h-screen bg-neutral-50 text-foreground font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-border bg-white flex flex-col z-10">
        <div className="h-16 flex items-center px-6 border-b border-border hover:bg-gray-50 transition-colors">
          <Link href="/" className="flex items-center text-gray-900 w-full">
            <Activity className="w-5 h-5 mr-2 text-indigo-600" />
            <span className="font-semibold text-sm tracking-tight">Frontend Growth & Risk Control Panel</span>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-2 mt-2">
          <Link href="/fleet" className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 group transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </Link>
        </nav>
      </aside>

      {/* Main Stage */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Header */}
        <header className="h-16 border-b border-border bg-white flex items-center justify-between px-8 shrink-0 z-10 w-full">
          <div className="flex items-center space-x-4 text-sm flex-1 max-w-2xl">
            <span className="text-gray-500 font-medium whitespace-nowrap">Target URL:</span>
            <div className="relative w-full">
              <input
                type="text"
                value={targetUrl}
                className="w-full bg-gray-50 text-gray-800 px-3 py-1.5 rounded-md text-sm font-mono border border-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
                readOnly
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                <span className="bg-gray-200 text-gray-500 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">Simulated</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3 ml-4 shrink-0">
            <InteractiveTooltip id="supervisor" content="Root Agent has paused the CI/CD pipeline for manual triage." align="right" position="bottom">
              <div className="flex items-center text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full cursor-pointer hover:bg-amber-100 transition-colors">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-2 animate-pulse"></span>
                Supervisor Active
              </div>
            </InteractiveTooltip>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-8 pb-32">
          <div className="max-w-5xl mx-auto space-y-8">

            {/* Section Header */}
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-center flex-wrap gap-3">
                  <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Incident Remediation</h1>
                  <span className="bg-gray-100 text-gray-600 font-mono text-sm px-2.5 py-1 rounded-md border border-gray-200">
                    {targetUrl.replace("https://www.wealthsimple.com", "")}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">Live AI trace isolated the exact React component causing A11y violations.</p>
              </div>
              <InteractiveTooltip id="llm" content="View the raw AST and prompt JSON being transmitted to the Gemini API." align="right">
                <div className="flex items-center text-xs font-medium text-purple-700 bg-purple-50 border border-purple-200 px-3 py-1 rounded cursor-pointer hover:bg-purple-100 transition-colors">
                  Live LLM Payload
                </div>
              </InteractiveTooltip>
            </div>

            {!hasStarted ? (
              <div className="w-full h-96 flex flex-col items-center justify-center bg-white rounded-xl border border-border shadow-sm p-8 text-center">
                <ShieldAlert className="w-12 h-12 text-indigo-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2 tracking-tight">API Request Confirmation</h3>
                <p className="text-sm text-gray-500 max-w-md mb-8">
                  You are about to execute a live AI Orchestration trace against <strong className="text-gray-800">{targetUrl}</strong>. This operation will consume exactly <strong className="text-gray-800">1 Google Gemini API Request</strong> and <strong className="text-gray-800">1 PageSpeed Insights API Request</strong>.
                </p>
                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => handleStartAnalysis(false)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-md text-sm font-medium transition-all shadow-md flex items-center justify-center"
                  >
                    <Activity className="w-4 h-4 mr-2" />
                    Confirm & Execute Live Trace
                  </button>
                  <button
                    onClick={() => handleStartAnalysis(true)}
                    className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-8 py-3 rounded-md text-sm font-medium transition-all shadow-sm flex items-center justify-center group"
                  >
                    <ShieldAlert className="w-4 h-4 mr-2 text-amber-500 group-hover:animate-pulse" />
                    Bypass API (Use Synthetic Fallback)
                  </button>
                </div>
              </div>
            ) : isLoading ? (
              <div className="w-full h-96 flex flex-col items-center justify-center bg-white rounded-xl border border-border shadow-sm">
                <div className="relative w-16 h-16 mb-6">
                  <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                  <ShieldAlert className="absolute inset-0 m-auto w-6 h-6 text-indigo-600 animate-pulse" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 tracking-tight">AI Orchestrator Active</h3>
                <p className="text-sm text-gray-500 text-center max-w-sm">Fetching real PageSpeed & CrUX data. Google Gemini is analyzing the AST...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-600 border border-red-200 p-6 rounded-xl">
                <h3 className="font-semibold text-red-700 flex items-center mb-2"><AlertTriangle className="w-5 h-5 mr-2" /> Orchestrator Framework Error</h3>
                <p className="text-sm">{error}</p>
                <button onClick={() => handleStartAnalysis(false)} className="mt-4 text-xs font-bold uppercase tracking-wider bg-red-100 px-3 py-1.5 rounded-md hover:bg-red-200 transition-colors">Retry AI Analysis</button>
              </div>
            ) : (
              <>
                {/* Impact Widgets */}
                <section className="grid grid-cols-5 gap-6">
                  <div className="bg-white border border-border p-5 rounded-lg shadow-sm text-center flex flex-col items-center">
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center justify-center relative w-full leading-relaxed">
                      <div className="flex items-start">
                        <Zap className="w-3.5 h-3.5 mr-1 mt-0.5 shrink-0" />
                        CORE WEB VITALS SCORE
                        <InteractiveTooltip id="cwv" content="Rolling 28-day CrUX field data.">
                          <Info className="w-3.5 h-3.5 ml-1 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors shrink-0 mt-0.5" />
                        </InteractiveTooltip>
                      </div>
                    </h3>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-light text-green-600">94</span>
                    </div>
                    <p className="text-xs text-green-600 mt-3 font-medium flex items-center">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Optimal (28-day CrUX)
                    </p>
                  </div>

                  <div className="bg-white border border-border p-5 rounded-lg shadow-sm text-center flex flex-col items-center">
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center justify-center relative w-full leading-relaxed">
                      <div className="flex items-start">
                        <Activity className="w-3.5 h-3.5 mr-1 mt-0.5 shrink-0" />
                        AI SEARCH VISIBILITY
                        <InteractiveTooltip id="search" content="Estimated ranking in LLM-driven search engines.">
                          <Info className="w-3.5 h-3.5 ml-1 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors shrink-0 mt-0.5" />
                        </InteractiveTooltip>
                      </div>
                    </h3>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-light text-gray-900">Top 10</span>
                    </div>
                    <p className="text-xs text-amber-500 mt-3 font-medium flex items-center">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Risk: Ranking Drop Detected
                    </p>
                  </div>

                  <div className="bg-white border border-border p-5 rounded-lg shadow-sm text-center flex flex-col items-center">
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center justify-center relative w-full leading-relaxed">
                      <div className="flex items-start">
                        <Info className="w-3.5 h-3.5 mr-1 mt-0.5 shrink-0 hidden" />
                        TECHNICAL SEO
                        <InteractiveTooltip id="seo" content="Missing metadata, canonical tags, or crawlability issues.">
                          <Info className="w-3.5 h-3.5 ml-1 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors shrink-0 mt-0.5" />
                        </InteractiveTooltip>
                      </div>
                    </h3>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-light text-amber-500">2 Gaps</span>
                    </div>
                    <p className="text-xs text-amber-500 mt-3 font-medium flex items-center">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Missing metadata
                    </p>
                  </div>

                  <div className="bg-white border border-border p-5 rounded-lg shadow-sm text-center flex flex-col items-center">
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center justify-center relative w-full leading-relaxed">
                      <div className="flex items-start">
                        <Scale className="w-3.5 h-3.5 mr-1 mt-0.5 shrink-0" />
                        COMPLIANCE RISK
                        <InteractiveTooltip id="compliance" content="Probability of AODA/WCAG violation based on Lighthouse audit.">
                          <Info className="w-3.5 h-3.5 ml-1 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors shrink-0 mt-0.5" />
                        </InteractiveTooltip>
                      </div>
                    </h3>
                    <div className="flex items-end space-x-2">
                      <span className={`text-3xl font-light ${getMetricColor(aiData?.metrics?.a11y_score || 0, 'a11y')}`}>{aiData?.metrics?.a11y_score || 0}%</span>
                    </div>
                    <p className="text-xs text-red-500 mt-3 font-medium flex items-center">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Lighthouse A11y Audit
                    </p>
                  </div>

                  <div className="bg-white border border-border p-5 rounded-lg shadow-sm text-center flex flex-col items-center">
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center justify-center relative w-full leading-relaxed">
                      <div className="flex items-start">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1 mt-0.5 shrink-0" />
                        AI CONFIDENCE
                        <InteractiveTooltip id="confidence" content="Agent's statistical confidence in successfully drafting a safe AST refactor." align="right">
                          <Info className="w-3.5 h-3.5 ml-1 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors shrink-0 mt-0.5" />
                        </InteractiveTooltip>
                      </div>
                    </h3>
                    <div className="flex items-end space-x-2">
                      <span className="text-3xl font-light text-gray-900">99.9<span className="text-lg font-medium ml-1">%</span></span>
                    </div>
                    <p className="text-xs text-gray-500 mt-3 font-medium">
                      {aiData?.ticket_id || "Gemini"} Synthetic Trace
                    </p>
                  </div>
                </section>

                {/* The Double Governance Gate UI */}
                {prDrafted ? (
                  // Success State
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 flex flex-col items-center justify-center text-center mt-8 shadow-sm">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-green-900 mb-2 tracking-tight">PR #1042 Drafted Successfully</h2>
                    <p className="text-sm text-green-800 max-w-md">
                      Jira Ticket <strong>FRONTEND-892</strong> has been generated and assigned to the Web Platform team for final merge approval.
                    </p>
                  </div>
                ) : !isAuthorized ? (
                  // Gate 1: Triaging the API Data
                  <div className="bg-white border border-border rounded-lg shadow-sm mt-8">
                    <div className="px-6 py-5 border-b border-border bg-[#F7F7F7] flex items-center justify-between rounded-t-lg">
                      <InteractiveTooltip id="gate1" content="Cost-Control Gate: Human verification required before spending AI compute budget.">
                        <h2 className="text-base font-semibold text-gray-900 flex items-center tracking-tight cursor-pointer hover:text-gray-600 transition-colors">
                          <ShieldAlert className="w-5 h-5 mr-3 text-amber-500" />
                          Governance Gate: Human Triage & Authorization
                        </h2>
                      </InteractiveTooltip>
                    </div>
                    <div className="p-8">
                      {isDismissed ? (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-6 flex flex-col items-center justify-center text-center shadow-sm">
                          <CheckCircle2 className="w-8 h-8 text-green-500 mb-3" />
                          <h3 className="text-sm font-semibold text-green-900">Incident Dismissed</h3>
                          <p className="text-sm text-green-800 mt-1 mb-5">Supervisor AI stood down.</p>
                          <button
                            onClick={() => {
                              setIsDismissed(false);
                              addLog('Supervisor reversed dismissal. Re-engaging triage.', 'warn');
                            }}
                            className="text-xs font-medium text-green-700 bg-white border border-green-300 px-4 py-1.5 rounded hover:bg-green-50 transition-colors shadow-sm"
                          >
                            ↺ Undo Dismissal
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex bg-amber-50 border border-amber-200 rounded-lg p-5 items-start mb-8">
                            <AlertTriangle className="w-5 h-5 text-amber-500 mr-3 mt-0.5 shrink-0" />
                            <div>
                              <h3 className="text-sm font-semibold text-amber-900">Critical Pipeline Alert</h3>
                              <p className="text-sm text-amber-800 mt-1 flex items-center">
                                <span className="font-mono bg-amber-200/50 px-2 py-0.5 rounded text-amber-900 text-xs mr-2 font-medium">A11y Violation</span>
                                ARIA IDs are not unique (4 instances detected in mapping cycle).
                              </p>
                            </div>
                          </div>

                          {isDelegateLoading ? (
                            <div className="flex flex-col items-center justify-center py-6 text-gray-500 w-full bg-[#F7F7F7] rounded-lg border border-gray-100">
                              <div className="relative w-8 h-8 mb-4">
                                <div className="absolute inset-0 border-2 border-gray-200 rounded-full"></div>
                                <div className="absolute inset-0 border-2 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                              </div>
                              <span className="text-sm font-medium">Supervisor delegating AST analysis to A11y Agent...</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-4">
                              <button
                                onClick={handleAuthorizeRemediation}
                                className="bg-gray-900 hover:bg-black text-white px-6 py-2.5 rounded-md text-sm font-medium transition-colors shadow-sm"
                              >
                                Authorize AI Remediation
                              </button>
                              <button
                                onClick={() => {
                                  setIsDismissed(true);
                                  addLog('Incident manually dismissed by supervisor. Standing down.', 'success');
                                }}
                                className="bg-transparent hover:bg-gray-100 text-gray-600 px-6 py-2.5 rounded-md text-sm font-medium transition-colors"
                              >
                                Dismiss (False Positive)
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  // Gate 2: The Agent Code Review
                  <div className="bg-white border border-border rounded-lg shadow-sm mt-8 transition-all animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="px-6 py-5 border-b border-border bg-[#F7F7F7] flex items-center justify-between rounded-t-lg">
                      <h2 className="text-base font-semibold text-gray-900 flex items-center tracking-tight">
                        <GitPullRequest className="w-5 h-5 mr-3 text-indigo-600" />
                        Governance Gate: Code review handoff
                      </h2>
                      <div className="text-xs font-medium text-gray-500 flex items-center bg-white px-3 py-1.5 rounded-full border border-gray-200 shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
                        A11y Agent Remediation Complete
                      </div>
                    </div>
                    <div className="p-6">
                      {/* AST Conflict Alert Box */}
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-5 mb-6 flex items-start">
                        <GitPullRequest className="w-5 h-5 text-purple-600 mr-3 mt-0.5 shrink-0" />
                        <div>
                          <h3 className="text-sm font-semibold text-purple-900 flex items-center">
                            AST Conflict Engine Activated <span className="ml-2 bg-purple-200 text-purple-800 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded tracking-wide">Resolved</span>
                          </h3>
                          <div className="text-sm text-purple-800 mt-2 space-y-1">
                            <p><strong>SEO Agent</strong> (keywords) and <strong>A11y Agent</strong> (ARIA) both targeted line 42.</p>
                            <p className="font-medium text-purple-900 flex items-center">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-purple-600" />
                              Resolution: Supervisor merged AST nodes, prioritizing AODA compliance.
                            </p>
                          </div>
                        </div>
                      </div>

                      <AgentCodeReview a11yScore={aiData?.metrics?.a11y_score || 82} />

                      {/* Explicit PR Handoff Footer */}
                      <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
                        <label className="flex items-center space-x-3 cursor-pointer group">
                          <div className="relative flex items-center justify-center w-5 h-5 rounded border border-gray-300 bg-white group-hover:border-indigo-500 transition-colors">
                            <input
                              type="checkbox"
                              checked={isFixVerified}
                              onChange={(e) => setIsFixVerified(e.target.checked)}
                              className="peer absolute inset-0 opacity-0 cursor-pointer"
                            />
                            {isFixVerified && <CheckCircle2 className="w-4 h-4 text-indigo-600 absolute pointer-events-none" />}
                          </div>
                          <span className="text-sm font-medium text-gray-700 select-none">I have reviewed the AI's proposed code and approve it for PR generation.</span>
                        </label>

                        <button
                          onClick={handleCreatePR}
                          disabled={!isFixVerified}
                          className={`px-8 py-3 rounded-md text-sm font-medium transition-all flex items-center ${isFixVerified ? 'bg-gray-900 hover:bg-black text-white shadow-md' : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'}`}
                        >
                          <GitPullRequest className="w-4 h-4 mr-2" />
                          Draft PR & Create Jira Ticket
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

      </main>

      {/* API Log Sidebar */}
      <aside className="w-80 border-l border-border bg-[#0D1117] flex flex-col z-10 text-gray-300">
        <div className="h-16 flex items-center px-6 border-b border-gray-800 bg-[#161B22] shrink-0">
          <Activity className="w-4 h-4 mr-2 text-green-400" />
          <span className="font-mono text-xs font-semibold tracking-wider text-gray-100">NETWORK LOGS</span>
        </div>
        <div className="flex-1 overflow-auto p-4 space-y-3 font-mono text-[11px] leading-relaxed">
          {logs.length === 0 ? (
            <div className="text-gray-600 italic">Waiting for API confirmation...</div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="flex space-x-2 transition-all">
                <span className="text-gray-600 shrink-0">[{log.time}]</span>
                <span className={`${log.type === 'error' ? 'text-red-400 font-medium' :
                  log.type === 'success' ? 'text-green-400 font-medium' :
                    log.type === 'warn' ? 'text-amber-400 font-medium' :
                      'text-gray-300'
                  }`}>
                  {log.msg}
                </span>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex space-x-2 text-gray-500 animate-pulse">
              <span>[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
              <span>Waiting for response...</span>
            </div>
          )}
        </div>
      </aside>

    </div>
  );
}

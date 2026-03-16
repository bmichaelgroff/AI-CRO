"use client";

interface Pattern {
  id: string;
  title: string;
  severity: "critical" | "warning" | "opportunity";
  description: string;
  dataPoints: string[];
  impact: "High" | "Medium" | "Low";
}

interface Recommendation {
  id: string;
  title: string;
  priority: "P1" | "P2" | "P3";
  category: "UX" | "Content" | "Technical" | "Traffic" | "Funnel";
  description: string;
  expectedImpact: string;
  effort: "Low" | "Medium" | "High";
  testIdea: string;
}

interface QuickWin {
  title: string;
  action: string;
  rationale: string;
}

interface Analysis {
  summary: string;
  keyMetrics?: {
    totalSessions?: number;
    totalConversions?: number;
    overallConversionRate?: string;
    avgBounceRate?: string;
  };
  patterns: Pattern[];
  recommendations: Recommendation[];
  quickWins: QuickWin[];
}

interface AnalysisDashboardProps {
  analysis: Record<string, unknown>;
  propertyName: string;
}

const severityConfig = {
  critical: {
    label: "Critical",
    bg: "bg-red-950/50",
    border: "border-red-800/60",
    badge: "bg-red-900 text-red-300",
    dot: "bg-red-500",
  },
  warning: {
    label: "Warning",
    bg: "bg-amber-950/40",
    border: "border-amber-800/60",
    badge: "bg-amber-900 text-amber-300",
    dot: "bg-amber-500",
  },
  opportunity: {
    label: "Opportunity",
    bg: "bg-emerald-950/40",
    border: "border-emerald-800/60",
    badge: "bg-emerald-900 text-emerald-300",
    dot: "bg-emerald-500",
  },
};

const priorityConfig = {
  P1: { label: "P1 · High Priority", bg: "bg-red-900/40 text-red-300 border-red-800" },
  P2: { label: "P2 · Medium Priority", bg: "bg-amber-900/40 text-amber-300 border-amber-800" },
  P3: { label: "P3 · Low Priority", bg: "bg-gray-800 text-gray-400 border-gray-700" },
};

const effortConfig = {
  Low: "bg-emerald-900/40 text-emerald-400",
  Medium: "bg-amber-900/40 text-amber-400",
  High: "bg-red-900/40 text-red-400",
};

const categoryConfig: Record<string, string> = {
  UX: "bg-blue-900/40 text-blue-400",
  Content: "bg-violet-900/40 text-violet-400",
  Technical: "bg-gray-800 text-gray-400",
  Traffic: "bg-orange-900/40 text-orange-400",
  Funnel: "bg-pink-900/40 text-pink-400",
};

export function AnalysisDashboard({ analysis: rawAnalysis, propertyName }: AnalysisDashboardProps) {
  const analysis = rawAnalysis as unknown as Analysis;
  const now = new Date();
  const dateRange = `${new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;

  return (
    <div className="space-y-8">
      {/* Summary header */}
      <div className="bg-gradient-to-r from-violet-950/60 to-gray-900 border border-violet-800/40 rounded-2xl p-6 space-y-4">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-violet-400 font-medium uppercase tracking-wider">AI Analysis</span>
              <span className="text-gray-600">·</span>
              <span className="text-xs text-gray-500">{dateRange}</span>
            </div>
            <h1 className="text-2xl font-bold text-white">{propertyName}</h1>
          </div>
          <div className="flex items-center gap-2 bg-violet-900/30 border border-violet-700/40 rounded-lg px-3 py-2">
            <svg className="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <span className="text-violet-300 text-sm font-medium">Claude AI</span>
          </div>
        </div>

        <p className="text-gray-300 leading-relaxed">{analysis.summary}</p>

        {/* Key metrics */}
        {analysis.keyMetrics && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            {[
              { label: "Sessions", value: analysis.keyMetrics.totalSessions?.toLocaleString() },
              { label: "Conversions", value: analysis.keyMetrics.totalConversions?.toLocaleString() },
              { label: "Conversion Rate", value: analysis.keyMetrics.overallConversionRate },
              { label: "Avg Bounce Rate", value: analysis.keyMetrics.avgBounceRate },
            ].map((metric) =>
              metric.value ? (
                <div key={metric.label} className="bg-gray-900/60 rounded-xl p-4">
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{metric.label}</p>
                  <p className="text-white text-xl font-bold">{metric.value}</p>
                </div>
              ) : null
            )}
          </div>
        )}
      </div>

      {/* Quick wins */}
      {analysis.quickWins?.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full" />
            Quick Wins This Week
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {analysis.quickWins.map((win, i) => (
              <div key={i} className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-5 space-y-3">
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-emerald-800/60 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-emerald-300 text-sm">{win.title}</h3>
                </div>
                <p className="text-white text-sm">{win.action}</p>
                <p className="text-gray-400 text-xs">{win.rationale}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Patterns */}
      {analysis.patterns?.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="w-2 h-2 bg-violet-500 rounded-full" />
            Detected Patterns
          </h2>
          <div className="space-y-3">
            {analysis.patterns.map((pattern) => {
              const config = severityConfig[pattern.severity] || severityConfig.opportunity;
              return (
                <div
                  key={pattern.id}
                  className={`${config.bg} ${config.border} border rounded-xl p-5 space-y-3`}
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${config.dot} flex-shrink-0`} />
                      <h3 className="font-semibold text-white">{pattern.title}</h3>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${config.badge}`}>
                        {config.label}
                      </span>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-gray-800 text-gray-400">
                        {pattern.impact} Impact
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm">{pattern.description}</p>
                  {pattern.dataPoints?.length > 0 && (
                    <ul className="space-y-1">
                      {pattern.dataPoints.map((dp, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                          <span className="text-gray-600 mt-0.5 flex-shrink-0">→</span>
                          {dp}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recommendations */}
      {analysis.recommendations?.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full" />
            CRO Recommendations
          </h2>
          <div className="space-y-4">
            {analysis.recommendations.map((rec) => {
              const pConfig = priorityConfig[rec.priority] || priorityConfig.P3;
              return (
                <div
                  key={rec.id}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <h3 className="font-semibold text-white text-base">{rec.title}</h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${pConfig.bg}`}>
                        {pConfig.label}
                      </span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${categoryConfig[rec.category] || categoryConfig.Technical}`}>
                        {rec.category}
                      </span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${effortConfig[rec.effort]}`}>
                        {rec.effort} Effort
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-300 text-sm leading-relaxed">{rec.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-gray-800/60 rounded-lg p-4 space-y-1">
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Expected Impact</p>
                      <p className="text-sm text-emerald-400 font-medium">{rec.expectedImpact}</p>
                    </div>
                    <div className="bg-gray-800/60 rounded-lg p-4 space-y-1">
                      <p className="text-xs text-gray-500 uppercase tracking-wider">A/B Test Idea</p>
                      <p className="text-sm text-blue-300 leading-relaxed">{rec.testIdea}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Footer */}
      <div className="border-t border-gray-800 pt-6 text-center text-sm text-gray-600">
        Analysis generated by Claude AI · Data from Google Analytics 4 · Last 30 days
      </div>
    </div>
  );
}

"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PropertySelector } from "@/components/PropertySelector";
import { AnalysisDashboard } from "@/components/AnalysisDashboard";

interface GA4Property {
  name: string;
  displayName: string;
  parent: string;
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [selectedProperty, setSelectedProperty] = useState<GA4Property | null>(null);
  const [analysis, setAnalysis] = useState<Record<string, unknown> | null>(null);
  const [analyticsData, setAnalyticsData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"select" | "analyzing" | "results">("select");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-violet-500" />
      </div>
    );
  }

  if (!session) return null;

  const handleAnalyze = async (property: GA4Property) => {
    setSelectedProperty(property);
    setLoading(true);
    setStep("analyzing");
    setError(null);

    try {
      // Step 1: Fetch GA4 data
      const analyticsRes = await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: session.accessToken,
          propertyId: property.name,
        }),
      });

      if (!analyticsRes.ok) {
        const err = await analyticsRes.json();
        throw new Error(err.error || "Failed to fetch analytics data");
      }

      const data = await analyticsRes.json();
      setAnalyticsData(data);

      // Step 2: Analyze with Claude
      const analysisRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analyticsData: data,
          propertyName: property.displayName,
        }),
      });

      if (!analysisRes.ok) {
        const err = await analysisRes.json();
        throw new Error(err.error || "Failed to analyze data");
      }

      const analysisData = await analysisRes.json();
      setAnalysis(analysisData);
      setStep("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setStep("select");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedProperty(null);
    setAnalysis(null);
    setAnalyticsData(null);
    setStep("select");
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 sticky top-0 bg-gray-950/95 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="font-semibold text-white">AI CRO Strategist</span>
            {selectedProperty && step === "results" && (
              <>
                <span className="text-gray-600">/</span>
                <span className="text-gray-400 text-sm">{selectedProperty.displayName}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            {step === "results" && (
              <button
                onClick={handleReset}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Analyze another property
              </button>
            )}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-violet-700 flex items-center justify-center text-xs font-bold text-white">
                {session.user?.name?.charAt(0) || "U"}
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
        {error && (
          <div className="mb-6 bg-red-950 border border-red-800 rounded-xl p-4 flex items-start gap-3">
            <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-red-300 font-medium">Error</p>
              <p className="text-red-400 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {step === "select" && (
          <PropertySelector
            accessToken={session.accessToken!}
            onAnalyze={handleAnalyze}
          />
        )}

        {step === "analyzing" && (
          <AnalyzingState propertyName={selectedProperty?.displayName} />
        )}

        {step === "results" && analysis && selectedProperty && (
          <AnalysisDashboard
            analysis={analysis}
            propertyName={selectedProperty.displayName}
          />
        )}
      </main>
    </div>
  );
}

function AnalyzingState({ propertyName }: { propertyName?: string }) {
  const steps = [
    { label: "Fetching GA4 data", desc: "Pulling 30 days of analytics" },
    { label: "Detecting patterns", desc: "Analyzing traffic, conversions & behavior" },
    { label: "Generating insights", desc: "Claude is crafting your CRO strategy" },
  ];

  return (
    <div className="flex flex-col items-center justify-center py-24 space-y-8">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-gray-800" />
        <div className="absolute inset-0 rounded-full border-4 border-t-violet-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-6 h-6 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
      </div>

      <div className="text-center space-y-2">
        <h2 className="text-xl font-semibold text-white">
          Analyzing {propertyName || "your property"}
        </h2>
        <p className="text-gray-400">This usually takes 15-30 seconds</p>
      </div>

      <div className="space-y-3 w-full max-w-sm">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center gap-3 text-sm">
            <div className="w-6 h-6 rounded-full border-2 border-violet-700 bg-violet-900/30 flex items-center justify-center flex-shrink-0">
              <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
            </div>
            <div>
              <span className="text-gray-300">{step.label}</span>
              <span className="text-gray-600 ml-2">{step.desc}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

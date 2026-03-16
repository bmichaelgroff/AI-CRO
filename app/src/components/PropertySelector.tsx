"use client";

import { useState, useEffect } from "react";

interface GA4Property {
  name: string;
  displayName: string;
  parent: string;
}

interface GA4Account {
  name: string;
  displayName: string;
}

interface PropertySelectorProps {
  accessToken: string;
  onAnalyze: (property: GA4Property) => void;
}

export function PropertySelector({ accessToken, onAnalyze }: PropertySelectorProps) {
  const [accounts, setAccounts] = useState<GA4Account[]>([]);
  const [properties, setProperties] = useState<GA4Property[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<GA4Property | null>(null);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingProperties, setLoadingProperties] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoadingAccounts(true);
      const res = await fetch(
        "https://analyticsadmin.googleapis.com/v1beta/accounts",
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!res.ok) throw new Error("Failed to fetch GA4 accounts");
      const data = await res.json();
      const accountList = data.accounts || [];
      setAccounts(accountList);

      // Auto-fetch properties for all accounts
      if (accountList.length > 0) {
        await fetchAllProperties(accountList);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load accounts");
    } finally {
      setLoadingAccounts(false);
    }
  };

  const fetchAllProperties = async (accountList: GA4Account[]) => {
    setLoadingProperties(true);
    try {
      const allProperties: GA4Property[] = [];
      for (const account of accountList) {
        const res = await fetch(
          `https://analyticsadmin.googleapis.com/v1beta/properties?filter=parent:${account.name}`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
        if (res.ok) {
          const data = await res.json();
          if (data.properties) {
            allProperties.push(...data.properties);
          }
        }
      }
      setProperties(allProperties);
      if (allProperties.length === 1) {
        setSelectedProperty(allProperties[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load properties");
    } finally {
      setLoadingProperties(false);
    }
  };

  if (loadingAccounts) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-violet-500" />
        <p className="text-gray-400">Loading your GA4 accounts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div className="bg-red-950 border border-red-800 rounded-xl p-6 space-y-3">
          <h3 className="text-red-300 font-semibold">Could not load GA4 accounts</h3>
          <p className="text-red-400 text-sm">{error}</p>
          <p className="text-gray-500 text-sm">
            Make sure you granted the Google Analytics read permission during sign-in.
          </p>
          <button
            onClick={fetchAccounts}
            className="text-sm text-violet-400 hover:text-violet-300 underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (properties.length === 0 && !loadingProperties) {
    return (
      <div className="max-w-lg mx-auto mt-12 text-center space-y-4">
        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h3 className="text-white font-semibold">No GA4 properties found</h3>
        <p className="text-gray-400 text-sm">
          No Google Analytics 4 properties were found in your account.
          Make sure you have GA4 set up at analytics.google.com.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Welcome */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-white">Select a GA4 property</h1>
        <p className="text-gray-400">
          Choose the property you want to analyze. We'll fetch the last 30 days of data
          and generate CRO recommendations.
        </p>
      </div>

      {/* Property list */}
      {loadingProperties ? (
        <div className="flex items-center gap-3 text-gray-400">
          <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-violet-500" />
          Loading properties...
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((property) => {
            const isSelected = selectedProperty?.name === property.name;
            const accountName = accounts.find(
              (a) => a.name === property.parent
            )?.displayName;

            return (
              <button
                key={property.name}
                onClick={() => setSelectedProperty(property)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  isSelected
                    ? "border-violet-500 bg-violet-950/40"
                    : "border-gray-800 bg-gray-900 hover:border-gray-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-medium text-white">{property.displayName}</p>
                    <p className="text-xs text-gray-500">
                      {accountName && <span>{accountName} · </span>}
                      {property.name.replace("properties/", "Property ")}
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      isSelected
                        ? "border-violet-500 bg-violet-500"
                        : "border-gray-600"
                    }`}
                  >
                    {isSelected && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Date range info */}
      <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-xl p-4 text-sm text-gray-400">
        <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        Analyzing <strong className="text-gray-300 mx-1">last 30 days</strong> of data across traffic, conversions, bounce rates, and device types
      </div>

      {/* Analyze button */}
      <button
        onClick={() => selectedProperty && onAnalyze(selectedProperty)}
        disabled={!selectedProperty}
        className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        Analyze with AI
      </button>
    </div>
  );
}

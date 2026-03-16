import { NextRequest, NextResponse } from "next/server";

interface GA4Row {
  dimensionValues?: Array<{ value: string }>;
  metricValues?: Array<{ value: string }>;
}

interface GA4Response {
  rows?: GA4Row[];
  dimensionHeaders?: Array<{ name: string }>;
  metricHeaders?: Array<{ name: string; type: string }>;
  totals?: GA4Row[];
  rowCount?: number;
}

async function fetchGA4Report(
  accessToken: string,
  propertyId: string,
  dimensions: string[],
  metrics: string[],
  dateRange = { startDate: "30daysAgo", endDate: "today" }
): Promise<GA4Response> {
  const response = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        dateRanges: [dateRange],
        dimensions: dimensions.map((name) => ({ name })),
        metrics: metrics.map((name) => ({ name })),
        limit: 50,
        returnPropertyQuota: false,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "GA4 API error");
  }

  return response.json();
}

export async function POST(request: NextRequest) {
  try {
    const { accessToken, propertyId } = await request.json();

    if (!accessToken || !propertyId) {
      return NextResponse.json(
        { error: "Missing accessToken or propertyId" },
        { status: 400 }
      );
    }

    const cleanPropertyId = propertyId.replace("properties/", "");

    // Fetch multiple reports in parallel
    const [
      trafficByChannel,
      pagePerformance,
      deviceBreakdown,
      conversionsBySource,
      userEngagement,
      landingPages,
    ] = await Promise.all([
      // Traffic by channel
      fetchGA4Report(
        accessToken,
        cleanPropertyId,
        ["sessionDefaultChannelGrouping"],
        ["sessions", "conversions", "bounceRate", "averageSessionDuration"]
      ),
      // Top pages by views
      fetchGA4Report(
        accessToken,
        cleanPropertyId,
        ["pagePath"],
        ["screenPageViews", "averageSessionDuration", "bounceRate", "conversions"]
      ),
      // Device breakdown
      fetchGA4Report(
        accessToken,
        cleanPropertyId,
        ["deviceCategory"],
        ["sessions", "conversions", "bounceRate", "engagementRate"]
      ),
      // Conversions by source/medium
      fetchGA4Report(
        accessToken,
        cleanPropertyId,
        ["sessionSourceMedium"],
        ["sessions", "conversions", "bounceRate"]
      ),
      // Daily sessions over 30 days
      fetchGA4Report(
        accessToken,
        cleanPropertyId,
        ["date"],
        ["sessions", "newUsers", "engagedSessions"]
      ),
      // Landing page performance
      fetchGA4Report(
        accessToken,
        cleanPropertyId,
        ["landingPagePlusQueryString"],
        ["sessions", "bounceRate", "conversions", "engagementRate"]
      ),
    ]);

    return NextResponse.json({
      trafficByChannel,
      pagePerformance,
      deviceBreakdown,
      conversionsBySource,
      userEngagement,
      landingPages,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

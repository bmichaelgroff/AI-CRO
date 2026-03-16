import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function formatAnalyticsForPrompt(data: Record<string, unknown>): string {
  const sections: string[] = [];

  // Traffic by channel
  if (data.trafficByChannel) {
    const report = data.trafficByChannel as {
      rows?: Array<{ dimensionValues: Array<{ value: string }>; metricValues: Array<{ value: string }> }>;
    };
    const rows = report.rows || [];
    sections.push("## Traffic by Channel (last 30 days)");
    sections.push("Channel | Sessions | Conversions | Bounce Rate | Avg Duration");
    sections.push("---|---|---|---|---");
    rows.forEach((row) => {
      const [channel] = row.dimensionValues.map((d) => d.value);
      const [sessions, conversions, bounceRate, avgDuration] = row.metricValues.map((m) => m.value);
      const bounce = (parseFloat(bounceRate) * 100).toFixed(1) + "%";
      const duration = Math.round(parseFloat(avgDuration)) + "s";
      sections.push(`${channel} | ${sessions} | ${conversions} | ${bounce} | ${duration}`);
    });
    sections.push("");
  }

  // Top pages
  if (data.pagePerformance) {
    const report = data.pagePerformance as {
      rows?: Array<{ dimensionValues: Array<{ value: string }>; metricValues: Array<{ value: string }> }>;
    };
    const rows = (report.rows || []).slice(0, 15);
    sections.push("## Top Pages by Views");
    sections.push("Page | Views | Avg Duration | Bounce Rate | Conversions");
    sections.push("---|---|---|---|---");
    rows.forEach((row) => {
      const [page] = row.dimensionValues.map((d) => d.value);
      const [views, avgDuration, bounceRate, conversions] = row.metricValues.map((m) => m.value);
      const bounce = (parseFloat(bounceRate) * 100).toFixed(1) + "%";
      const duration = Math.round(parseFloat(avgDuration)) + "s";
      const shortPage = page.length > 50 ? page.substring(0, 50) + "..." : page;
      sections.push(`${shortPage} | ${views} | ${duration} | ${bounce} | ${conversions}`);
    });
    sections.push("");
  }

  // Device breakdown
  if (data.deviceBreakdown) {
    const report = data.deviceBreakdown as {
      rows?: Array<{ dimensionValues: Array<{ value: string }>; metricValues: Array<{ value: string }> }>;
    };
    const rows = report.rows || [];
    sections.push("## Device Breakdown");
    sections.push("Device | Sessions | Conversions | Bounce Rate | Engagement Rate");
    sections.push("---|---|---|---|---");
    rows.forEach((row) => {
      const [device] = row.dimensionValues.map((d) => d.value);
      const [sessions, conversions, bounceRate, engagementRate] = row.metricValues.map((m) => m.value);
      const bounce = (parseFloat(bounceRate) * 100).toFixed(1) + "%";
      const engagement = (parseFloat(engagementRate) * 100).toFixed(1) + "%";
      sections.push(`${device} | ${sessions} | ${conversions} | ${bounce} | ${engagement}`);
    });
    sections.push("");
  }

  // Top sources/mediums
  if (data.conversionsBySource) {
    const report = data.conversionsBySource as {
      rows?: Array<{ dimensionValues: Array<{ value: string }>; metricValues: Array<{ value: string }> }>;
    };
    const rows = (report.rows || []).slice(0, 10);
    sections.push("## Top Sources/Mediums");
    sections.push("Source/Medium | Sessions | Conversions | Bounce Rate");
    sections.push("---|---|---|---");
    rows.forEach((row) => {
      const [source] = row.dimensionValues.map((d) => d.value);
      const [sessions, conversions, bounceRate] = row.metricValues.map((m) => m.value);
      const bounce = (parseFloat(bounceRate) * 100).toFixed(1) + "%";
      sections.push(`${source} | ${sessions} | ${conversions} | ${bounce}`);
    });
    sections.push("");
  }

  // Landing pages
  if (data.landingPages) {
    const report = data.landingPages as {
      rows?: Array<{ dimensionValues: Array<{ value: string }>; metricValues: Array<{ value: string }> }>;
    };
    const rows = (report.rows || []).slice(0, 10);
    sections.push("## Top Landing Pages");
    sections.push("Landing Page | Sessions | Bounce Rate | Conversions | Engagement Rate");
    sections.push("---|---|---|---|---");
    rows.forEach((row) => {
      const [page] = row.dimensionValues.map((d) => d.value);
      const [sessions, bounceRate, conversions, engagementRate] = row.metricValues.map((m) => m.value);
      const bounce = (parseFloat(bounceRate) * 100).toFixed(1) + "%";
      const engagement = (parseFloat(engagementRate) * 100).toFixed(1) + "%";
      const shortPage = page.length > 50 ? page.substring(0, 50) + "..." : page;
      sections.push(`${shortPage} | ${sessions} | ${bounce} | ${conversions} | ${engagement}`);
    });
  }

  return sections.join("\n");
}

export async function POST(request: NextRequest) {
  try {
    const { analyticsData, propertyName } = await request.json();

    if (!analyticsData) {
      return NextResponse.json({ error: "Missing analyticsData" }, { status: 400 });
    }

    const formattedData = formatAnalyticsForPrompt(analyticsData);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: `You are an expert CRO (Conversion Rate Optimization) strategist with deep knowledge of Google Analytics, UX design, and digital marketing.

Analyze the following Google Analytics 4 data for ${propertyName || "this website"} from the past 30 days and provide actionable CRO insights.

${formattedData}

Please provide your analysis in the following JSON structure:
{
  "summary": "2-3 sentence executive summary of the website's conversion health",
  "keyMetrics": {
    "totalSessions": number,
    "totalConversions": number,
    "overallConversionRate": "X.X%",
    "avgBounceRate": "X.X%"
  },
  "patterns": [
    {
      "id": "unique-id",
      "title": "Pattern title",
      "severity": "critical|warning|opportunity",
      "description": "What pattern was detected",
      "dataPoints": ["specific data point 1", "specific data point 2"],
      "impact": "High|Medium|Low"
    }
  ],
  "recommendations": [
    {
      "id": "unique-id",
      "title": "Recommendation title",
      "priority": "P1|P2|P3",
      "category": "UX|Content|Technical|Traffic|Funnel",
      "description": "Detailed description of what to do and why",
      "expectedImpact": "Expected lift or improvement",
      "effort": "Low|Medium|High",
      "testIdea": "Specific A/B test hypothesis to validate this"
    }
  ],
  "quickWins": [
    {
      "title": "Quick win title",
      "action": "Specific action to take this week",
      "rationale": "Why this will help"
    }
  ]
}

Focus on:
- High bounce rate pages that get significant traffic
- Underperforming channels with high potential
- Device-specific conversion gaps
- Landing page optimization opportunities
- Traffic sources with good volume but low conversion
- Engagement patterns that signal user friction

Provide 4-6 patterns, 5-8 recommendations, and 3-4 quick wins. Be specific and data-driven.`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }

    // Extract JSON from the response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse JSON from Claude response");
    }

    const analysis = JSON.parse(jsonMatch[0]);
    return NextResponse.json(analysis);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

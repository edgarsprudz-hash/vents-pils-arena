import { NextRequest, NextResponse } from "next/server";
import { requireSmmAdmin } from "../../../../lib/smm-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GRAPH_VERSION = "v24.0";
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;
type MetricPoint = { value: number; end_time?: string };
type MetricSeries = { name: string; values: MetricPoint[] };

async function graphGet(path: string, token: string, params: Record<string, string> = {}) {
  const url = new URL(`${GRAPH_BASE}/${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set("access_token", token);
  const response = await fetch(url, { cache: "no-store" });
  const body = await response.json();
  if (!response.ok || body.error) {
    const error = body.error || {};
    throw new Error(error.message || `Meta Graph API request failed (${response.status})`);
  }
  return body;
}

async function readMetric(userId: string, token: string, metric: string, since: number, until: number): Promise<MetricSeries | null> {
  try {
    const body = await graphGet(`${encodeURIComponent(userId)}/insights`, token, {
      metric,
      period: "day",
      since: String(since),
      until: String(until),
    });
    const row = Array.isArray(body.data) ? body.data[0] : null;
    if (!row) return null;
    return {
      name: metric,
      values: Array.isArray(row.values)
        ? row.values.map((entry: any) => ({ value: Number(entry.value) || 0, end_time: entry.end_time }))
        : [],
    };
  } catch {
    return null;
  }
}

async function readMediaInsights(media: any, token: string) {
  try {
    const body = await graphGet(`${encodeURIComponent(String(media.id))}/insights`, token, {
      metric: "reach,likes,comments,saved,shares,total_interactions,views",
    });
    const metrics: Record<string, number> = {};
    for (const item of Array.isArray(body.data) ? body.data : []) {
      const first = Array.isArray(item.values) ? item.values[0]?.value : item.value;
      metrics[item.name] = Number(first) || 0;
    }
    const interactions = metrics.total_interactions ?? ((metrics.likes || 0) + (metrics.comments || 0) + (metrics.saved || 0) + (metrics.shares || 0));
    return {
      id: media.id,
      caption: media.caption || "",
      mediaType: media.media_type || "UNKNOWN",
      permalink: media.permalink || null,
      timestamp: media.timestamp || null,
      reach: metrics.reach ?? null,
      views: metrics.views ?? null,
      likes: metrics.likes ?? null,
      comments: metrics.comments ?? null,
      saves: metrics.saved ?? null,
      shares: metrics.shares ?? null,
      interactions,
    };
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const admin = await requireSmmAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return NextResponse.json({ error: "INSTAGRAM_ACCESS_TOKEN is not configured." }, { status: 503 });

  try {
    const assigned = await graphGet("me/assigned_instagram_accounts", token);
    const account = Array.isArray(assigned.data) ? assigned.data[0] : undefined;
    if (!account?.id) {
      return NextResponse.json({ error: "No Instagram account is assigned to this Meta token." }, { status: 403 });
    }
    const profile = await graphGet(encodeURIComponent(String(account.id)), token, { fields: "id,username" });
    const until = Math.floor(Date.now() / 1000);
    const since = until - 30 * 24 * 60 * 60;
    const metricNames = ["follower_count", "reach", "views", "profile_views", "accounts_engaged", "total_interactions"];
    const metricResults = await Promise.all(metricNames.map((metric) => readMetric(String(profile.id), token, metric, since, until)));
    const series: Record<string, MetricPoint[]> = {};
    for (const metric of metricResults) if (metric) series[metric.name] = metric.values;

    const latest = (name: string) => {
      const values = series[name] || [];
      return values.length ? values[values.length - 1].value : null;
    };
    const mediaBody = await graphGet(`${encodeURIComponent(String(profile.id))}/media`, token, {
      fields: "id,caption,media_type,permalink,timestamp",
      limit: "12",
    });
    const recentMedia = Array.isArray(mediaBody.data) ? mediaBody.data : [];
    const mediaInsights = await Promise.all(recentMedia.slice(0, 8).map((media: any) => readMediaInsights(media, token)));
    const bestPosts = mediaInsights
      .filter((item: any) => item !== null)
      .sort((a: any, b: any) => b.interactions - a.interactions)
      .slice(0, 5);

    return NextResponse.json({
      connected: true,
      username: profile.username || "ventspilsarena",
      periodDays: 30,
      generatedAt: new Date().toISOString(),
      metrics: {
        followers: latest("follower_count"),
        reach: latest("reach"),
        views: latest("views"),
        profileViews: latest("profile_views"),
        engagedAccounts: latest("accounts_engaged"),
        interactions: latest("total_interactions"),
      },
      series: {
        reach: series.reach || [],
        views: series.views || [],
        interactions: series.total_interactions || [],
        followers: series.follower_count || [],
      },
      bestPosts,
      coverage: {
        accountMetrics: Object.keys(series),
        mediaPostsWithInsights: bestPosts.length,
      },
    });
  } catch (error) {
    return NextResponse.json({
      connected: false,
      error: error instanceof Error ? error.message : "Instagram analytics request failed.",
    }, { status: 502 });
  }
}

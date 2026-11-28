import { NextRequest, NextResponse } from "next/server";
import { requireSmmAdmin } from "../../../../lib/smm-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GRAPH_VERSION = "v24.0";
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;
type MetricPoint = { value: number; end_time?: string };
type MetricSeries = { name: string; values: MetricPoint[] };
type GraphObject = Record<string, any>;

async function graphGet(path: string, token: string, params: Record<string, string> = {}) {
  const url = new URL(`${GRAPH_BASE}/${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set("access_token", token);
  const response = await fetch(url, { cache: "no-store" });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.error) {
    const error = body.error || {};
    const failure = new Error(error.message || `Meta Graph API request failed (${response.status})`);
    (failure as any).metaCode = error.code;
    (failure as any).metaSubcode = error.error_subcode;
    throw failure;
  }
  return body;
}

async function readMetric(userId: string, token: string, metric: string, since: number, until: number): Promise<MetricSeries | null> {
  try {
    const body = await graphGet(`${encodeURIComponent(userId)}/insights`, token, {
      metric,
      period: metric === "follower_count" ? "day" : "day",
      since: String(since),
      until: String(until),
    });
    const row = Array.isArray(body.data) ? body.data[0] : null;
    if (!row) return null;
    return {
      name: metric,
      values: Array.isArray(row.values)
        ? row.values.map((entry: GraphObject) => ({ value: Number(entry.value) || 0, end_time: entry.end_time }))
        : [],
    };
  } catch {
    return null;
  }
}

async function readMediaInsights(media: GraphObject, token: string) {
  const metricNames = ["reach", "views", "likes", "comments", "saved", "shares", "total_interactions"];
  const values = await Promise.all(metricNames.map(async (metric) => {
    try {
      const body = await graphGet(`${encodeURIComponent(String(media.id))}/insights`, token, { metric });
      const row = Array.isArray(body.data) ? body.data[0] : null;
      const value = typeof row?.total_value?.value === "number"
        ? row.total_value.value
        : Array.isArray(row?.values) && typeof row.values[0]?.value === "number"
          ? row.values[0].value
          : typeof row?.value === "number" ? row.value : null;
      return [metric, value] as const;
    } catch {
      return [metric, null] as const;
    }
  }));
  const metrics = Object.fromEntries(values) as Record<string, number | null>;
  const interactions = metrics.total_interactions ?? (["likes", "comments", "saved", "shares"]
    .reduce((sum, key) => sum + (metrics[key] ?? 0), 0));
  const hasAnyInsight = Object.values(metrics).some((value) => value !== null);
  if (!hasAnyInsight) return null;
  return {
    id: String(media.id),
    caption: String(media.caption || ""),
    mediaType: String(media.media_type || "UNKNOWN"),
    permalink: media.permalink || null,
    timestamp: media.timestamp || null,
    reach: metrics.reach,
    views: metrics.views,
    likes: metrics.likes,
    comments: metrics.comments,
    saves: metrics.saved,
    shares: metrics.shares,
    interactions,
  };
}

export async function GET(request: NextRequest) {
  const admin = await requireSmmAdmin(request);
  if (!admin) return NextResponse.json({ connected: false, error: "Unauthorized" }, { status: 401 });
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return NextResponse.json({ connected: false, error: "INSTAGRAM_ACCESS_TOKEN is not configured in Vercel Production." }, { status: 503 });

  let diagnosticAccountId: string | null = null;
  try {
    // Resolve the professional Instagram account through the available Meta token flow.
    // System User tokens can expose assigned_instagram_accounts; user/page tokens may expose it through /me/accounts.
    let accountId: string | null = null;
    let accountResolution: "assigned_instagram_accounts" | "facebook_page" | "configured_account_id" = "assigned_instagram_accounts";

    try {
      const assigned = await graphGet("me/assigned_instagram_accounts", token);
      const account = Array.isArray(assigned.data) ? assigned.data[0] : undefined;
      if (account?.id) accountId = String(account.id);
    } catch {
      // Continue with the Facebook Page association fallback.
    }

    if (!accountId) {
      try {
        const pages = await graphGet("me/accounts", token, {
          fields: "id,name,instagram_business_account{id,username,account_type}",
          limit: "100",
        });
        const page = (Array.isArray(pages.data) ? pages.data : []).find(
          (item: GraphObject) => item?.instagram_business_account?.id,
        );
        if (page?.instagram_business_account?.id) {
          accountId = String(page.instagram_business_account.id);
          accountResolution = "facebook_page";
        }
      } catch {
        // Continue with the known project account ID; the token must still have access to read it.
      }
    }

    // Existing VENTSPILS ARENA Instagram professional account ID.
    if (!accountId) {
      accountId = process.env.INSTAGRAM_ACCOUNT_ID || "1784146067867066";
      accountResolution = "configured_account_id";
    }

    diagnosticAccountId = accountId;
    const profile = await graphGet(encodeURIComponent(accountId), token, {
      fields: "id,username,account_type,media_count,followers_count",
    });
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
    const mediaInsights = await Promise.all(recentMedia.slice(0, 8).map((media: GraphObject) => readMediaInsights(media, token)));
    const bestPosts = mediaInsights
      .filter((item: any) => item !== null)
      .sort((a: any, b: any) => b.interactions - a.interactions)
      .slice(0, 5);

    // Meta's token debugger may reject self-introspection for some System User token types.
    // In that case, report "not_verifiable" rather than claiming the permission is absent.
    const debug = await graphGet("debug_token", token, { input_token: token }).catch(() => null);
    const scopes: string[] = Array.isArray(debug?.data?.scopes) ? debug.data.scopes : [];
    const insightsPermission = debug?.data
      ? (scopes.includes("instagram_manage_insights") ? "granted" : "not_in_token")
      : "not_verifiable";

    return NextResponse.json({
      connected: true,
      username: profile.username || "ventspilsarena",
      profile: {
        id: String(profile.id),
        accountType: profile.account_type || null,
        mediaCount: typeof profile.media_count === "number" ? profile.media_count : null,
        followersCount: typeof profile.followers_count === "number" ? profile.followers_count : null,
      },
      accountType: profile.account_type || null,
      permissionCheck: {
        introspectionAvailable: Boolean(debug?.data),
        instagramManageInsights: insightsPermission,
        scopes,
      },
      diagnostic: {
        accountAssigned: accountResolution !== "configured_account_id",
        accountResolution,
        professionalAccountType: profile.account_type || null,
        insightsPermission,
      },
      periodDays: 30,
      generatedAt: new Date().toISOString(),
      metrics: {
        followers: latest("follower_count") ?? (typeof profile.followers_count === "number" ? profile.followers_count : null),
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
    const message = error instanceof Error ? error.message : "Instagram analytics request failed.";
    const metaCode = (error as any)?.metaCode ?? null;
    const metaSubcode = (error as any)?.metaSubcode ?? null;

    // Safely inspect the token's identity and visible permissions without ever returning the token.
    const [identity, permissions, assigned, pages] = await Promise.all([
      graphGet("me", token, { fields: "id,name" }).catch((e: any) => ({ diagnosticError: e?.message || "unavailable" })),
      graphGet("me/permissions", token).catch((e: any) => ({ diagnosticError: e?.message || "unavailable" })),
      graphGet("me/assigned_instagram_accounts", token, { fields: "id,username" }).catch((e: any) => ({ diagnosticError: e?.message || "unavailable" })),
      graphGet("me/accounts", token, { fields: "id,name,instagram_business_account{id,username,account_type}", limit: "100" }).catch((e: any) => ({ diagnosticError: e?.message || "unavailable" })),
    ]);
    const permissionRows = Array.isArray(permissions?.data) ? permissions.data : [];
    const grantedPermissions = permissionRows
      .filter((item: GraphObject) => item?.status === "granted")
      .map((item: GraphObject) => String(item.permission));
    const assignedAccounts = Array.isArray(assigned?.data)
      ? assigned.data.map((item: GraphObject) => ({ id: item.id, username: item.username || null }))
      : [];
    const pageAccounts = Array.isArray(pages?.data)
      ? pages.data.filter((item: GraphObject) => item?.instagram_business_account?.id).map((item: GraphObject) => ({
          pageId: item.id,
          pageName: item.name || null,
          instagramAccountId: item.instagram_business_account.id,
          username: item.instagram_business_account.username || null,
          accountType: item.instagram_business_account.account_type || null,
        }))
      : [];

    return NextResponse.json({
      connected: false,
      error: message,
      diagnostic: {
        attemptedInstagramAccountId: diagnosticAccountId,
        metaCode,
        metaSubcode,
        tokenIdentity: identity?.id ? { id: identity.id, name: identity.name || null } : null,
        tokenIdentityError: identity?.diagnosticError || null,
        grantedPermissions,
        permissionsError: permissions?.diagnosticError || null,
        assignedInstagramAccounts: assignedAccounts,
        assignedInstagramAccountsError: assigned?.diagnosticError || null,
        facebookPagesWithInstagram: pageAccounts,
        facebookPagesError: pages?.diagnosticError || null,
        likelyPermissionOrAssetIssue: /permission|permissions|access|OAuth|unsupported get request|does not exist/i.test(message),
      },
    }, { status: 502 });
  }
}

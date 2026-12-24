interface Env {
  LOGFLARE_API_KEY?: string;
  LOGFLARE_SOURCE_ID?: string;
  // Shared with the demo stats reader: events live on `demo:day:<date>`.
  DEMO_KV?: KVNamespace;
  DOWNLOAD_KV?: KVNamespace;
}

const DAY_TTL_SECONDS = 60 * 60 * 24 * 400;

const ALLOWED_EVENTS = new Set([
  "download_click",
  "deploy_render_click",
  "deploy_selfhosted_click",
]);

type DayStats = {
  events: Record<string, number>;
  requests: {
    total: number;
    ok: number;
    client_error: number;
    server_error: number;
    ms_total: number;
    ms_count: number;
  };
  updatedAt: string;
};

function emptyDay(): DayStats {
  return {
    events: {},
    requests: {
      total: 0,
      ok: 0,
      client_error: 0,
      server_error: 0,
      ms_total: 0,
      ms_count: 0,
    },
    updatedAt: new Date().toISOString(),
  };
}

async function recordClickEvent(env: Env, eventName: string): Promise<void> {
  const kv = env.DEMO_KV || env.DOWNLOAD_KV;
  if (!kv) return;

  const now = new Date();
  const key = `demo:day:${now.toISOString().slice(0, 10)}`;
  try {
    const raw = await kv.get(key);
    let day: DayStats;
    try {
      day = raw ? JSON.parse(raw) : emptyDay();
    } catch {
      day = emptyDay();
    }
    if (!day.events || typeof day.events !== 'object') {
      day.events = {};
    }
    if (!day.requests || typeof day.requests !== 'object') {
      day.requests = emptyDay().requests;
    }
    day.events[eventName] = (Number(day.events[eventName]) || 0) + 1;
    day.updatedAt = now.toISOString();
    await kv.put(key, JSON.stringify(day), {
      expirationTtl: DAY_TTL_SECONDS,
    });
  } catch {
    // Analytics must never block or fail the beacon response.
  }
}

function getClientIp(request: Request): string {
  const cf = request.cf;
  if (cf && typeof cf === "object" && "requestClientIp" in cf) {
    return cf.requestClientIp as string;
  }
  const xForwardedFor = request.headers.get("x-forwarded-for");
  if (xForwardedFor) {
    return xForwardedFor.split(",")[0].trim();
  }
  const xRealIp = request.headers.get("x-real-ip");
  if (xRealIp) {
    return xRealIp;
  }
  return "unknown";
}

async function logToLogflare(
  env: Env,
  data: {
    eventName: string;
    platform: string;
    component: string;
    screenWidth: number;
    screenHeight: number;
    ip: string;
    referer: string | null;
    userAgent: string | null;
  }
): Promise<void> {
  const apiKey = env.LOGFLARE_API_KEY;
  const sourceId = env.LOGFLARE_SOURCE_ID;

  if (!apiKey || !sourceId) {
    return;
  }

  const logEntry = {
    message: data.eventName,
    metadata: {
      event: data.eventName,
      platform: data.platform,
      component: data.component,
      screenWidth: data.screenWidth,
      screenHeight: data.screenHeight,
      ip: data.ip,
      referer: data.referer,
      userAgent: data.userAgent,
      timestamp: new Date().toISOString(),
    },
  };

  try {
    await fetch(`https://api.logflare.app/logs/json?source=${sourceId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "X-API-KEY": apiKey,
      },
      body: JSON.stringify([logEntry]),
    });
  } catch {
    // Silently fail logging
  }
}

export async function onRequestPost({ request, env, waitUntil }: {
  request: Request;
  env: Env;
  waitUntil: (promise: Promise<void>) => void;
}) {
  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const platform = typeof body.platform === "string" ? body.platform : "";
  const component = typeof body.component === "string" ? body.component : "";
  const sw = typeof body.sw === "number" ? body.sw : 0;
  const sh = typeof body.sh === "number" ? body.sh : 0;
  const eventName =
    typeof body.event === "string" && ALLOWED_EVENTS.has(body.event)
      ? body.event
      : "download_click";

  if (!platform || !component) {
    return new Response("Missing required fields", { status: 400 });
  }

  const ip = getClientIp(request);
  const referer = request.headers.get("Referer");
  const userAgent = request.headers.get("User-Agent");

  waitUntil(
    Promise.all([
      logToLogflare(env, {
        eventName,
        platform,
        component,
        screenWidth: sw,
        screenHeight: sh,
        ip,
        referer,
        userAgent,
      }),
      recordClickEvent(env, eventName),
    ]).then(() => undefined)
  );

  return new Response(null, {
    status: 204,
    headers: { "Access-Control-Allow-Origin": "*" },
  });
}

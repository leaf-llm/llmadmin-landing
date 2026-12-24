type Platform = "windows" | "macos" | "linux";
type Component = "hero" | "cta";
type DeployKind = "render" | "selfhosted";
type ClickEventName =
  | "download_click"
  | "deploy_render_click"
  | "deploy_selfhosted_click";

interface ClickBeaconPayload {
  event: ClickEventName;
  platform: string;
  component: Component;
  sw: number;
  sh: number;
}

function sendClickBeacon(payload: ClickBeaconPayload): void {
  if (typeof navigator === "undefined" || typeof navigator.sendBeacon !== "function") {
    return;
  }

  try {
    const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
    navigator.sendBeacon("/api/beacon", blob);
  } catch {
    // Silently fail — analytics must never block the user action
  }
}

export function sendDownloadBeacon(platform: Platform, component: Component): void {
  sendClickBeacon({
    event: "download_click",
    platform,
    component,
    sw: typeof screen === "undefined" ? 0 : screen.width,
    sh: typeof screen === "undefined" ? 0 : screen.height,
  });
}

export function sendDeployBeacon(kind: DeployKind, component: Component): void {
  sendClickBeacon({
    event: kind === "render" ? "deploy_render_click" : "deploy_selfhosted_click",
    platform: kind,
    component,
    sw: typeof screen === "undefined" ? 0 : screen.width,
    sh: typeof screen === "undefined" ? 0 : screen.height,
  });
}

export async function handleDownloadClick(
  e: React.MouseEvent<HTMLAnchorElement>,
  platform: Platform,
  component: Component,
  ensureToken: () => Promise<string>,
): Promise<void> {
  const isNormalClick = e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey;

  // Beacon fires for every click variant (normal, ctrl/cmd/shift, middle-click).
  sendDownloadBeacon(platform, component);

  // Windows downloads now go through the Microsoft Store (signed MSIX), so
  // let the browser open the store link instead of rewriting to /api/download.
  if (platform === "windows") {
    return;
  }

  if (!isNormalClick) {
    // Let the browser handle it (new tab, etc.) using the token already in href.
    return;
  }

  // Must run synchronously before any await, otherwise the browser navigates first.
  e.preventDefault();

  try {
    const token = await ensureToken();
    window.location.href = `/api/download?platform=${platform}&token=${token}`;
  } catch {
    // Fallback: try the (possibly stale) token already in the href.
    window.location.href = e.currentTarget.href;
  }
}

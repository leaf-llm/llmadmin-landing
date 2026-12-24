import { SiDocker, SiRender } from "react-icons/si";
import { RENDER_DEPLOY_URL, SELF_HOSTED_URL } from "@/utils/downloadLinks";
import { sendDeployBeacon } from "@/utils/analytics";

export default function DeployButtons({
  component,
  align = "start",
  className = "",
}: {
  component: "hero" | "cta";
  align?: "start" | "center";
  className?: string;
}) {
  const linkClass =
    "inline-flex items-center gap-1.5 font-medium text-[#154212] hover:text-[#2d5a27] hover:underline underline-offset-4 transition-colors";
  return (
    <div
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm ${
        align === "center" ? "justify-center" : ""
      } ${className}`}
    >
      <span className="text-[#5c5f5e]">不想下载？尝试部署云端版：</span>
      <a
        href={RENDER_DEPLOY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
        title="Deploy to Render"
        onClick={() => sendDeployBeacon("render", component)}
      >
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#46E3B7] text-[#0b0b0b]">
          <SiRender size={12} />
        </span>
        一键部署
      </a>
      <span className="text-[#72796e]/30" aria-hidden="true">
        ·
      </span>
      <a
        href={SELF_HOSTED_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
        onClick={() => sendDeployBeacon("selfhosted", component)}
      >
        <SiDocker size={15} />
        Self-hosted
      </a>
    </div>
  );
}

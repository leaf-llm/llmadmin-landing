import { SiDocker, SiRender } from "react-icons/si";
import { RENDER_DEPLOY_URL, SELF_HOSTED_URL } from "@/utils/downloadLinks";

export default function DeployButtons({
  align = "start",
  className = "",
}: {
  align?: "start" | "center";
  className?: string;
}) {
  const linkClass =
    "inline-flex items-center justify-center gap-2 border border-[#2d5a27]/20 bg-white text-[#154212] px-4 py-2.5 rounded-xl text-sm font-medium hover:border-[#2d5a27]/40 hover:bg-[#f0f7ee] hover:-translate-y-0.5 transition-all duration-300 soft-shadow";
  return (
    <div
      className={`flex flex-col gap-2 ${
        align === "center" ? "items-center" : "items-start"
      } ${className}`}
    >
      <span className="text-xs text-[#5c5f5e]">不想下载？尝试部署云端版</span>
      <div
        className={`flex flex-wrap items-center gap-3 ${
          align === "center" ? "justify-center" : ""
        }`}
      >
        <a
          href={RENDER_DEPLOY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          <SiRender size={16} />
          一键部署
        </a>
        <a
          href={SELF_HOSTED_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          <SiDocker size={16} />
          Self-hosted
        </a>
      </div>
    </div>
  );
}

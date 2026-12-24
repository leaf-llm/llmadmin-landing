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
      >
        <SiRender size={15} />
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
      >
        <SiDocker size={15} />
        Self-hosted
      </a>
    </div>
  );
}

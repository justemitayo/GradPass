import { toast } from "sonner";

import type { AccessMode, Tool } from "@/lib/gradpass-data";

export function openToolExternally(
  tool: Pick<Tool, "name" | "launchUrl" | "launchLabel" | "desktopScheme">,
  mode?: AccessMode,
) {
  if (typeof window === "undefined") return;

  if (mode === "desktop" && tool.desktopScheme) {
    const anchor = document.createElement("a");
    anchor.href = tool.desktopScheme;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    toast.info(`Opening ${tool.name} on your system…`, {
      description: `Not installed? Open ${tool.launchLabel} instead.`,
      action: {
        label: "Open web",
        onClick: () => {
          window.open(tool.launchUrl, "_blank", "noopener,noreferrer");
        },
      },
    });
    return;
  }

  window.open(tool.launchUrl, "_blank", "noopener,noreferrer");
  toast.success(`Redirecting to ${tool.name}`, {
    description: `Opening ${tool.launchLabel} in a new tab.`,
  });
}

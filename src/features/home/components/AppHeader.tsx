import { memo } from "react";

import type { VoiceTheme } from "@/app/types";

interface AppHeaderProps {
  theme: VoiceTheme;
  onToggleTheme: () => void;
}

function AppHeaderComponent({ theme, onToggleTheme }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-status" aria-hidden="true">
        <span>9:41</span>
        <span className="status-icons">5G&nbsp;&nbsp;▰▰▰&nbsp;&nbsp;◉</span>
      </div>
      <div className="app-heading">
        <div>
          <span className="eyebrow">南郊农场</span>
          <h1>巡检调度</h1>
        </div>
        <div className="header-actions">
          <button
            id="theme-toggle"
            className="header-action"
            type="button"
            aria-label={theme === "light" ? "切换为黑色主题" : "切换为白色主题"}
            onClick={onToggleTheme}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          </button>
          <button className="header-action" type="button" aria-label="通知中心">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 8h18c0-1-3-1-3-8M10 21h4" />
            </svg>
            <i aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

export const AppHeader = memo(AppHeaderComponent);

import { memo } from "react";

export const BottomNavigation = memo(function BottomNavigation() {
  return (
    <nav className="bottom-nav" aria-label="主导航">
      <button className="nav-item is-active" type="button">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m3 10 9-7 9 7v10H3zM9 20v-6h6v6" />
        </svg>
        <span>首页</span>
      </button>
      <button className="nav-item" type="button">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" />
        </svg>
        <span>任务</span>
      </button>
      <span className="voice-nav-slot" aria-hidden="true">
        <b>任务语音</b>
      </span>
      <button className="nav-item" type="button">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 19c0-4 3-7 8-7s8 3 8 7M12 9a4 4 0 1 0 0-8 4 4 0 0 0 0 8" />
        </svg>
        <span>农场</span>
      </button>
      <button className="nav-item" type="button">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-5 3-8 8-8s8 3 8 8" />
        </svg>
        <span>我的</span>
      </button>
    </nav>
  );
});

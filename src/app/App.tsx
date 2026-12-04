import type { ThemeStore } from "@/theme/theme-store";
import type { StudioComposition } from "@/plugins/composition";
import { AppShell } from "@/app/AppShell";

interface AppProps {
  themeStore: ThemeStore;
  composition: StudioComposition;
}

export function App({ themeStore, composition }: AppProps) {
  return <AppShell themeStore={themeStore} composition={composition} />;
}

import { type ReactNode, useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { type NavItem, Shell, PageHeader } from "@freeappstore/sdk/ui";
import { Game } from "./screens/Game";
import { Leaderboard } from "./screens/Leaderboard";
import { HowToPlay } from "./screens/HowToPlay";

export const fas = initApp({ appId: "taco-terror" });

const ABOUT = `Taco Terror is a fast-paced taco shop arcade game. Serve the normal customers as fast as you can — but watch out for the creepy ones! Serve a creepy customer and it's game over. How long can you keep your cool?`;

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="w-5 h-5">
      <path d={d} />
    </svg>
  );
}

const NAV: NavItem[] = [
  { label: "Play", href: "/", title: "Taco Terror", icon: <Icon d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" /> },
  { label: "Scores", href: "/scores", title: "High Scores — Taco Terror", icon: <Icon d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  { label: "How to Play", href: "/how-to-play", title: "How to Play — Taco Terror", icon: <Icon d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-2a8 8 0 100-16 8 8 0 000 16zm-1-5h2v2h-2v-2zm0-8h2v6h-2V7z" /> },
];

const SCREENS: Record<string, () => ReactNode> = {
  "/": Game,
  "/scores": Leaderboard,
  "/how-to-play": HowToPlay,
};

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const Screen = SCREENS[path] ?? SCREENS["/"];

  return (
    <Shell
      fas={fas}
      nav={NAV}
      about={ABOUT}
      path={path}
      onNavigate={(href) => {
        window.history.pushState({}, "", href);
        setPath(href);
      }}
    >
      <Screen />
    </Shell>
  );
}

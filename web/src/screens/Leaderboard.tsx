import { PageHeader } from "@freeappstore/sdk/ui";
import { useHighScores } from "../hooks/useHighScores";

export function Leaderboard() {
  const { scores } = useHighScores();

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="High Scores" />
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3">
        {scores.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center py-16">
            <span className="text-6xl">🌮</span>
            <h2 className="text-xl font-bold" style={{ color: "var(--ink)", fontFamily: "Fraunces, serif" }}>
              No scores yet!
            </h2>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Play your first game to see your scores here.
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs text-center pb-1" style={{ color: "var(--muted)" }}>
              Your top 10 runs — stored on this device
            </p>
            {scores.map((entry, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl p-3"
                style={{
                  background: i === 0
                    ? "linear-gradient(135deg, #fef3c7, #fde68a)"
                    : "var(--panel)",
                  border: `1px solid ${i === 0 ? "#fbbf24" : "var(--line)"}`,
                  boxShadow: i === 0 ? "0 2px 12px rgba(251,191,36,0.2)" : "none",
                }}
              >
                <span className="text-2xl w-8 text-center">
                  {medals[i] ?? `#${i + 1}`}
                </span>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <span
                      className="text-xl font-bold"
                      style={{ color: i === 0 ? "#92400e" : "var(--ink)", fontFamily: "Fraunces, serif" }}
                    >
                      {entry.score.toLocaleString()}
                    </span>
                    <span className="text-xs" style={{ color: i === 0 ? "#b45309" : "var(--muted)" }}>
                      pts
                    </span>
                  </div>
                  <div className="flex gap-2 text-xs mt-0.5" style={{ color: i === 0 ? "#b45309" : "var(--muted)" }}>
                    <span>Level {entry.level}</span>
                    <span>•</span>
                    <span>{entry.date}</span>
                  </div>
                </div>
                {i === 0 && <span className="text-sm font-bold text-yellow-700">Best!</span>}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

import { PageHeader } from "@freeappstore/sdk/ui";
import { TACO_EMOJI, TACO_LABEL, TACO_ORDERS } from "../types";

export function HowToPlay() {
  return (
    <div className="flex flex-col h-full">
      <PageHeader title="How to Play" />
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">

        {/* Intro */}
        <div
          className="rounded-xl p-4 text-center"
          style={{ background: "var(--panel)", border: "1px solid var(--line)" }}
        >
          <span className="text-4xl">🌮</span>
          <h2 className="text-lg font-bold mt-2" style={{ color: "var(--ink)", fontFamily: "Fraunces, serif" }}>
            Welcome to Taco Terror!
          </h2>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
            You run a taco shop. Customers walk up — serve the normal ones, but watch out for the creepy ones!
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {[
            {
              emoji: "👀",
              title: "Watch the lanes",
              desc: "Customers walk from left to right across three lanes. They stop at the counter window on the right.",
            },
            {
              emoji: "🌮",
              title: "Pick a taco",
              desc: "Tap a taco type at the bottom to select it. Each normal customer shows their order in a speech bubble.",
            },
            {
              emoji: "👆",
              title: "Tap to serve",
              desc: "Tap an arrived customer to serve them. Make sure you've selected the right taco first!",
            },
            {
              emoji: "😱",
              title: "Avoid creepy customers!",
              desc: "Creepy customers show ??? instead of an order. NEVER tap them — serving one ends the game instantly!",
            },
            {
              emoji: "⏳",
              title: "Don't keep them waiting",
              desc: "Normal customers have a patience bar. If it runs out, they leave and you lose a heart.",
            },
            {
              emoji: "🔥",
              title: "Build combos",
              desc: "Serve customers back-to-back without mistakes for combo bonuses. 3x, 5x, 10x — the sky's the limit!",
            },
          ].map((step, i) => (
            <div
              key={i}
              className="flex gap-3 rounded-xl p-3"
              style={{ background: "var(--panel)", border: "1px solid var(--line)" }}
            >
              <span className="text-2xl flex-shrink-0">{step.emoji}</span>
              <div>
                <h3 className="font-bold text-sm" style={{ color: "var(--ink)" }}>{step.title}</h3>
                <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Taco guide */}
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--panel)", border: "1px solid var(--line)" }}
        >
          <h3 className="font-bold text-sm mb-3" style={{ color: "var(--ink)", fontFamily: "Fraunces, serif" }}>
            🍽️ The Menu
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {TACO_ORDERS.map(taco => (
              <div
                key={taco}
                className="flex items-center gap-2 rounded-lg p-2"
                style={{ background: "var(--paper)", border: "1px solid var(--line)" }}
              >
                <span className="text-2xl">{TACO_EMOJI[taco]}</span>
                <span className="text-xs font-medium" style={{ color: "var(--ink)" }}>{TACO_LABEL[taco]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Creepy warning */}
        <div
          className="rounded-xl p-4"
          style={{
            background: "linear-gradient(135deg, #1f0000, #3b0000)",
            border: "1px solid #ef4444",
          }}
        >
          <h3 className="font-bold text-sm mb-2 text-red-400">⚠️ Creepy Customer Warning Signs</h3>
          <ul className="space-y-1">
            {[
              "Their name shows as ??? or something ominous",
              "Speech bubble shows 😶 ??? instead of a food order",
              "They glow red and pulse",
              "Something just feels... off",
            ].map((warn, i) => (
              <li key={i} className="text-xs text-red-300 flex gap-2">
                <span className="text-red-500">•</span>
                {warn}
              </li>
            ))}
          </ul>
        </div>

        {/* Scoring */}
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--panel)", border: "1px solid var(--line)" }}
        >
          <h3 className="font-bold text-sm mb-2" style={{ color: "var(--ink)", fontFamily: "Fraunces, serif" }}>
            🏆 Scoring
          </h3>
          <div className="space-y-1 text-xs" style={{ color: "var(--muted)" }}>
            <div className="flex justify-between">
              <span>Correct order</span>
              <span className="font-bold text-green-500">+100 pts</span>
            </div>
            <div className="flex justify-between">
              <span>Patience bonus (fast service)</span>
              <span className="font-bold text-blue-500">+up to 50 pts</span>
            </div>
            <div className="flex justify-between">
              <span>Combo bonus (per streak)</span>
              <span className="font-bold text-purple-500">+10 pts/combo</span>
            </div>
            <div className="flex justify-between">
              <span>Wrong order</span>
              <span className="font-bold text-red-500">-1 ❤️, combo reset</span>
            </div>
            <div className="flex justify-between">
              <span>Customer walks out</span>
              <span className="font-bold text-orange-500">-1 ❤️, combo reset</span>
            </div>
            <div className="flex justify-between">
              <span>Serve creepy customer</span>
              <span className="font-bold text-red-600">GAME OVER 💀</span>
            </div>
          </div>
        </div>

        <div className="pb-4" />
      </div>
    </div>
  );
}

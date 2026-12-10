import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader, useToast } from "@freeappstore/sdk/ui";
import type { Customer, GameState, TacoOrder } from "../types";
import { TACO_EMOJI, TACO_LABEL, TACO_ORDERS } from "../types";
import { generateCustomer, getScoreForServe, getLevelFromScore, getSpawnInterval } from "../gameLogic";
import { useHighScores } from "../hooks/useHighScores";

const LANE_COUNT = 3;
const LIVES_START = 3;
const PATIENCE_TICK = 100; // ms between patience ticks

type FloatingText = { id: string; text: string; x: number; y: number; color: string; };

export function Game() {
  const toast = useToast();
  const { addScore } = useHighScores();

  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    lives: LIVES_START,
    level: 1,
    combo: 0,
    customers: [],
    gamePhase: "idle",
    timeElapsed: 0,
    selectedTaco: null,
  });

  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [shakeScreen, setShakeScreen] = useState(false);
  const [flashCreepy, setFlashCreepy] = useState(false);

  const spawnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const patienceTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const moveTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const addFloatingText = useCallback((text: string, x: number, y: number, color: string) => {
    const id = `ft-${Date.now()}-${Math.random()}`;
    setFloatingTexts(prev => [...prev, { id, text, x, y, color }]);
    setTimeout(() => setFloatingTexts(prev => prev.filter(f => f.id !== id)), 1200);
  }, []);

  const endGame = useCallback(() => {
    if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
    if (patienceTimerRef.current) clearInterval(patienceTimerRef.current);
    if (moveTimerRef.current) clearInterval(moveTimerRef.current);
    if (timeTimerRef.current) clearInterval(timeTimerRef.current);

    setGameState(prev => {
      addScore(prev.score, prev.level);
      return { ...prev, gamePhase: "gameover" };
    });
  }, [addScore]);

  const scheduleSpawn = useCallback(() => {
    const gs = gameStateRef.current;
    if (gs.gamePhase !== "playing") return;
    const interval = getSpawnInterval(gs.level);
    spawnTimerRef.current = setTimeout(() => {
      if (gameStateRef.current.gamePhase !== "playing") return;
      const newCustomer = generateCustomer(gameStateRef.current.level, LANE_COUNT);
      setGameState(prev => {
        // Check if lane is too crowded
        const inLane = prev.customers.filter(c => c.lane === newCustomer.lane && !c.left && !c.served);
        if (inLane.length >= 2) {
          scheduleSpawn();
          return prev;
        }
        scheduleSpawn();
        return { ...prev, customers: [...prev.customers, newCustomer] };
      });
    }, interval);
  }, []);

  const startGame = useCallback(() => {
    if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
    if (patienceTimerRef.current) clearInterval(patienceTimerRef.current);
    if (moveTimerRef.current) clearInterval(moveTimerRef.current);
    if (timeTimerRef.current) clearInterval(timeTimerRef.current);

    setFloatingTexts([]);
    setShakeScreen(false);
    setFlashCreepy(false);

    setGameState({
      score: 0,
      lives: LIVES_START,
      level: 1,
      combo: 0,
      customers: [],
      gamePhase: "playing",
      timeElapsed: 0,
      selectedTaco: null,
    });
  }, []);

  // Movement loop
  useEffect(() => {
    if (gameState.gamePhase !== "playing") return;

    moveTimerRef.current = setInterval(() => {
      setGameState(prev => {
        if (prev.gamePhase !== "playing") return prev;
        const updated = prev.customers.map(c => {
          if (c.served || c.left) return c;
          if (c.arrived) return c;
          const newX = c.x + c.speed;
          if (newX >= 85) {
            return { ...c, x: 85, arrived: true };
          }
          return { ...c, x: newX };
        });
        return { ...prev, customers: updated };
      });
    }, 50);

    return () => {
      if (moveTimerRef.current) clearInterval(moveTimerRef.current);
    };
  }, [gameState.gamePhase]);

  // Patience/time loop
  useEffect(() => {
    if (gameState.gamePhase !== "playing") return;

    patienceTimerRef.current = setInterval(() => {
      setGameState(prev => {
        if (prev.gamePhase !== "playing") return prev;
        let newLives = prev.lives;
        let newCombo = prev.combo;

        const updated = prev.customers.map(c => {
          if (c.served || c.left || !c.arrived) return c;
          const newPatience = c.patience - PATIENCE_TICK;
          if (newPatience <= 0) {
            // Customer left without being served
            if (c.type === "normal") {
              newLives -= 1;
              newCombo = 0;
            }
            return { ...c, patience: 0, left: true };
          }
          return { ...c, patience: newPatience };
        });

        if (newLives <= 0) {
          return { ...prev, customers: updated, lives: 0, combo: newCombo, gamePhase: "gameover" };
        }

        return { ...prev, customers: updated, lives: newLives, combo: newCombo };
      });
    }, PATIENCE_TICK);

    return () => {
      if (patienceTimerRef.current) clearInterval(patienceTimerRef.current);
    };
  }, [gameState.gamePhase]);

  // Time elapsed
  useEffect(() => {
    if (gameState.gamePhase !== "playing") return;
    timeTimerRef.current = setInterval(() => {
      setGameState(prev => {
        if (prev.gamePhase !== "playing") return prev;
        return { ...prev, timeElapsed: prev.timeElapsed + 1 };
      });
    }, 1000);
    return () => { if (timeTimerRef.current) clearInterval(timeTimerRef.current); };
  }, [gameState.gamePhase]);

  // Spawn loop starts when game starts
  useEffect(() => {
    if (gameState.gamePhase === "playing") {
      scheduleSpawn();
    }
    return () => {
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
    };
  }, [gameState.gamePhase, scheduleSpawn]);

  // Watch for game over from patience loop
  useEffect(() => {
    if (gameState.gamePhase === "gameover" && gameState.lives <= 0) {
      endGame();
    }
  }, [gameState.gamePhase, gameState.lives, endGame]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
      if (patienceTimerRef.current) clearInterval(patienceTimerRef.current);
      if (moveTimerRef.current) clearInterval(moveTimerRef.current);
      if (timeTimerRef.current) clearInterval(timeTimerRef.current);
    };
  }, []);

  const selectTaco = useCallback((taco: TacoOrder) => {
    setGameState(prev => ({
      ...prev,
      selectedTaco: prev.selectedTaco === taco ? null : taco,
    }));
  }, []);

  const serveCustomer = useCallback((customer: Customer, laneEl: HTMLElement | null) => {
    if (!laneEl) return;
    const gs = gameStateRef.current;
    if (gs.gamePhase !== "playing") return;
    if (!customer.arrived || customer.served || customer.left) return;

    const rect = laneEl.getBoundingClientRect();
    const parentRect = laneEl.parentElement?.getBoundingClientRect() ?? rect;
    const relX = ((rect.left + rect.width * 0.85) - parentRect.left) / parentRect.width * 100;
    const relY = ((rect.top - parentRect.top) / parentRect.height) * 100;

    if (customer.type === "creepy") {
      // Served a creepy customer — GAME OVER
      setShakeScreen(true);
      setFlashCreepy(true);
      setTimeout(() => setShakeScreen(false), 600);
      setTimeout(() => setFlashCreepy(false), 800);
      addFloatingText("😱 WRONG ONE!", relX, relY, "#ef4444");
      toast.show("You served a creepy customer! Game over!", { variant: "error" });
      setGameState(prev => ({
        ...prev,
        customers: prev.customers.map(c => c.id === customer.id ? { ...c, served: true } : c),
        gamePhase: "gameover",
        lives: 0,
      }));
      return;
    }

    // Normal customer — check taco order
    if (!gs.selectedTaco) {
      toast.show("Pick a taco first!", { variant: "error" });
      return;
    }

    if (gs.selectedTaco !== customer.order) {
      // Wrong order — lose a life
      setShakeScreen(true);
      setTimeout(() => setShakeScreen(false), 400);
      addFloatingText("❌ Wrong order!", relX, relY, "#f97316");
      setGameState(prev => {
        const newLives = prev.lives - 1;
        const newCombo = 0;
        const updated = prev.customers.map(c => c.id === customer.id ? { ...c, served: true } : c);
        if (newLives <= 0) {
          return { ...prev, customers: updated, lives: 0, combo: newCombo, gamePhase: "gameover" };
        }
        return { ...prev, customers: updated, lives: newLives, combo: newCombo };
      });
      return;
    }

    // Correct order!
    const newCombo = gs.combo + 1;
    const points = getScoreForServe(customer, newCombo);
    const newScore = gs.score + points;
    const newLevel = getLevelFromScore(newScore);

    if (newCombo >= 3) {
      addFloatingText(`🔥 ${newCombo}x COMBO! +${points}`, relX, relY, "#a855f7");
    } else {
      addFloatingText(`+${points}`, relX, relY, "#22c55e");
    }

    setGameState(prev => {
      const updated = prev.customers.map(c => c.id === customer.id ? { ...c, served: true } : c);
      const wasLevelUp = newLevel > prev.level;
      if (wasLevelUp) {
        toast.show(`🌶️ Level ${newLevel}! Things are heating up!`, { variant: "success" });
      }
      return {
        ...prev,
        customers: updated,
        score: newScore,
        combo: newCombo,
        level: newLevel,
        selectedTaco: null,
      };
    });
  }, [addFloatingText, toast]);

  // Clean up old served/left customers
  useEffect(() => {
    if (gameState.gamePhase !== "playing") return;
    const timer = setInterval(() => {
      setGameState(prev => ({
        ...prev,
        customers: prev.customers.filter(c => {
          if ((c.served || c.left) && Date.now() - c.spawnTime > 2000) return false;
          return true;
        }),
      }));
    }, 2000);
    return () => clearInterval(timer);
  }, [gameState.gamePhase]);

  const laneRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Taco Terror 🌮" />

      {/* Game container */}
      <div
        className={`relative flex-1 flex flex-col overflow-hidden transition-all ${shakeScreen ? "animate-shake" : ""}`}
        style={{
          background: flashCreepy
            ? "radial-gradient(ellipse at center, #7f1d1d 0%, #1a0000 100%)"
            : "linear-gradient(180deg, #1e1b4b 0%, #312e81 40%, #4c1d95 100%)",
        }}
      >
        {/* Night sky stars */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white opacity-70"
              style={{
                width: Math.random() * 2 + 1,
                height: Math.random() * 2 + 1,
                left: `${(i * 37 + 11) % 100}%`,
                top: `${(i * 53 + 7) % 40}%`,
              }}
            />
          ))}
        </div>

        {/* Taco Shop Sign */}
        <div className="relative z-10 flex justify-center pt-2">
          <div
            className="px-6 py-1 rounded-xl text-center shadow-lg border-2"
            style={{
              background: "linear-gradient(135deg, #92400e, #78350f)",
              borderColor: "#fbbf24",
            }}
          >
            <span className="text-yellow-300 font-bold text-sm tracking-widest uppercase" style={{ fontFamily: "Fraunces, serif" }}>
              🌮 Taco Terror 🌮
            </span>
          </div>
        </div>

        {/* HUD */}
        {gameState.gamePhase === "playing" && (
          <div className="relative z-10 flex items-center justify-between px-3 py-1 mt-1">
            <div className="flex gap-1">
              {Array.from({ length: LIVES_START }).map((_, i) => (
                <span key={i} className={`text-lg transition-all ${i < gameState.lives ? "opacity-100" : "opacity-20 grayscale"}`}>
                  ❤️
                </span>
              ))}
            </div>
            <div className="flex flex-col items-center">
              <span className="text-yellow-300 font-bold text-lg">{gameState.score.toLocaleString()}</span>
              <span className="text-purple-300 text-xs">Level {gameState.level}</span>
            </div>
            <div className="flex flex-col items-end">
              {gameState.combo >= 2 && (
                <span className="text-orange-300 font-bold text-sm animate-pulse">🔥 {gameState.combo}x</span>
              )}
              <span className="text-purple-300 text-xs">{formatTime(gameState.timeElapsed)}</span>
            </div>
          </div>
        )}

        {/* Street / Lanes */}
        <div className="relative z-10 flex-1 flex flex-col justify-end pb-2 px-2 gap-2">
          {/* Floating texts */}
          {floatingTexts.map(ft => (
            <div
              key={ft.id}
              className="absolute z-50 font-bold text-sm pointer-events-none animate-float-up"
              style={{
                left: `${ft.x}%`,
                top: `${ft.y}%`,
                color: ft.color,
                textShadow: "0 1px 4px rgba(0,0,0,0.8)",
                transform: "translateX(-50%)",
              }}
            >
              {ft.text}
            </div>
          ))}

          {/* Lanes */}
          {Array.from({ length: LANE_COUNT }).map((_, laneIdx) => {
            const laneCustomers = gameState.customers.filter(c => c.lane === laneIdx && !c.left);
            return (
              <div
                key={laneIdx}
                ref={el => { laneRefs.current[laneIdx] = el; }}
                className="relative rounded-xl overflow-hidden"
                style={{
                  height: "90px",
                  background: "linear-gradient(90deg, #1f2937 0%, #111827 100%)",
                  borderTop: "3px solid #374151",
                  borderBottom: "3px solid #374151",
                  boxShadow: "inset 0 2px 8px rgba(0,0,0,0.5)",
                }}
              >
                {/* Road markings */}
                <div className="absolute inset-y-0 left-0 right-0 flex items-center">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 h-0.5 mx-1 opacity-20"
                      style={{ background: "#fbbf24" }}
                    />
                  ))}
                </div>

                {/* Counter / window at right end */}
                <div
                  className="absolute right-0 top-0 bottom-0 w-16 flex items-center justify-center rounded-r-xl"
                  style={{
                    background: "linear-gradient(135deg, #92400e, #78350f)",
                    borderLeft: "3px solid #fbbf24",
                  }}
                >
                  <span className="text-2xl">🧑‍🍳</span>
                </div>

                {/* Customers in this lane */}
                {laneCustomers.map(customer => (
                  <CustomerSprite
                    key={customer.id}
                    customer={customer}
                    onServe={() => serveCustomer(customer, laneRefs.current[laneIdx])}
                    selectedTaco={gameState.selectedTaco}
                    gamePhase={gameState.gamePhase}
                  />
                ))}
              </div>
            );
          })}

          {/* Taco selection bar */}
          {gameState.gamePhase === "playing" && (
            <div
              className="rounded-xl p-2 flex gap-2 justify-center"
              style={{ background: "rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <span className="text-white text-xs self-center opacity-70 mr-1">Pick:</span>
              {TACO_ORDERS.map(taco => (
                <button
                  key={taco}
                  onClick={() => selectTaco(taco)}
                  className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-all active:scale-95"
                  style={{
                    background: gameState.selectedTaco === taco
                      ? "linear-gradient(135deg, #7c3aed, #5b21b6)"
                      : "rgba(255,255,255,0.1)",
                    border: gameState.selectedTaco === taco
                      ? "2px solid #a78bfa"
                      : "2px solid transparent",
                    transform: gameState.selectedTaco === taco ? "scale(1.1)" : "scale(1)",
                  }}
                  aria-label={`Select ${TACO_LABEL[taco]}`}
                  aria-pressed={gameState.selectedTaco === taco}
                >
                  <span className="text-xl">{TACO_EMOJI[taco]}</span>
                  <span className="text-white text-xs opacity-80">{TACO_LABEL[taco].split(" ")[0]}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Idle / Game Over overlay */}
        {(gameState.gamePhase === "idle" || gameState.gamePhase === "gameover") && (
          <div
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4"
            style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
          >
            {gameState.gamePhase === "gameover" ? (
              <>
                <div className="text-6xl animate-bounce">😱</div>
                <h2 className="text-3xl font-bold text-red-400" style={{ fontFamily: "Fraunces, serif" }}>
                  Game Over!
                </h2>
                <div className="text-center">
                  <p className="text-yellow-300 text-2xl font-bold">{gameState.score.toLocaleString()} pts</p>
                  <p className="text-purple-300 text-sm">Level {gameState.level} • {formatTime(gameState.timeElapsed)}</p>
                </div>
                {gameState.combo > 1 && (
                  <p className="text-orange-300 text-sm">Best combo: {gameState.combo}x 🔥</p>
                )}
              </>
            ) : (
              <>
                <div className="text-6xl">🌮</div>
                <h2 className="text-3xl font-bold text-yellow-300" style={{ fontFamily: "Fraunces, serif" }}>
                  Taco Terror
                </h2>
                <p className="text-purple-200 text-sm text-center px-6 max-w-xs">
                  Serve normal customers. <span className="text-red-400 font-bold">Avoid creepy ones!</span>
                </p>
              </>
            )}

            <button
              onClick={startGame}
              className="mt-2 px-8 py-3 rounded-xl font-bold text-white text-lg transition-all active:scale-95 hover:brightness-110"
              style={{
                background: "linear-gradient(135deg, #7c3aed, #5b21b6)",
                boxShadow: "0 4px 20px rgba(124,58,237,0.5)",
              }}
            >
              {gameState.gamePhase === "gameover" ? "🔄 Play Again" : "🎮 Start Game"}
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px) rotate(-1deg); }
          40% { transform: translateX(8px) rotate(1deg); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
        .animate-shake { animation: shake 0.5s ease-in-out; }

        @keyframes float-up {
          0% { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
          100% { opacity: 0; transform: translateX(-50%) translateY(-50px) scale(1.3); }
        }
        .animate-float-up { animation: float-up 1.2s ease-out forwards; }

        @keyframes walk {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        .animate-walk { animation: walk 0.4s ease-in-out infinite; }

        @keyframes creepy-pulse {
          0%, 100% { filter: drop-shadow(0 0 4px #ef4444); transform: scale(1); }
          50% { filter: drop-shadow(0 0 12px #ef4444); transform: scale(1.05); }
        }
        .animate-creepy { animation: creepy-pulse 1s ease-in-out infinite; }
      `}</style>
    </div>
  );
}

function CustomerSprite({
  customer,
  onServe,
  selectedTaco,
  gamePhase,
}: {
  customer: Customer;
  onServe: () => void;
  selectedTaco: TacoOrder | null;
  gamePhase: string;
}) {
  const isCreepy = customer.type === "creepy";
  const patiencePct = (customer.patience / customer.maxPatience) * 100;
  const patienceColor = patiencePct > 60 ? "#22c55e" : patiencePct > 30 ? "#f59e0b" : "#ef4444";
  const canClick = customer.arrived && !customer.served && gamePhase === "playing";

  return (
    <div
      className="absolute top-0 bottom-0 flex flex-col items-center justify-center"
      style={{
        left: `${customer.x}%`,
        transition: customer.arrived ? "none" : "left 0.05s linear",
        width: "60px",
        marginLeft: "-30px",
        zIndex: customer.arrived ? 10 : 5,
      }}
    >
      {/* Speech bubble with order */}
      {customer.arrived && !customer.served && (
        <div
          className="absolute -top-1 flex flex-col items-center"
          style={{ top: "-10px" }}
        >
          <div
            className="px-1.5 py-0.5 rounded-lg text-xs font-bold flex items-center gap-1"
            style={{
              background: isCreepy ? "rgba(127,0,0,0.9)" : "rgba(255,255,255,0.95)",
              color: isCreepy ? "#fca5a5" : "#1f2937",
              border: isCreepy ? "1px solid #ef4444" : "1px solid #e5e7eb",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              fontSize: "10px",
            }}
          >
            {isCreepy ? (
              <span>😶 ???</span>
            ) : (
              <>
                <span>{TACO_EMOJI[customer.order]}</span>
              </>
            )}
          </div>
          {/* Patience bar */}
          <div
            className="mt-0.5 rounded-full overflow-hidden"
            style={{ width: "36px", height: "3px", background: "rgba(0,0,0,0.3)" }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${patiencePct}%`, background: patienceColor }}
            />
          </div>
        </div>
      )}

      {/* Customer emoji */}
      <button
        onClick={canClick ? onServe : undefined}
        disabled={!canClick}
        className={`
          flex flex-col items-center gap-0 select-none
          ${!customer.served ? (isCreepy ? "animate-creepy" : "animate-walk") : ""}
          ${canClick ? "cursor-pointer hover:scale-110 active:scale-95" : "cursor-default"}
          transition-transform
        `}
        style={{
          background: "none",
          border: "none",
          padding: "2px",
        }}
        aria-label={
          canClick
            ? isCreepy
              ? `Creepy customer — do NOT serve!`
              : `Serve ${customer.name} their ${TACO_LABEL[customer.order]}`
            : undefined
        }
      >
        <span
          className="select-none"
          style={{
            fontSize: "32px",
            lineHeight: 1,
            filter: customer.served ? "grayscale(1) opacity(0.3)" : "none",
          }}
        >
          {customer.emoji}
        </span>
        <span
          className="text-center font-bold"
          style={{
            fontSize: "9px",
            color: isCreepy ? "#fca5a5" : "#d1fae5",
            textShadow: "0 1px 3px rgba(0,0,0,0.9)",
            maxWidth: "55px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {customer.name}
        </span>
      </button>

      {/* Served animation */}
      {customer.served && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ animation: "float-up 0.8s ease-out forwards" }}
        >
          <span className="text-2xl">
            {customer.type === "creepy" ? "💀" : "✅"}
          </span>
        </div>
      )}
    </div>
  );
}

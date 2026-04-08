"use client";
import React, { useState, useEffect, useRef } from "react";
import { Radio, Trophy, Heart, Play, Smartphone } from "lucide-react";

// --- Types ---
type GameState = "start" | "playing" | "won" | "lost";

interface Obstacle {
  id: number;
  left: number;
  top: number;
}

export default function RoboAvoidGame() {
  const [playerPos, setPlayerPos] = useState<number>(50);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [gameState, setGameState] = useState<GameState>("start");

  const gameLoopRef = useRef<number | undefined>(undefined);

  // --- Controls (Keyboard & Touch) ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== "playing") return;
      if (e.key === "ArrowLeft") setPlayerPos((p) => Math.max(10, p - 12));
      if (e.key === "ArrowRight") setPlayerPos((p) => Math.min(90, p + 12));
    };

    // Fungsi untuk kontrol di HP (Tap layar kiri/kanan)
    const handleTouch = (e: TouchEvent | MouseEvent) => {
      if (gameState !== "playing") return;
      const clientX =
        "touches" in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const screenWidth = window.innerWidth;

      if (clientX < screenWidth / 2) {
        setPlayerPos((p) => Math.max(10, p - 12)); // Tap Kiri
      } else {
        setPlayerPos((p) => Math.min(90, p + 12)); // Tap Kanan
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("touchstart", handleTouch);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("touchstart", handleTouch);
    };
  }, [gameState]);

  // --- Game Logic ---
  useEffect(() => {
    if (gameState !== "playing") return;

    const moveObstacles = () => {
      setObstacles((prev) => {
        const nextObs = prev
          .map((obs) => ({ ...obs, top: obs.top + 0.5 }))
          .filter((obs) => obs.top < 105);

        const passedCount = prev.length - nextObs.length;
        if (passedCount > 0) setScore((s) => s + 2);

        nextObs.forEach((obs) => {
          if (
            obs.top > 75 &&
            obs.top < 88 &&
            Math.abs(obs.left - playerPos) < 12
          ) {
            setLives((l) => {
              const newLives = l - 1;
              if (newLives <= 0) setGameState("lost");
              return newLives;
            });
            obs.top = 120;
          }
        });

        return nextObs;
      });

      if (Math.random() < 0.015) {
        setObstacles((prev) => [
          ...prev,
          { id: Date.now(), left: Math.random() * 70 + 15, top: -10 },
        ]);
      }

      gameLoopRef.current = requestAnimationFrame(moveObstacles);
    };

    gameLoopRef.current = requestAnimationFrame(moveObstacles);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameState, playerPos]);

  useEffect(() => {
    if (score >= 100) setGameState("won");
  }, [score]);

  const restartGame = () => {
    setScore(0);
    setLives(3);
    setObstacles([]);
    setPlayerPos(50);
    setGameState("playing");
  };

  return (
    <main className="relative w-full h-[100dvh] bg-zinc-900 overflow-hidden font-sans text-white select-none touch-none">
      {/* HUD */}
      <div className="absolute top-6 left-6 z-20 flex gap-4 items-center scale-90 sm:scale-100">
        <div className="bg-black/60 backdrop-blur-md p-3 rounded-2xl border border-amber-500/30">
          <p className="text-[10px] text-amber-500 font-bold uppercase">
            Progress
          </p>
          <p className="text-2xl font-black">
            {score}
            <span className="text-xs text-zinc-500">/100</span>
          </p>
        </div>
        <div className="flex gap-1">
          {[...Array(3)].map((_, i) => (
            <Heart
              key={i}
              size={24}
              className={`transition-all ${i < lives ? "text-red-500 fill-red-500" : "text-zinc-800"}`}
            />
          ))}
        </div>
      </div>

      {/* Game Stage */}
      {gameState === "playing" && (
        <>
          {/* Mobil Kayu (Player) */}
          <div
            className="absolute bottom-16 transition-all duration-200 ease-out"
            style={{ left: `${playerPos}%`, transform: "translateX(-50%)" }}
          >
            <div className="relative w-28 h-14 bg-[#E5D3B3] rounded-sm border-b-4 border-amber-900/20 shadow-xl">
              <div className="absolute -top-5 left-3/4 w-6 h-6 bg-zinc-800 rounded-sm">
                <div className="absolute -top-1 left-1 w-1 h-3 bg-blue-500 rounded-full" />
              </div>

              <div className="flex justify-around items-center h-full px-2 opacity-80">
                <div className="w-4 h-4 bg-red-600 rounded-t-full shadow-[0_0_8px_red]" />
                <div
                  className="w-4 h-4 bg-red-600 shadow-[0_0_8px_red]"
                  style={{
                    clipPath:
                      "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
                  }}
                />
                <div className="w-4 h-4 bg-red-600 rounded-full shadow-[0_0_8px_red]" />
              </div>

              <div className="absolute -bottom-3 left-1 w-7 h-7 bg-white rounded-full border-2 border-amber-600 flex items-center justify-center">
                <span className="text-[10px]">🌼</span>
              </div>
              <div className="absolute -bottom-3 right-1 w-7 h-7 bg-white rounded-full border-2 border-amber-600 flex items-center justify-center">
                <span className="text-[10px]">🌼</span>
              </div>
            </div>
          </div>

          {/* Rintangan Sensor */}
          {obstacles.map((obs) => (
            <div
              key={obs.id}
              className="absolute flex flex-col items-center translate-x-[-50%]"
              style={{ top: `${obs.top}%`, left: `${obs.left}%` }}
            >
              <Radio size={32} className="text-red-500 animate-pulse" />
              <div className="w-8 h-1 bg-red-600/20 blur-sm rounded-full mt-1 animate-ping" />
            </div>
          ))}

          {/* Label Petunjuk HP */}
          <div className="absolute bottom-4 w-full text-center text-[10px] text-zinc-600 animate-pulse">
            TAP KIRI / KANAN UNTUK BELOK
          </div>
        </>
      )}

      {/* Overlays */}
      <div className="absolute inset-0 flex items-center justify-center p-6 z-30 bg-black/20 backdrop-blur-[2px]">
        {gameState === "start" && (
          <div className="text-center p-8 bg-zinc-900/90 rounded-[2rem] border border-white/10 shadow-2xl">
            <h1 className="text-4xl font-black mb-2 text-amber-500 italic uppercase">
              ROBOCAR ESCAPE
            </h1>
            <p className="text-zinc-400 mb-8 text-sm italic">
              Tap Layar untuk Menghindar!
            </p>
            <button
              onClick={() => setGameState("playing")}
              className="bg-amber-600 px-10 py-4 rounded-full font-black text-lg flex items-center gap-2 mx-auto active:scale-90 transition-transform"
            >
              MULAI MAIN <Play size={18} fill="currentColor" />
            </button>
          </div>
        )}

        {gameState === "won" && (
          <div className="bg-zinc-900 border-4 border-amber-500 p-8 rounded-[2rem] text-center max-w-xs shadow-2xl animate-in zoom-in">
            <Trophy
              size={60}
              className="mx-auto text-amber-500 mb-4 animate-bounce"
            />
            <h2 className="text-2xl font-black mb-2 italic text-white uppercase">
              MISSION CLEAR!
            </h2>
            <p className="text-zinc-400 text-sm mb-6">
              Proud of you, Gizell! ❤️
            </p>
            <div className="bg-amber-500/20 p-4 rounded-xl mb-6 border border-amber-500/50">
              <p className="text-sm font-bold text-amber-200 uppercase tracking-widest">
                Reward
              </p>
              <p className="text-lg font-black text-white">1 Cup Es Krim! 🍦</p>
            </div>
            <button
              onClick={restartGame}
              className="text-zinc-500 text-xs underline"
            >
              Main Lagi
            </button>
          </div>
        )}

        {gameState === "lost" && (
          <div className="text-center">
            <h2 className="text-3xl font-black text-red-500 mb-6 italic uppercase">
              WADUH, NABRAK!
            </h2>
            <button
              onClick={restartGame}
              className="bg-white text-black px-10 py-3 rounded-full font-bold active:scale-90 transition-transform"
            >
              COBA LAGI
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

"use client";
import React, { useState, useEffect, useRef } from "react";
import { Radio, Trophy, Heart, Play } from "lucide-react";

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
  const containerRef = useRef<HTMLDivElement>(null);

  // --- Logika Geser (Touch Move) ---
  const handleTouchMove = (e: React.TouchEvent) => {
    if (gameState !== "playing" || !containerRef.current) return;

    const touch = e.touches[0];
    const rect = containerRef.current.getBoundingClientRect();
    // Hitung posisi horizontal dalam persentase (0-100)
    const newPos = ((touch.clientX - rect.left) / rect.width) * 100;

    // Batasi agar tidak keluar layar (padding 10%)
    setPlayerPos(Math.max(10, Math.min(90, newPos)));
  };

  // --- Kontrol Keyboard (Tetap ada buat di Laptop) ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== "playing") return;
      if (e.key === "ArrowLeft") setPlayerPos((p) => Math.max(10, p - 8));
      if (e.key === "ArrowRight") setPlayerPos((p) => Math.min(90, p + 8));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState]);

  // --- Game Logic ---
  useEffect(() => {
    if (gameState !== "playing") return;

    const moveObstacles = () => {
      setObstacles((prev) => {
        const nextObs = prev
          .map((obs) => ({ ...obs, top: obs.top + 0.6 })) // Kecepatan pelan (Easy)
          .filter((obs) => obs.top < 105);

        const passedCount = prev.length - nextObs.length;
        if (passedCount > 0) setScore((s) => s + 2); // Skor nambah dikit-dikit

        nextObs.forEach((obs) => {
          // Cek Tabrakan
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
    <main
      ref={containerRef}
      onTouchMove={handleTouchMove}
      className="relative w-full h-[100dvh] bg-zinc-950 overflow-hidden font-sans text-white select-none touch-none flex flex-col items-center justify-center"
      style={{ imageRendering: "auto" }} // Biar gak burem
    >
      {/* HUD (Dibuat lebih tajam) */}
      <div className="absolute top-10 left-6 z-20 flex gap-4 items-center scale-100 origin-left">
        <div className="bg-black/80 backdrop-blur-xl p-3 rounded-2xl border border-amber-500/40 shadow-2xl">
          <p className="text-[10px] text-amber-500 font-bold uppercase tracking-widest mb-1">
            Battery
          </p>
          <div className="flex items-end gap-1">
            <span className="text-3xl font-black leading-none">{score}</span>
            <span className="text-xs text-zinc-500 mb-1">/100</span>
          </div>
        </div>
        <div className="flex gap-1 bg-black/40 p-2 rounded-full border border-white/5">
          {[...Array(3)].map((_, i) => (
            <Heart
              key={i}
              size={22}
              className={`transition-all duration-300 ${i < lives ? "text-red-500 fill-red-500" : "text-zinc-800"}`}
            />
          ))}
        </div>
      </div>

      {/* Game Stage */}
      {gameState === "playing" && (
        <>
          {/* Mobil Kayu (Player) */}
          <div
            className="absolute bottom-24 transition-transform duration-75 ease-out"
            style={{ left: `${playerPos}%`, transform: "translateX(-50%)" }}
          >
            <div className="relative w-32 h-16 bg-[#D4C3A3] rounded-sm border-b-[6px] border-amber-950/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              {/* Sensor Atas */}
              <div className="absolute -top-5 right-2 w-7 h-7 bg-zinc-900 rounded-sm shadow-md border border-white/10">
                <div className="absolute -top-1 left-2.5 w-2 h-4 bg-blue-500 rounded-full animate-pulse shadow-[0_0_10px_#3b82f6]" />
              </div>

              {/* Jendela Geometris */}
              <div className="flex justify-around items-center h-full px-2">
                <div className="w-5 h-5 bg-red-600 rounded-t-full shadow-[0_0_15px_red] border border-red-400/50" />
                <div
                  className="w-6 h-6 bg-red-600 shadow-[0_0_15px_red] border border-red-400/50"
                  style={{
                    clipPath:
                      "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
                  }}
                />
                <div className="w-5 h-5 bg-red-600 rounded-full shadow-[0_0_15px_red] border border-red-400/50" />
              </div>

              {/* Roda Bunga (High Detail) */}
              <div className="absolute -bottom-4 left-2 w-9 h-9 bg-white rounded-full border-[3px] border-amber-700 flex items-center justify-center shadow-lg transform rotate-12">
                🌼
              </div>
              <div className="absolute -bottom-4 right-2 w-9 h-9 bg-white rounded-full border-[3px] border-amber-700 flex items-center justify-center shadow-lg transform -rotate-12">
                🌼
              </div>
            </div>
          </div>

          {/* Sensors (Obstacles) */}
          {obstacles.map((obs) => (
            <div
              key={obs.id}
              className="absolute flex flex-col items-center translate-x-[-50%]"
              style={{ top: `${obs.top}%`, left: `${obs.left}%` }}
            >
              <div className="relative">
                <Radio
                  size={44}
                  className="text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]"
                />
                <div className="absolute inset-0 bg-red-600 rounded-full blur-2xl opacity-20 animate-ping" />
              </div>
              <span className="text-[8px] font-black text-red-500/40 mt-1 bg-red-500/5 px-2 rounded tracking-widest">
                S-404
              </span>
            </div>
          ))}

          <div className="absolute bottom-8 w-full text-center text-[10px] text-zinc-600 font-black tracking-[0.3em] uppercase opacity-50">
            Geser Jari untuk Menghindar
          </div>
        </>
      )}

      {/* Overlays */}
      <div className="absolute inset-0 flex items-center justify-center p-6 z-30">
        {gameState === "start" && (
          <div className="text-center p-12 bg-zinc-900/90 backdrop-blur-2xl rounded-[3rem] border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-500">
            <h1 className="text-5xl font-black mb-3 text-amber-500 tracking-tighter italic drop-shadow-lg">
              ROBOCAR
            </h1>
            <p className="text-zinc-400 mb-10 text-sm font-medium tracking-wide">
              Ready for Gizell? ❤️
            </p>
            <button
              onClick={() => setGameState("playing")}
              className="bg-amber-600 hover:bg-amber-500 px-14 py-5 rounded-full font-black text-xl flex items-center gap-3 mx-auto shadow-[0_0_40px_rgba(217,119,6,0.4)] active:scale-95 transition-all"
            >
              START <Play size={24} fill="currentColor" />
            </button>
          </div>
        )}

        {gameState === "won" && (
          <div className="bg-zinc-900 border-4 border-amber-500 p-12 rounded-[3.5rem] text-center max-w-sm shadow-[0_0_100px_rgba(245,158,11,0.2)] animate-in zoom-in">
            <Trophy
              size={90}
              className="mx-auto text-amber-500 mb-6 animate-bounce"
            />
            <h2 className="text-3xl font-black mb-4 italic text-white leading-tight">
              YOU DID IT!
            </h2>
            <p className="text-zinc-400 text-sm mb-8 px-4">
              Robotnya aman, ujiannya sukses. Waktunya istirahat!
            </p>
            <div className="bg-amber-500/10 p-5 rounded-3xl mb-8 border border-amber-500/30 shadow-inner">
              <p className="text-xl font-black text-amber-400 italic tracking-tight">
                🍦 Es Krim Reward!
              </p>
            </div>
            <button
              onClick={restartGame}
              className="text-zinc-600 hover:text-white text-xs font-bold tracking-widest uppercase transition-colors"
            >
              Main Lagi
            </button>
          </div>
        )}

        {gameState === "lost" && (
          <div className="text-center p-12 bg-black/80 backdrop-blur-2xl rounded-[3rem] border border-red-500/30 shadow-2xl animate-in fade-in">
            <h2 className="text-4xl font-black text-red-600 mb-10 italic uppercase tracking-tighter drop-shadow-lg">
              OH NO!
            </h2>
            <button
              onClick={restartGame}
              className="bg-white text-black px-12 py-4 rounded-full font-black text-lg active:scale-95 transition-all shadow-xl"
            >
              TRY AGAIN
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

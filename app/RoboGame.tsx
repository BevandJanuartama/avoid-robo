"use client";
import React, { useState, useEffect, useRef } from "react";
import { Radio, Trophy, Heart, Zap, ArrowLeft } from "lucide-react";
import { GameMode } from "./page";

interface Entity {
  id: number;
  left: number;
  top: number;
  type: "sensor" | "battery";
}

interface RoboGameProps {
  mode: GameMode;
  onBack: () => void;
}

export default function RoboGame({ mode, onBack }: RoboGameProps) {
  const [playerPos, setPlayerPos] = useState(50);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");

  // Tambahkan undefined sebagai nilai awal
  const gameLoopRef = useRef<number | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);

  // Control: Swipe
  const handleTouchMove = (e: React.TouchEvent) => {
    if (status !== "playing" || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const newPos = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
    setPlayerPos(Math.max(10, Math.min(90, newPos)));
  };

  useEffect(() => {
    if (status !== "playing") return;

    const move = () => {
      setEntities((prev) => {
        const next = prev
          .map((ent) => ({
            ...ent,
            top: ent.top + (mode === "follow" ? 0.8 : 0.6),
          }))
          .filter((ent) => ent.top < 105);

        // Score logic for Avoid mode
        if (mode === "avoid") {
          const passed =
            prev.filter((e) => e.type === "sensor").length -
            next.filter((e) => e.type === "sensor").length;
          if (passed > 0) setScore((s) => s + 2);
        }

        next.forEach((ent) => {
          const hit =
            ent.top > 75 && ent.top < 88 && Math.abs(ent.left - playerPos) < 12;
          if (hit) {
            if (ent.type === "sensor") {
              setLives((l) => {
                if (l - 1 <= 0) setStatus("lost");
                return l - 1;
              });
              ent.top = 120;
            } else if (ent.type === "battery") {
              setScore((s) => s + 10);
              ent.top = 120;
            }
          }
        });
        return next;
      });

      // Spawning
      if (Math.random() < 0.02) {
        const isBattery = mode === "hunter" && Math.random() < 0.4;
        setEntities((p) => [
          ...p,
          {
            id: Date.now(),
            left: Math.random() * 75 + 12,
            top: -10,
            type: isBattery ? "battery" : "sensor",
          },
        ]);
      }
      gameLoopRef.current = requestAnimationFrame(move);
    };

    gameLoopRef.current = requestAnimationFrame(move);
    return () => cancelAnimationFrame(gameLoopRef.current!);
  }, [status, playerPos, mode]);

  useEffect(() => {
    if (score >= 100) setStatus("won");
  }, [score]);

  return (
    <main
      ref={containerRef}
      onTouchMove={handleTouchMove}
      className="relative w-full h-[100dvh] bg-zinc-950 overflow-hidden touch-none select-none"
    >
      {/* Back & HUD */}
      <div className="absolute top-8 left-6 right-6 z-20 flex justify-between items-center">
        <button
          onClick={onBack}
          className="p-2 bg-white/5 rounded-full border border-white/10"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex gap-4 items-center">
          <div className="bg-black/80 px-4 py-2 rounded-2xl border border-amber-500/30 text-center">
            <p className="text-[8px] text-amber-500 font-bold uppercase">
              Progress
            </p>
            <p className="font-black">{score}/100</p>
          </div>
          <div className="flex gap-1">
            {[...Array(3)].map((_, i) => (
              <Heart
                key={i}
                size={20}
                className={
                  i < lives ? "text-red-500 fill-red-500" : "text-zinc-800"
                }
              />
            ))}
          </div>
        </div>
      </div>

      {/* Road / Player Area */}
      {status === "playing" && (
        <>
          <div
            className="absolute bottom-24"
            style={{ left: `${playerPos}%`, transform: "translateX(-50%)" }}
          >
            <div className="w-32 h-16 bg-[#D4C3A3] rounded-sm border-b-4 border-amber-900/30 relative shadow-2xl">
              <div className="flex justify-around items-center h-full px-2">
                <div className="w-5 h-5 bg-red-600 rounded-t-full shadow-[0_0_10px_red]" />
                <div
                  className="w-6 h-6 bg-red-600 shadow-[0_0_10px_red]"
                  style={{
                    clipPath:
                      "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
                  }}
                />
                <div className="w-5 h-5 bg-red-600 rounded-full shadow-[0_0_10px_red]" />
              </div>
              <div className="absolute -bottom-3 left-2 w-7 h-7 bg-white rounded-full border-2 border-amber-700 flex items-center justify-center text-[10px]">
                🌼
              </div>
              <div className="absolute -bottom-3 right-2 w-7 h-7 bg-white rounded-full border-2 border-amber-700 flex items-center justify-center text-[10px]">
                🌼
              </div>
            </div>
          </div>
          {entities.map((ent) => (
            <div
              key={ent.id}
              className="absolute -translate-x-1/2"
              style={{ top: `${ent.top}%`, left: `${ent.left}%` }}
            >
              {ent.type === "sensor" ? (
                <Radio size={36} className="text-red-500" />
              ) : (
                <Zap size={40} className="text-emerald-400 animate-bounce" />
              )}
            </div>
          ))}
        </>
      )}

      {/* Overlays */}
      {status !== "playing" && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-8 z-50">
          <div className="text-center">
            {status === "won" ? (
              <>
                <Trophy
                  size={80}
                  className="mx-auto text-amber-500 mb-6 animate-bounce"
                />
                <h2 className="text-3xl font-black mb-6 italic">
                  MISSION CLEAR! ❤️
                </h2>
                <div className="bg-amber-500/20 p-4 rounded-2xl mb-8 border border-amber-500/30 text-amber-200 font-bold">
                  Reward: 1 Cup Es Krim! 🍦
                </div>
              </>
            ) : (
              <>
                <h2 className="text-4xl font-black text-red-600 mb-8 italic">
                  NABRAK SENSOR!
                </h2>
                <p className="text-zinc-500 mb-8">
                  Robotnya butuh istirahat sejenak...
                </p>
              </>
            )}
            <button
              onClick={onBack}
              className="w-full bg-white text-black py-4 rounded-full font-black uppercase"
            >
              Menu Utama
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

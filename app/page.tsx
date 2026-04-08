"use client";
import React, { useState } from "react";
import { ShieldAlert, Zap, Waypoints, Bot } from "lucide-react";
import RoboGame from "@/app/RoboGame";

export type GameMode = "avoid" | "hunter" | "follow";

export default function Home() {
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);

  // Jika mode dipilih, tampilkan game-nya
  if (selectedMode) {
    return (
      <RoboGame mode={selectedMode} onBack={() => setSelectedMode(null)} />
    );
  }

  return (
    <main className="relative w-full h-[100dvh] bg-zinc-950 flex flex-col items-center justify-center p-6 text-white select-none">
      <div className="text-center mb-12">
        <div className="bg-amber-500/10 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
          <Bot size={40} className="text-amber-500" />
        </div>
        <h1 className="text-4xl font-black italic tracking-tighter uppercase text-amber-500">
          ROBOCAR MISSIONS
        </h1>
        <p className="text-zinc-500 text-sm mt-2 italic">
          Special for Gizell ❤️
        </p>
      </div>

      <div className="w-full max-w-sm space-y-4">
        {/* MODE 1 */}
        <button
          onClick={() => setSelectedMode("avoid")}
          className="w-full flex items-center gap-5 bg-zinc-900 hover:bg-zinc-800 p-5 rounded-[2rem] border border-white/5 transition-all active:scale-95"
        >
          <div className="bg-amber-500/20 p-3 rounded-2xl text-amber-500">
            <ShieldAlert />
          </div>
          <div className="text-left">
            <p className="font-black leading-none">AVOID SENSOR</p>
            <p className="text-[10px] text-zinc-500 uppercase mt-1">
              Menghindar (Easy)
            </p>
          </div>
        </button>

        {/* MODE 2 */}
        <button
          onClick={() => setSelectedMode("hunter")}
          className="w-full flex items-center gap-5 bg-zinc-900 hover:bg-zinc-800 p-5 rounded-[2rem] border border-white/5 transition-all active:scale-95"
        >
          <div className="bg-emerald-500/20 p-3 rounded-2xl text-emerald-500">
            <Zap />
          </div>
          <div className="text-left">
            <p className="font-black leading-none text-emerald-400">
              ENERGY HUNTER
            </p>
            <p className="text-[10px] text-zinc-500 uppercase mt-1">
              Ambil Baterai (Medium)
            </p>
          </div>
        </button>

        {/* MODE 3 */}
        <button
          onClick={() => setSelectedMode("follow")}
          className="w-full flex items-center gap-5 bg-zinc-900 hover:bg-zinc-800 p-5 rounded-[2rem] border border-white/5 transition-all active:scale-95 opacity-80"
        >
          <div className="bg-blue-500/20 p-3 rounded-2xl text-blue-500">
            <Waypoints />
          </div>
          <div className="text-left">
            <p className="font-black leading-none text-blue-400">
              LINE FOLLOWER
            </p>
            <p className="text-[10px] text-zinc-500 uppercase mt-1">
              Tetap di Jalur (Hard)
            </p>
          </div>
        </button>
      </div>
    </main>
  );
}

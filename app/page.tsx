"use client";

import { useEffect, useRef, useState } from "react";
import supabase from "../lib/supabase";

const MAX_CLICKS = 10_000000;

const COLORS = [
  "bg-indigo-600",
  "bg-emerald-500",
  "bg-pink-500",
  "bg-orange-500",
  "bg-cyan-500",
  "bg-violet-600",
];

const GIF_SRC = "/sauce/yellow-triangle.gif";
const STATIC_SRC = "/sauce/statictri.png";

export default function Page() {
  const [count, setCount] = useState(0);
  const [colorIndex, setColorIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  const clickTimeout = useRef<NodeJS.Timeout | null>(null);

  /* ================== FETCH GLOBAL COUNT ================== */
  const fetchGlobalCount = async () => {
    const { data, error } = await supabase
      .from("global_counter")
      .select("value")
      .single();

    if (!error && data) {
      setCount(data.value);
    }
  };

  /* ================== INCREMENT GLOBAL COUNT ================== */
  const incrementGlobalCount = async () => {
    const { data, error } = await supabase
      .rpc("increment_global_counter");

    if (!error && data !== null) {
      setCount(data);
    }
  };

  /* ================== INITIAL LOAD ================== */
  useEffect(() => {
  const init = async () => {
    await fetchGlobalCount();
    setMounted(true);
  };

  init();
}, []);

  /* ================== REALTIME SYNC (-E OPTIONAL) ================== */
  useEffect(() => {
    const channel = supabase
      .channel("global-counter")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "global_counter" },
        (payload) => {
          setCount(payload.new.value);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const progress = Math.min((count / MAX_CLICKS) * 100, 100);

  /* ================== CLICK HANDLER ================== */
  const handleClick = () => {
    incrementGlobalCount();
    setColorIndex((i) => (i + 1) % COLORS.length);

    // GIF active
    setIsClicking(true);

    if (clickTimeout.current) {
      clearTimeout(clickTimeout.current);
    }

    clickTimeout.current = setTimeout(() => {
      setIsClicking(false);
    }, 400);
  };



  return (
    <div
      onClick={handleClick}
      className={`relative h-screen w-screen cursor-pointer transition-colors duration-500 ${COLORS[colorIndex]}`}
    >
      {/* 🧽 CENTER IMAGE (GIF / STATIC) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-48 h-48 flex items-center justify-center">
          <img
            src={isClicking ? GIF_SRC : STATIC_SRC}
            alt="triangle"
            className="w-full h-full object-contain select-none"
            draggable={false}
          />
        </div>
      </div>

      {/* NAV COUNTER */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50">
         <div className="text-white/80 text-md py-1 tracking-[0.35em] font-semibold drop-shadow-sm text-center">
            GLOBAL&nbsp;COUNTER 🔥
        </div>
        <div className="relative w-72 h-10 rounded-full bg-white/20 backdrop-blur-md overflow-hidden shadow-lg flex items-center justify-center">
          <div
            className="absolute bottom-0 left-0 h-full bg-white/70 transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 opacity-40 animate-wave bg-gradient-to-r from-white/40 to-white/80" />
          </div>
          <div className="relative z-10 h-full flex items-center justify-center text-black font-semibold">
            {mounted
            ? `${count.toLocaleString()} / ${MAX_CLICKS.toLocaleString()}`
            : ""}
          </div>

        </div>
      </div>

      {/* HINT */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none mt-60">
        <p className="text-white/70 text-lg tracking-wide">
          Just Click Lilbro
        </p>
      </div>
    </div>
  );
}

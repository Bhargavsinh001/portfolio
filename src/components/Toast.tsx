"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface ToastProps {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}

const DURATION = 4000;

export default function Toast({ type, message, onClose }: ToastProps) {
  const [progress, setProgress] = useState(100);
  const [paused, setPaused] = useState(false);
  const startRef = useRef(performance.now());
  const pausedAtRef = useRef(0);
  const rafRef = useRef(0);

  const tick = useCallback(() => {
    if (paused) return;
    const elapsed = performance.now() - startRef.current;
    const remaining = Math.max(0, 100 - (elapsed / DURATION) * 100);
    setProgress(remaining);
    if (remaining > 0) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      onClose();
    }
  }, [paused, onClose]);

  useEffect(() => {
    startRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [tick]);

  const handleMouseEnter = () => {
    pausedAtRef.current = performance.now();
    setPaused(true);
    cancelAnimationFrame(rafRef.current);
  };

  const handleMouseLeave = () => {
    const pauseDuration = performance.now() - pausedAtRef.current;
    startRef.current += pauseDuration;
    setPaused(false);
  };

  const isSuccess = type === "success";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 80, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 80, scale: 0.9, transition: { duration: 0.2 } }}
        transition={{ type: "spring", damping: 20, stiffness: 300, mass: 0.8 }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="fixed top-24 right-4 sm:right-6 z-[100] max-w-sm w-full cursor-default"
      >
        <div className="relative overflow-hidden rounded-2xl bg-zinc-900/95 backdrop-blur-xl border shadow-2xl shadow-black/50"
          style={{ borderColor: isSuccess ? "rgba(255,255,255,0.08)" : "rgba(239,68,68,0.15)" }}
        >
          {isSuccess && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute -top-10 -right-10 w-20 h-20 bg-white/[0.03] rounded-full blur-xl" />
              <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-white/[0.02] rounded-full blur-lg" />
            </div>
          )}

          <div className="relative flex items-start gap-3.5 p-4 pb-3.5">
            <motion.div
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 14, stiffness: 260, delay: 0.1 }}
              className={`relative flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                isSuccess ? "bg-white" : "bg-red-500/15"
              }`}
            >
              {isSuccess ? (
                <motion.svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 text-black"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
                >
                  <motion.path d="M5 13l4 4L19 7" />
                </motion.svg>
              ) : (
                <X size={18} className="text-red-400" />
              )}

              {isSuccess && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
                  className="absolute inset-0 rounded-xl bg-white"
                />
              )}
            </motion.div>

            <motion.p
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.2, ease: "easeOut" }}
              className="text-sm text-zinc-300 leading-relaxed flex-1"
            >
              {message}
            </motion.p>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              onClick={onClose}
              className="flex-shrink-0 mt-1.5 p-1 rounded-lg text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800/60 transition-colors"
            >
              <X size={14} />
            </motion.button>
          </div>

          <div className="relative h-0.5 w-full bg-zinc-800/50">
            <motion.div
              className={`h-full ${isSuccess ? "bg-white" : "bg-red-400"}`}
              style={{ width: `${progress}%` }}
              transition={{ duration: 0.05, ease: "linear" }}
            />
            {isSuccess && (
              <div className="absolute inset-0 w-full h-full overflow-hidden">
                <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

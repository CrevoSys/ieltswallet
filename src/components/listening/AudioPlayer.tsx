"use client";

import { Loader2, Pause, Play, RotateCw, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { RATES, useAudio, useTest } from "./TestProvider";

export const fmtTime = (s: number) =>
  Number.isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00";

const chip =
  "h-10 px-3 rounded-xl bg-muted text-xs font-black text-foreground hover:bg-muted/70 transition-colors disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

export default function AudioPlayer() {
  const { test, mode } = useTest();
  const a = useAudio();
  const practice = mode === "practice";
  const disabled = a.status === "loading" || a.status === "error";
  const pct = a.duration ? (a.time / a.duration) * 100 : 0;

  if (a.status === "error") {
    return (
      <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/5 px-4 py-3">
        <p className="text-sm font-semibold text-red-600 dark:text-red-400">{a.error}</p>
        <button type="button" onClick={a.retry} className={cn(chip, "inline-flex items-center gap-1.5 shrink-0")}>
          <RotateCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-1 min-w-[260px] items-center gap-3 rounded-full bg-muted px-2 py-1.5">
          {(practice || !a.started) && (
            <button
              type="button"
              onClick={a.toggle}
              disabled={disabled}
              aria-label={a.playing ? "Pause" : "Play"}
              className="w-9 h-9 shrink-0 rounded-full bg-foreground text-background flex items-center justify-center disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {a.status === "loading" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : a.playing ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
          )}
          <span className="pl-1 text-sm font-bold text-foreground tabular-nums shrink-0">
            {fmtTime(a.time)} / {fmtTime(a.duration)}
          </span>
          {practice ? (
            <input
              type="range"
              min={0}
              max={a.duration || 0}
              step={0.1}
              value={a.time}
              disabled={disabled || !a.duration}
              onChange={(e) => a.seek(Number(e.target.value))}
              aria-label="Seek"
              className="flex-1 min-w-0 h-1.5 cursor-pointer accent-foreground disabled:opacity-40"
            />
          ) : (
            <div className="flex-1 h-1.5 rounded-full bg-foreground/10 overflow-hidden" aria-hidden>
              <div className="h-full bg-foreground/70 transition-[width] duration-300" style={{ width: `${pct}%` }} />
            </div>
          )}
          <div className="flex items-center gap-1 pr-2 shrink-0">
            <button
              type="button"
              onClick={() => a.setVolume(a.volume > 0 ? 0 : 1)}
              aria-label={a.volume > 0 ? "Mute" : "Unmute"}
              className="w-8 h-8 rounded-full flex items-center justify-center text-foreground hover:bg-background/60"
            >
              {a.volume > 0 ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={a.volume}
              onChange={(e) => a.setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="hidden sm:block w-16 h-1.5 cursor-pointer accent-foreground"
            />
          </div>
        </div>

        {practice && (
          <div className="flex items-center gap-1.5">
            <button type="button" className={chip} disabled={disabled} onClick={() => a.skip(-10)} aria-label="Back 10 seconds">
              -10s
            </button>
            <button type="button" className={chip} disabled={disabled} onClick={() => a.skip(10)} aria-label="Forward 10 seconds">
              +10s
            </button>
            <select
              value={a.rate}
              onChange={(e) => a.setRate(Number(e.target.value))}
              aria-label="Playback speed"
              className={cn(chip, "cursor-pointer appearance-none pr-3 text-center")}
            >
              {RATES.map((r) => (
                <option key={r} value={r}>
                  {r}x
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 min-h-5 px-1 text-xs font-semibold text-muted-foreground">
        <span aria-live="polite">
          {a.status === "loading" && "Loading audio…"}
          {a.status === "buffering" && "Buffering…"}
          {!practice && a.status !== "loading" && !a.started && "Press play to start. The recording plays once and cannot be paused."}
          {!practice && a.started && !a.ended && `Now playing: Part ${test.parts[a.audioPart].partNumber}`}
          {a.ended && "Recording finished."}
        </span>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { resolveAudioUrl } from "@/lib/audio";
import { cn } from "@/lib/utils";

const RATES = [0.75, 1, 1.25];
const fmt = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

type Props = { book: number; test: number; part: number; audioUrl?: string };

export default function AudioPlayer({ book, test, part, audioUrl }: Props) {
  const ref = useRef<HTMLAudioElement>(null);
  const [src, setSrc] = useState<string>();
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(1);

  // New part → load its audio. Speed and volume carry over.
  useEffect(() => {
    let live = true;
    ref.current?.pause();
    setStatus("loading");
    setPlaying(false);
    setTime(0);
    setDuration(0);
    resolveAudioUrl(book, test, part, audioUrl).then(
      (url) => live && setSrc(url),
      () => live && setStatus("error")
    );
    return () => {
      live = false;
    };
  }, [book, test, part, audioUrl]);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    a.volume = volume;
    a.defaultPlaybackRate = a.playbackRate = rate;
  }, [volume, rate, src]);

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setStatus("error"));
    else a.pause();
  };

  const disabled = status !== "ready";

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 pb-[env(safe-area-inset-bottom)]">
      <audio
        ref={ref}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          setStatus("ready");
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => src && setStatus("error")}
      />
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        {status === "error" ? (
          <p role="status" className="flex-1 py-2 text-center text-sm font-semibold text-muted-foreground">
            🎧 Audio not available yet for Part {part}. You can still answer the questions.
          </p>
        ) : (
          <>
            <button
              type="button"
              onClick={toggle}
              disabled={disabled}
              aria-label={playing ? "Pause" : "Play"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {status === "loading" ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : playing ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              )}
            </button>
            <div className="flex min-w-[180px] flex-1 items-center gap-3">
              <span className="text-xs font-semibold tabular-nums">{fmt(time)}</span>
              <input
                type="range"
                aria-label="Seek"
                min={0}
                max={duration || 0}
                step={0.1}
                value={time}
                disabled={disabled}
                onChange={(e) => {
                  if (ref.current) ref.current.currentTime = Number(e.target.value);
                }}
                className="h-1.5 flex-1 accent-primary"
              />
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">{fmt(duration)}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 sm:flex">
                <button type="button" aria-label={volume ? "Mute" : "Unmute"} onClick={() => setVolume(volume ? 0 : 1)} className="text-muted-foreground hover:text-foreground">
                  {volume ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
                <input
                  type="range"
                  aria-label="Volume"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="h-1.5 w-20 accent-primary"
                />
              </div>
              <div role="group" aria-label="Playback speed" className="flex rounded-md border border-border text-xs font-bold">
                {RATES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={rate === r}
                    onClick={() => setRate(r)}
                    className={cn("px-2 py-1.5", rate === r ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

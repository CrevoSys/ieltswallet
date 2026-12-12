"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Gauge,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { resolveAudioUrl } from "@/lib/audio";
import { cn } from "@/lib/utils";

const RATES = [0.75, 1, 1.25, 1.5];
const fmt = (s: number) =>
  Number.isFinite(s)
    ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`
    : "0:00";

type Props = {
  book: number;
  test: number;
  part: number;
  audioUrl?: string;
  children?: ReactNode;
  /** Lets the page seek/play the same <audio> (transcript click-to-play). */
  audioRef?: RefObject<HTMLAudioElement | null>;
  onTime?: (seconds: number) => void;
  /** Exam mode: no play/pause, skip, seek or speed (volume stays); a pause from outside, e.g. media keys, is undone. */
  locked?: boolean;
  /** Start playing as soon as a new part's audio has loaded. */
  autoPlay?: boolean;
  /** The part's recording finished, or (when locked) it could not load. */
  onEnded?: () => void;
};

export default function AudioPlayer({
  book,
  test,
  part,
  audioUrl,
  children,
  audioRef,
  onTime,
  locked = false,
  autoPlay = false,
  onEnded,
}: Props) {
  const own = useRef<HTMLAudioElement>(null);
  const ref = audioRef ?? own;
  const [src, setSrc] = useState<string>();
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(1);
  const [speedOpen, setSpeedOpen] = useState(false);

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
      () => live && setStatus("error"),
    );
    return () => {
      live = false;
    };
  }, [book, test, part, audioUrl, ref]);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    a.volume = volume;
    a.defaultPlaybackRate = a.playbackRate = locked ? 1 : rate;
  }, [volume, rate, locked, src, ref]);

  // Exam mode with no audio for this part: move on rather than stall the test.
  const ended = useRef(onEnded);
  useEffect(() => {
    ended.current = onEnded;
  });
  useEffect(() => {
    if (locked && autoPlay && status === "error") ended.current?.();
  }, [locked, autoPlay, status]);

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setStatus("error"));
    else a.pause();
  };

  const skip = (d: number) => {
    const a = ref.current;
    if (a)
      a.currentTime = Math.min(Math.max(a.currentTime + d, 0), a.duration || 0);
  };

  const disabled = status !== "ready";
  const iconBtn =
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40";

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 pb-[env(safe-area-inset-bottom)]">
      <audio
        ref={ref}
        src={src}
        preload={locked ? "auto" : "metadata"}
        autoPlay={autoPlay}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          setStatus("ready");
        }}
        onTimeUpdate={(e) => {
          setTime(e.currentTarget.currentTime);
          onTime?.(e.currentTarget.currentTime);
        }}
        onPlay={() => setPlaying(true)}
        onPause={(e) => {
          setPlaying(false);
          const a = e.currentTarget;
          if (locked && autoPlay && !a.ended) a.play().catch(() => {});
        }}
        onEnded={() => {
          setPlaying(false);
          onEnded?.();
        }}
        onError={() => src && setStatus("error")}
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-8 lg:px-12">
        {status === "error" ? (
          <p
            role="status"
            className="flex-1 py-1.5 text-sm font-semibold text-muted-foreground"
          >
            🎧 Audio not available yet for Part {part}. You can still answer the
            questions.
          </p>
        ) : locked ? (
          <div className="flex min-w-[min(26rem,100%)] flex-1 items-center gap-3">
            <span className="flex items-center gap-2 text-xs font-bold">
              {playing ? (
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" />
              ) : (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Part {part}
            </span>
            <div
              role="progressbar"
              aria-label="Recording progress"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(time)}
              className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full bg-primary" style={{ width: `${duration ? (time / duration) * 100 : 0}%` }} />
            </div>
            <span className="text-xs font-semibold tabular-nums text-muted-foreground">
              {fmt(time)} / {fmt(duration)}
            </span>
            <input
              type="range"
              aria-label="Volume"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="hidden h-1 w-16 accent-primary sm:block"
            />
          </div>
        ) : (
          <div className="flex min-w-[min(26rem,100%)] flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => skip(-5)}
              disabled={disabled}
              aria-label="Back 5 seconds"
              className={cn(iconBtn, "relative")}
            >
              <RotateCcw className="h-5 w-5" />
              <span className="absolute text-[8px] font-bold">5</span>
            </button>
            <button
              type="button"
              onClick={toggle}
              disabled={disabled}
              aria-label={playing ? "Pause" : "Play"}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {status === "loading" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : playing ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={() => skip(5)}
              disabled={disabled}
              aria-label="Forward 5 seconds"
              className={cn(iconBtn, "relative")}
            >
              <RotateCw className="h-5 w-5" />
              <span className="absolute text-[8px] font-bold">5</span>
            </button>
            <div className="flex w-full max-w-sm min-w-[120px] items-center gap-2">
              <span className="text-xs font-semibold tabular-nums">
                {fmt(time)}
              </span>
              <input
                type="range"
                aria-label="Seek"
                min={0}
                max={duration || 0}
                step={0.1}
                value={time}
                disabled={disabled}
                onChange={(e) => {
                  if (ref.current)
                    ref.current.currentTime = Number(e.target.value);
                }}
                className="h-1 flex-1 accent-primary"
              />
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                {fmt(duration)}
              </span>
            </div>
            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                aria-label={volume ? "Mute" : "Unmute"}
                onClick={() => setVolume(volume ? 0 : 1)}
                className={iconBtn}
              >
                {volume ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                aria-label="Volume"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="h-1 w-16 accent-primary"
              />
            </div>
            <div
              className="relative"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  setSpeedOpen(false);
              }}
            >
              <button
                type="button"
                onClick={() => setSpeedOpen((v) => !v)}
                aria-label={`Playback speed ${rate}x`}
                aria-expanded={speedOpen}
                className={cn(
                  iconBtn,
                  "w-auto gap-1 px-2 text-xs font-bold",
                  rate !== 1 && "text-primary",
                )}
              >
                <Gauge className="h-4 w-4" />
                {rate !== 1 && `${rate}x`}
              </button>
              {speedOpen && (
                <div
                  role="group"
                  aria-label="Playback speed"
                  className="absolute bottom-full left-1/2 mb-2 flex -translate-x-1/2 flex-col rounded-md border border-border bg-card p-1 text-xs font-bold shadow-lg"
                >
                  {RATES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={rate === r}
                      onClick={() => {
                        setRate(r);
                        setSpeedOpen(false);
                      }}
                      className={cn(
                        "rounded px-3 py-1.5",
                        rate === r
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted",
                      )}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {children && <div className="ml-auto max-w-full shrink-0">{children}</div>}
      </div>
    </div>
  );
}

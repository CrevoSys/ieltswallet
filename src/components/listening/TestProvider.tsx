"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { isAnswered, partNumbers, type ListeningTestData, type Mode, type Responses } from "@/lib/listening/schema";

export const REVIEW_SECONDS = 120;
export const RATES = [0.75, 1, 1.25] as const;

type Phase = "test" | "review" | "submitting";

interface State {
  responses: Responses;
  partIndex: number;
  phase: Phase;
  reviewEndsAt: number | null;
  submitError: string | null;
}

type Action =
  | { type: "hydrate"; responses: Responses }
  | { type: "answer"; number: number; value: string | string[] }
  | { type: "part"; index: number }
  | { type: "review"; endsAt: number }
  | { type: "submitting" }
  | { type: "submitFailed"; error: string };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "hydrate":
      return { ...s, responses: { ...a.responses, ...s.responses } };
    case "answer":
      return { ...s, responses: { ...s.responses, [a.number]: a.value } };
    case "part":
      return { ...s, partIndex: a.index };
    case "review":
      return s.phase === "test" ? { ...s, phase: "review", reviewEndsAt: a.endsAt } : s;
    case "submitting":
      return { ...s, phase: "submitting", submitError: null };
    case "submitFailed":
      return { ...s, phase: s.reviewEndsAt ? "review" : "test", submitError: a.error };
  }
}

interface TestCtx {
  test: ListeningTestData;
  mode: Mode;
  responses: Responses;
  setAnswer: (n: number, v: string | string[]) => void;
  partIndex: number;
  goToPart: (i: number) => void;
  phase: Phase;
  reviewEndsAt: number | null;
  startedAt: number;
  answered: (n: number) => boolean;
  unansweredCount: number;
  submit: () => void;
  submitError: string | null;
}

export type AudioStatus = "loading" | "ready" | "buffering" | "error";

interface AudioCtx {
  status: AudioStatus;
  error: string | null;
  playing: boolean;
  started: boolean;
  ended: boolean;
  time: number;
  duration: number;
  rate: number;
  volume: number;
  /** Index of the part whose recording is loaded. */
  audioPart: number;
  play: () => void;
  toggle: () => void;
  seek: (t: number) => void;
  skip: (delta: number) => void;
  setRate: (r: number) => void;
  setVolume: (v: number) => void;
  retry: () => void;
}

const TestContext = createContext<TestCtx | null>(null);
const AudioContext = createContext<AudioCtx | null>(null);

export function useTest() {
  const c = useContext(TestContext);
  if (!c) throw new Error("useTest must be used inside <TestProvider>");
  return c;
}

export function useAudio() {
  const c = useContext(AudioContext);
  if (!c) throw new Error("useAudio must be used inside <TestProvider>");
  return c;
}

const storageKey = (testId: string) => `listening:${testId}`;

export default function TestProvider({
  test,
  mode,
  children,
}: {
  test: ListeningTestData;
  mode: Mode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [state, dispatch] = useReducer(reducer, {
    responses: {},
    partIndex: 0,
    phase: "test",
    reviewEndsAt: null,
    submitError: null,
  });
  const [startedAt] = useState(() => Date.now());

  // ---- Autosave (localStorage may be unavailable: private mode, quota) ----
  const hydrated = useRef(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey(test.testId));
      if (saved) dispatch({ type: "hydrate", responses: JSON.parse(saved) as Responses });
    } catch {}
    hydrated.current = true;
  }, [test.testId]);

  useEffect(() => {
    if (!hydrated.current || state.phase === "submitting") return;
    try {
      localStorage.setItem(storageKey(test.testId), JSON.stringify(state.responses));
    } catch {}
  }, [state.responses, state.phase, test.testId]);

  // ---- Submit ----
  const responsesRef = useRef(state.responses);
  responsesRef.current = state.responses;
  const submittingRef = useRef(false);

  const submit = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    dispatch({ type: "submitting" });
    try {
      const res = await fetch(`/api/listening/${test.testId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, responses: responsesRef.current, startedAt }),
      });
      const data = (await res.json().catch(() => ({}))) as { attemptId?: string; error?: string };
      if (!res.ok || !data.attemptId) throw new Error(data.error || "Submission failed. Please try again.");
      try {
        localStorage.removeItem(storageKey(test.testId));
      } catch {}
      audioRef.current?.pause();
      router.push(`/listening/${test.testId}/result/${data.attemptId}`);
    } catch (e) {
      submittingRef.current = false;
      dispatch({ type: "submitFailed", error: e instanceof Error ? e.message : "Submission failed." });
    }
  }, [mode, router, startedAt, test.testId]);

  // ---- Audio: one element, one recording per part ----
  const audioRef = useRef<HTMLAudioElement>(null);
  const [urls, setUrls] = useState<string[] | null>(null);
  const [examPart, setExamPart] = useState(0);
  const [status, setStatus] = useState<AudioStatus>("loading");
  const [audioError, setAudioError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(1);
  const [volume, setVolumeState] = useState(1);
  const resume = useRef<{ at: number; play: boolean } | null>(null);
  const autoRetries = useRef(0);

  const loadUrl = useCallback(async () => {
    setStatus("loading");
    setAudioError(null);
    try {
      const res = await fetch(`/api/listening/${test.testId}/audio`, { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as { urls?: string[]; error?: string };
      if (!res.ok || !data.urls?.length) throw new Error(data.error || "Could not load the audio.");
      setUrls(data.urls);
    } catch (e) {
      setStatus("error");
      setAudioError(e instanceof Error ? e.message : "Could not load the audio.");
    }
  }, [test.testId]);

  useEffect(() => {
    loadUrl();
  }, [loadUrl]);

  const play = useCallback(() => {
    audioRef.current?.play().catch((e: unknown) => {
      // Autoplay blocked: the user has to press play themselves.
      if (e instanceof DOMException && e.name === "NotAllowedError") setPlaying(false);
    });
  }, []);

  const practice = mode === "practice";

  const seek = useCallback(
    (t: number) => {
      const a = audioRef.current;
      if (!a || !practice) return;
      a.currentTime = Math.max(0, Math.min(t, a.duration || t));
      setTime(a.currentTime);
    },
    [practice]
  );

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) play();
    else if (practice) a.pause();
  }, [play, practice]);

  const onAudioError = useCallback(() => {
    const a = audioRef.current;
    // Most likely an expired presigned URL: fetch a fresh one and pick up where we left off.
    resume.current = { at: a?.currentTime ?? time, play: playing || (!practice && started && !ended) };
    if (autoRetries.current < 2) {
      autoRetries.current += 1;
      loadUrl();
    } else {
      setStatus("error");
      setAudioError("The audio stopped loading. Check your connection and retry.");
    }
  }, [ended, loadUrl, playing, practice, started, time]);

  const retry = useCallback(() => {
    autoRetries.current = 0;
    resume.current ??= { at: time, play: false };
    loadUrl();
  }, [loadUrl, time]);

  // Practice: the recording follows the part on screen. Exam: parts play in order.
  const audioPart = practice ? state.partIndex : examPart;
  const src = urls?.[audioPart] ?? null;

  useEffect(() => {
    if (!practice) dispatch({ type: "part", index: examPart });
  }, [examPart, practice]);

  useEffect(() => {
    setTime(0);
    setDuration(0);
    setEnded(false);
  }, [audioPart]);

  // Exam: after the recording ends, a 2-minute review window, then auto-submit.
  useEffect(() => {
    if (practice || state.phase !== "review" || !state.reviewEndsAt) return;
    const t = setTimeout(submit, Math.max(0, state.reviewEndsAt - Date.now()));
    return () => clearTimeout(t);
  }, [practice, state.phase, state.reviewEndsAt, submit]);

  // Practice: Space toggles playback unless the user is typing or on a control.
  useEffect(() => {
    if (!practice) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, button, [role=radio], [role=checkbox], [contenteditable=true]")) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [practice, toggle]);

  const testValue = useMemo<TestCtx>(() => {
    const all = test.parts.flatMap(partNumbers);
    return {
      test,
      mode,
      responses: state.responses,
      setAnswer: (n, v) => dispatch({ type: "answer", number: n, value: v }),
      partIndex: state.partIndex,
      goToPart: (i) => dispatch({ type: "part", index: i }),
      phase: state.phase,
      reviewEndsAt: state.reviewEndsAt,
      startedAt,
      answered: (n) => isAnswered(state.responses[String(n)]),
      unansweredCount: all.filter((n) => !isAnswered(state.responses[String(n)])).length,
      submit,
      submitError: state.submitError,
    };
  }, [mode, startedAt, state, submit, test]);

  const audioValue = useMemo<AudioCtx>(
    () => ({
      status,
      error: audioError,
      playing,
      started,
      ended,
      time,
      duration,
      rate,
      volume,
      audioPart,
      play,
      toggle,
      seek,
      skip: (d) => seek(time + d),
      setRate: (r) => {
        if (!practice) return;
        setRateState(r);
        if (audioRef.current) audioRef.current.playbackRate = r;
      },
      setVolume: (v) => {
        setVolumeState(v);
        if (audioRef.current) audioRef.current.volume = v;
      },
      retry,
    }),
    [audioError, audioPart, duration, ended, play, playing, practice, rate, retry, seek, started, status, time, toggle, volume]
  );

  return (
    <TestContext.Provider value={testValue}>
      <AudioContext.Provider value={audioValue}>
        {src && (
          <audio
            ref={audioRef}
            src={src}
            preload="metadata"
            onLoadedMetadata={(e) => {
              const a = e.currentTarget;
              setDuration(a.duration);
              setStatus("ready");
              a.playbackRate = rate;
              a.volume = volume;
              const r = resume.current;
              resume.current = null;
              if (r) {
                a.currentTime = r.at;
                if (r.play) play();
              } else if (!practice) {
                play(); // exam: starts straight away (the user clicked "Start exam") and runs part to part
              }
            }}
            onPlay={() => {
              setPlaying(true);
              setStarted(true);
            }}
            onPause={(e) => {
              setPlaying(false);
              // Exam: no pausing (e.g. via media keys) until the recording is over.
              if (!practice && !e.currentTarget.ended && started && !submittingRef.current) play();
            }}
            onWaiting={() => setStatus("buffering")}
            onPlaying={() => {
              setStatus("ready");
              autoRetries.current = 0;
            }}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onEnded={() => {
              setPlaying(false);
              if (!practice && examPart < test.parts.length - 1) {
                setExamPart(examPart + 1);
                return;
              }
              setEnded(true);
              if (!practice) dispatch({ type: "review", endsAt: Date.now() + REVIEW_SECONDS * 1000 });
            }}
            onError={onAudioError}
          />
        )}
        {children}
      </AudioContext.Provider>
    </TestContext.Provider>
  );
}

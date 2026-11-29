"use client";

import dynamic from "next/dynamic";

// The chat widget (with Lottie + markdown) is not needed for first paint; load it after hydration.
const LazyMonicaChat = dynamic(() => import("./MonicaChat"), { ssr: false });

export default LazyMonicaChat;

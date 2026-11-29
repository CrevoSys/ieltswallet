"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface Testimonial {
  id: number;
  name: string;
  role: string;
  image: string;
  quote: string;
  focus: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Sarah Chen",
    role: "Band 8.5 Achiever",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "IELTSWallet has completely changed how I approach learning. The lessons are clear, easy to follow, and I actually enjoy every step of the process.",
    focus: "Speaking fluency",
  },
  {
    id: 2,
    name: "James Wilson",
    role: "Graduate Student",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "The personalized feedback on my writing tasks was a game-changer. I went from a 6.5 to a 7.5 in just three weeks of intensive practice.",
    focus: "Writing Task 2",
  },
  {
    id: 3,
    name: "Elena Rodriguez",
    role: "Medical Professional",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "As a doctor, I had very limited time. The bite-sized lessons and mobile-friendly interface allowed me to study during my breaks effectively.",
    focus: "Study on a schedule",
  },
  {
    id: 4,
    name: "David Park",
    role: "Engineering Student",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "The mock tests are incredibly realistic. They really helped me manage my time better and get rid of the exam-day jitters. Highly recommended!",
    focus: "Time management",
  },
  {
    id: 5,
    name: "Amira Hassan",
    role: "Business Analyst",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "Practical tips for the speaking section were invaluable. The platform's AI tools gave me the confidence I needed to express myself fluently.",
    focus: "Speaking confidence",
  },
  {
    id: 6,
    name: "Michael Brown",
    role: "University Applicant",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "I was struggling with the Reading section, but the strategies taught here are world-class. My score improved significantly and I got into my dream uni.",
    focus: "Reading strategies",
  },
  {
    id: 7,
    name: "Yuki Tanaka",
    role: "Exchange Student",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "The community support is amazing. Being able to interact with other students and share experiences made the whole journey much less lonely.",
    focus: "Community support",
  },
  {
    id: 8,
    name: "Liam O'Connor",
    role: "Postgrad Scholar",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "IELTSWallet provides the most comprehensive resources I've found online. The depth of the material is impressive and very well structured.",
    focus: "Full-skill prep",
  },
  {
    id: 9,
    name: "Aisha Khan",
    role: "Band 8.0 Scorer",
    image: "https://plus.unsplash.com/premium_photo-1673792686302-7555a74de717?q=80&w=987&auto=format&fit=crop",
    quote: "The speaking practice feature is incredibly helpful. It feels like talking to a real examiner, which helped me overcome my nervousness.",
    focus: "Speaking practice",
  },
  {
    id: 10,
    name: "Marcus Schmidt",
    role: "PhD Candidate",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "High-quality material and very intuitive UI. I managed to balance my PhD research and IELTS prep thanks to the flexible study plan.",
    focus: "Flexible study plan",
  },
  {
    id: 11,
    name: "Sofia Rossi",
    role: "Marketing Manager",
    image: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "I achieved my target score on the first attempt! The writing feedback is exceptionally detailed and pointed out exactly where I needed to improve.",
    focus: "Writing feedback",
  },
  {
    id: 12,
    name: "Chen Wei",
    role: "Undergrad Student",
    image: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?q=80&w=400&h=400&auto=format&fit=crop",
    quote: "This platform is a goldmine for IELTS aspirants. The vocabulary lists and grammar exercises are top-notch and very easy to learn.",
    focus: "Vocabulary & grammar",
  },
];


const N = testimonials.length;
const HALF = Math.floor(N / 2);

const Testimonials = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const layoutRef = useRef<(drag: number, duration?: number) => void>(() => {});
  const firstRun = useRef(true);
  const drag = useRef<{ x: number; moved: boolean; card: number } | null>(null);
  const stepRef = useRef(408);

  const go = (step: number) => setActive((a) => (a + step + N) % N);

  // Lay cards out on an arc around the active one, shifted by the live drag distance (px).
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    layoutRef.current = (dragPx, duration = 0.8) => {
      const w = trackRef.current?.offsetWidth ?? 1200;
      const cardW = Math.min(380, w * 0.78);
      const step = (stepRef.current = cardW + 28);
      cardsRef.current.forEach((el, i) => {
        if (!el) return;
        const d = ((i - active + N + HALF) % N) - HALF; // signed distance from active, wrapped
        const p = d + dragPx / step;
        gsap.to(el, {
          width: cardW,
          xPercent: -50,
          x: p * step,
          y: p * p * 26,
          rotation: p * 7,
          scale: 1 - Math.min(Math.abs(p), 1) * 0.06,
          autoAlpha: Math.abs(p) <= 2.5 ? 1 : 0,
          zIndex: 10 - Math.round(Math.abs(p)),
          duration: reduce ? 0 : duration,
          ease: "power3.out",
          overwrite: true,
        });
      });
    };
    layoutRef.current(0, firstRun.current ? 0 : 0.8);
    firstRun.current = false;
    const onResize = () => layoutRef.current(0);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [active]);

  // Autoplay: restarts after every change, pauses while hovered/dragging, off for reduced motion.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => !drag.current && setActive((a) => (a + 1) % N), 5000);
    return () => clearTimeout(id);
  }, [active, paused]);

  const endDrag = (clientX: number) => {
    if (!drag.current) return;
    const { x, moved, card } = drag.current;
    drag.current = null;
    // Pointer capture swallows card clicks, so a tap (no drag) on a side card selects it here.
    if (!moved) {
      if (card >= 0 && card !== active) setActive(card);
      else layoutRef.current(0);
      return;
    }
    const dx = clientX - x;
    let steps = Math.round(-dx / stepRef.current);
    if (steps === 0 && Math.abs(dx) > 50) steps = dx < 0 ? 1 : -1; // short flick still advances
    if (steps === 0) layoutRef.current(0);
    else go(steps);
  };

  return (
    <section aria-labelledby="testimonials-title" className="py-20 md:py-28 bg-background overflow-hidden">
      <div className="container mx-auto max-w-5xl px-4 text-center mb-6 md:mb-10">
        <h2
          id="testimonials-title"
          className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight leading-[0.95] text-foreground"
        >
          What our beloved <br className="hidden sm:inline" />
          learners say
        </h2>
      </div>
      <div
        ref={trackRef}
        className="relative h-[360px] md:h-[400px] touch-pan-y select-none cursor-grab active:cursor-grabbing"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const card = (e.target as HTMLElement).closest("[data-i]")?.getAttribute("data-i");
          drag.current = { x: e.clientX, moved: false, card: card ? Number(card) : -1 };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 5) drag.current.moved = true;
          layoutRef.current(dx, 0.3);
        }}
        onPointerUp={(e) => endDrag(e.clientX)}
        onPointerCancel={() => {
          drag.current = null;
          layoutRef.current(0);
        }}
      >
        {testimonials.map((t, i) => (
          <div
            key={t.id}
            ref={(el) => {
              cardsRef.current[i] = el;
            }}
            data-i={i}
            aria-hidden={i !== active}
            className="invisible absolute left-1/2 top-6 rounded-[28px] bg-muted border border-border/60 p-6 md:p-7 shadow-sm cursor-pointer will-change-transform"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="relative w-16 h-16 md:w-20 md:h-20 shrink-0 rounded-full overflow-hidden">
                <Image src={t.image} alt={t.name} fill sizes="80px" draggable={false} className="object-cover" />
              </div>
              <div className="text-right">
                <h3 className="text-2xl md:text-3xl font-medium text-foreground">{t.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{t.role}</p>
              </div>
            </div>
            <p className="mt-6 text-sm md:text-[15px] leading-snug text-foreground">
              <span className="text-primary/60 text-2xl font-serif leading-none align-[-0.3em] mr-1">&ldquo;</span>
              {t.quote}
              <span className="text-primary/60 text-2xl font-serif leading-none align-[-0.3em] ml-1">&rdquo;</span>
            </p>
            <p className="mt-5 text-right text-xs md:text-sm text-muted-foreground">FOCUS: {t.focus}</p>
          </div>
        ))}
      </div>

      <div className="container mx-auto max-w-7xl px-4 mt-6 flex items-center justify-between">
        <button
          onClick={() => go(-1)}
          aria-label="Previous testimonial"
          className="w-10 h-10 rounded-full border border-border text-muted-foreground flex items-center justify-center hover:text-foreground hover:border-foreground/40 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="relative w-36 md:w-44 h-0.5 bg-border rounded-full overflow-hidden" aria-hidden>
          <div
            className="absolute inset-y-0 bg-foreground/70 rounded-full transition-[left] duration-700 ease-out"
            style={{ width: `${100 / N}%`, left: `${(active / N) * 100}%` }}
          />
        </div>

        <button
          onClick={() => go(1)}
          aria-label="Next testimonial"
          className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};

export default Testimonials;

"use client";

import { 
  BookOpen, 
  Library, 
  Mic2, 
  Headphones, 
  BookText, 
  PenTool,
  Sparkles
} from "lucide-react";

export const resources = [
  {
    id: "cambridge",
    title: "Cambridge IELTS Books",
    description: "Official practice materials from Cambridge (Books 1–19). The gold standard for IELTS preparation.",
    badge: "Official Books",
    icon: BookOpen,
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    accent: "#3B82F6",
    features: ["Books 1-19 Available", "Authentic Test Format", "Full Answer Keys"]
  },
  {
    id: "prep",
    title: "Prep for Others",
    description: "Handpicked resources for specific test types and general IELTS preparation needs.",
    badge: "Expert Prep",
    icon: Library,
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    accent: "#8B5CF6",
    features: ["Topic Specific Vocab", "Grammar Masterclass", "Band 8+ Strategies"]
  },
  {
    id: "prep-materials",
    title: "Prep Materials",
    description: "Additional learning materials, community resources, and supplementary IELTS tools.",
    badge: "Extra Resources",
    icon: Sparkles,
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    accent: "#F59E0B",
    features: ["Community Tips", "Extra Practice", "Useful Links"]
  }
];

export const modules = [
  {
    id: "speaking",
    name: "Speaking",
    description: "Practice with Monica AI. Get instant feedback on fluency, pronunciation, and coherence.",
    icon: Mic2,
    badge: "AI Powered",
    bg: "bg-[#FFF4D2] dark:bg-amber-950/30",
    iconBg: "bg-[#FFCC3D] dark:bg-amber-400",
    accent: "#F59E0B"
  },
  {
    id: "listening",
    name: "Listening",
    description: "Master listening with real test recordings and interactive question types.",
    icon: Headphones,
    bg: "bg-[#E0F7FF] dark:bg-blue-950/30",
    iconBg: "bg-[#7BDDFF] dark:bg-blue-400",
    accent: "#3B82F6"
  },
  {
    id: "reading",
    name: "Reading",
    description: "Academic and General training passages with time-saving reading techniques.",
    icon: BookText,
    bg: "bg-[#E8F5E9] dark:bg-emerald-950/30",
    iconBg: "bg-[#81C784] dark:bg-emerald-400",
    accent: "#10B981"
  },
  {
    id: "writing",
    name: "Writing",
    description: "Task 1 & 2 practice with AI band score prediction and vocabulary suggestions.",
    icon: PenTool,
    bg: "bg-[#F7E0FF] dark:bg-purple-950/30",
    iconBg: "bg-[#D8B4FE] dark:bg-purple-400",
    accent: "#8B5CF6"
  },
];

export const cambridgeBooks = Array.from({ length: 19 }, (_, i) => ({
  id: `${i + 1}`,
  title: `Cambridge IELTS ${i + 1}`,
  year: 2024 - (19 - (i + 1)),
  difficulty: i < 5 ? 'Classic' : i < 15 ? 'Standard' : 'Academic'
}));

export const listeningTestData = {
  bookId: "9",
  testId: "Testing 1",
  audioSrc: "/assets/audio/sample-listening.mp3",
  parts: [
    {
      id: 1,
      title: "Part 1: Social Context",
      instructions: "Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
      questions: [
        { id: 1, label: "Name of the caller:", placeholder: "e.g. John Doe" },
        { id: 2, label: "Phone number:", placeholder: "Enter number" },
        { id: 3, label: "Date of booking:", placeholder: "e.g. 12th June" }
      ]
    },
    {
      id: 2,
      title: "Part 2: Educational Context",
      instructions: "Complete the notes below.",
      questions: [
        { id: 4, label: "Library location:", placeholder: "e.g. Ground floor" },
        { id: 5, label: "Opening hours:", placeholder: "e.g. 9am - 5pm" },
        { id: 6, label: "Registration fee:", placeholder: "e.g. $10" }
      ]
    },
    {
      id: 3,
      title: "Part 3: Academic Discussion",
      instructions: "Choose the correct letter, A, B or C.",
      questions: [
        { id: 7, label: "7. Why did Sarah choose this course?", placeholder: "Type A, B, or C" },
        { id: 8, label: "8. What was the main difficulty?", placeholder: "Type A, B, or C" },
        { id: 9, label: "9. Future research focus:", placeholder: "Type A, B, or C" }
      ]
    }
  ]
};

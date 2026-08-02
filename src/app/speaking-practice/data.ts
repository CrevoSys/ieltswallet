export interface ChatMessage {
  id: string;
  sender: "you" | "partner" | "system";
  text: string;
  timestamp: string;
}

export interface CueCard {
  part: string;
  title: string;
  prompts: string[];
}

export interface CandidateProfile {
  name: string;
  country: string;
  targetBand: string;
  avatarBg: string;
}

export const IELTS_CUE_CARDS: CueCard[] = [
  {
    part: "Part 2 Cue Card",
    title: "Describe a memorable journey you took by public transport",
    prompts: [
      "When and where you went",
      "What mean of transport you used",
      "Who you traveled with",
      "And explain why this journey was so memorable to you"
    ]
  },
  {
    part: "Part 2 Cue Card",
    title: "Describe a person who has influenced your academic or career path",
    prompts: [
      "Who this person is",
      "How long you have known them",
      "What qualities they possess",
      "And explain how they helped shape your future goals"
    ]
  },
  {
    part: "Part 2 Cue Card",
    title: "Describe a modern technology product you find extremely useful",
    prompts: [
      "What the technology is",
      "How often you use it",
      "What features make it special",
      "And explain how it makes your daily life easier"
    ]
  }
];

export const CANDIDATE_PROFILES: CandidateProfile[] = [
  { name: "Sarah Jenkins", country: "United Kingdom 🇬🇧", targetBand: "7.5", avatarBg: "bg-purple-600" },
  { name: "Alex Chen", country: "Canada 🇨🇦", targetBand: "8.0", avatarBg: "bg-blue-600" },
  { name: "Maria Garcia", country: "Spain 🇪🇸", targetBand: "7.0", avatarBg: "bg-emerald-600" },
  { name: "Kenji Sato", country: "Japan 🇯🇵", targetBand: "7.5", avatarBg: "bg-indigo-600" }
];

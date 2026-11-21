"use client";

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Volume2, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  BookMarked,
  Lightbulb,
  Bookmark,
  Check,
  Flame,
  ArrowRight,
  ArrowLeft,
  Shuffle,
  Copy,
  BookOpen,
  Award,
  Layers,
  GraduationCap,
  MessageSquareQuote,
  AlertTriangle,
  Zap,
  CheckCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface VocabData {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  bandTarget: string;
  category: "Writing Task 2" | "Speaking Part 3" | "Task 1 Trends" | "Academic Collocations";
  definition: string;
  wordFamily: {
    verb?: string;
    noun?: string;
    adjective?: string;
    adverb?: string;
  };
  collocations: string[];
  synonyms: Array<{ word: string; nuance: string }>;
  antonyms: string[];
  modelEssayContext: {
    topic: string;
    sentence: string;
    highlight: string;
    examinerComment: string;
  };
  speakingContext: {
    prompt: string;
    response: string;
  };
  avoidTrap: {
    wrong: string;
    right: string;
    explanation: string;
  };
  quiz: {
    question: string;
    options: Array<{ text: string; isCorrect: boolean; tag?: string }>;
    explanation: string;
  };
}

interface DailyVocabProps {
  initialVocab?: {
    id?: string;
    word?: string;
    [key: string]: unknown;
  };
  initialWordId?: string;
}

const VOCAB_DATABASE: VocabData[] = [
  {
    id: "v-1",
    word: "Substantiate",
    phonetic: "/səbˈstæn.ʃi.eɪt/",
    partOfSpeech: "verb [transitive]",
    bandTarget: "Band 8.5–9.0 Lexical Resource",
    category: "Writing Task 2",
    definition: "To provide solid factual evidence, empirical statistics, or rigorous validation to prove the truth, legitimacy, or reasonableness of an assertion.",
    wordFamily: {
      verb: "substantiate",
      noun: "substantiation",
      adjective: "substantive / unsubstantiated",
      adverb: "substantively",
    },
    collocations: [
      "substantiate an assertion",
      "empirical data to substantiate",
      "fail to substantiate claims",
      "substantiate findings with evidence",
    ],
    synonyms: [
      { word: "Corroborate", nuance: "Formal evidentiary proof" },
      { word: "Validate", nuance: "Methodological rigor" },
      { word: "Authenticate", nuance: "Verifiable authenticity" },
      { word: "Vindicate", nuance: "Justified after doubt" },
    ],
    antonyms: ["Refute", "Disprove", "Undermine", "Contradict"],
    modelEssayContext: {
      topic: "Higher Education Funding & Research",
      sentence: "In Academic Writing Task 2, candidates must substantiate their arguments with verifiable empirical data rather than relying on unsubstantiated assumptions or anecdotal hearsay.",
      highlight: "substantiate their arguments with verifiable empirical data",
      examinerComment: "Using 'substantiate' in place of generic 'prove' immediately qualifies the discourse for Band 8.5+ Lexical Resource.",
    },
    speakingContext: {
      prompt: "Do you think public funding should be allocated to modern art exhibitions?",
      response: "Honestly, fiscal audits consistently fail to substantiate the assumption that galleries drain tax revenues; rather, they stimulate local tourism exponentially.",
    },
    avoidTrap: {
      wrong: "The author substantiates about why pollution is severe...",
      right: "The author substantiates the severity of urban pollution with recent census statistics.",
      explanation: "'Substantiate' is a transitive verb—never place prepositions like 'about' after it; follow it directly with a direct noun object.",
    },
    quiz: {
      question: "Which of the following creates the most precise Band 8.5+ collocation for an IELTS Task 2 essay?",
      options: [
        { text: "Substantiate an assertion with empirical research", isCorrect: true, tag: "Band 9 Academic" },
        { text: "Substantiate about an opinion with reasons", isCorrect: false, tag: "Preposition Error" },
        { text: "Substantiate quickly without evidence", isCorrect: false, tag: "Contradictory" },
        { text: "Substantiate a conversation casually", isCorrect: false, tag: "Informal Register" },
      ],
      explanation: "'Substantiate an assertion' is an authentic high-register academic collocation that examiners look for when awarding Band 8.5+ for Lexical Resource.",
    },
  },
  {
    id: "v-2",
    word: "Ubiquitous",
    phonetic: "/juːˈbɪk.wə.təs/",
    partOfSpeech: "adjective",
    bandTarget: "Band 8.5–9.0 Lexical Resource",
    category: "Writing Task 2",
    definition: "Present, appearing, or encountered everywhere simultaneously; pervasive across everyday societal infrastructure.",
    wordFamily: {
      noun: "ubiquity / ubiquitousness",
      adjective: "ubiquitous",
      adverb: "ubiquitously",
    },
    collocations: [
      "ubiquitous presence of smartphones",
      "become virtually ubiquitous",
      "ubiquitous across global metropolises",
      "the ubiquity of automated algorithms",
    ],
    synonyms: [
      { word: "Pervasive", nuance: "Spreading through all facets" },
      { word: "Omnipresent", nuance: "Literally present everywhere" },
      { word: "Prevalent", nuance: "Widespread in practice" },
      { word: "Universal", nuance: "Applicable without exception" },
    ],
    antonyms: ["Scarce", "Sparse", "Infrequent", "Isolated"],
    modelEssayContext: {
      topic: "Artificial Intelligence in Modern Society",
      sentence: "Handheld smart devices and algorithmic news feeds have become ubiquitous across all demographics, prompting urgent sociological deliberation regarding juvenile screen dependency.",
      highlight: "have become ubiquitous across all demographics",
      examinerComment: "Replaces pedestrian phrases like 'found everywhere' with an academic adjective that conveys deep societal integration.",
    },
    speakingContext: {
      prompt: "Are bicycles still popular in your hometown?",
      response: "Certainly. Dockless electric bikes are now ubiquitous along central avenues, making short-distance commuting remarkably seamless.",
    },
    avoidTrap: {
      wrong: "Cars are very ubiquitous in my city...",
      right: "Automobiles are ubiquitous throughout contemporary urban hubs.",
      explanation: "'Ubiquitous' is an absolute/strong adjective; avoid weak qualifiers like 'very ubiquitous' or 'more ubiquitous'.",
    },
    quiz: {
      question: "What is the highest-level academic replacement for 'smartphones are seen everywhere nowadays'?",
      options: [
        { text: "Smartphones have become ubiquitous in contemporary daily life", isCorrect: true, tag: "Band 9 Collocation" },
        { text: "Smartphones are very ubiquitous in all places", isCorrect: false, tag: "Redundant Modifier" },
        { text: "Smartphones are heavily spread in society", isCorrect: false, tag: "Awkward Phrasing" },
        { text: "Smartphones are prevalent everywhere at once", isCorrect: false, tag: "Tautology" },
      ],
      explanation: "'Ubiquitous' inherently carries the meaning of being widespread everywhere, eliminating clumsy repetitive expressions like 'in all places'.",
    },
  },
  {
    id: "v-3",
    word: "Pragmatic",
    phonetic: "/præɡˈmæt.ɪk/",
    partOfSpeech: "adjective",
    bandTarget: "Band 8.0–8.5 Lexical Resource",
    category: "Speaking Part 3",
    definition: "Solving dilemmas and formulating policy sensibly and realistically, prioritizing demonstrable outcomes over ideological doctrine.",
    wordFamily: {
      noun: "pragmatism / pragmatist",
      adjective: "pragmatic",
      adverb: "pragmatically",
    },
    collocations: [
      "adopt a pragmatic approach",
      "pragmatic policy framework",
      "pragmatic compromise between stakeholders",
      "demonstrate political pragmatism",
    ],
    synonyms: [
      { word: "Utilitarian", nuance: "Focused on practical usefulness" },
      { word: "Feasible", nuance: "Capable of being carried out" },
      { word: "Expedient", nuance: "Convenient & practical" },
      { word: "Hard-headed", nuance: "Real-world unsentimental" },
    ],
    antonyms: ["Dogmatic", "Idealistic", "Quixotic", "Impractical"],
    modelEssayContext: {
      topic: "Urban Traffic Congestion & Public Transport",
      sentence: "Rather than pursuing astronomically expensive subterranean rail projects, municipal leaders must adopt a pragmatic approach by prioritizing dedicated bus rapid transit lanes.",
      highlight: "must adopt a pragmatic approach by prioritizing",
      examinerComment: "Demonstrates cohesive lexical flow when introducing practical counter-solutions in Task 2 essays.",
    },
    speakingContext: {
      prompt: "How can individuals realistically reduce their carbon footprint?",
      response: "Taking a pragmatic viewpoint is essential; simple behavioral changes like choosing rail over domestic flights produce measurable gains without upending daily livelihoods.",
    },
    avoidTrap: {
      wrong: "He made a practical pragmatic solution...",
      right: "He implemented a pragmatic solution that resolved the budget shortfall.",
      explanation: "'Practical' and 'pragmatic' are near synonyms—never string them together in a pleonasm.",
    },
    quiz: {
      question: "Which stance directly opposes a 'pragmatic' governance philosophy in an IELTS debate?",
      options: [
        { text: "A dogmatic or unyielding ideological stance", isCorrect: true, tag: "Direct Antonym" },
        { text: "A cost-efficient fiscal policy", isCorrect: false, tag: "Pragmatic Element" },
        { text: "An evidence-based initiative", isCorrect: false, tag: "Synonymous Concept" },
        { text: "A step-by-step implementation strategy", isCorrect: false, tag: "Practical Method" },
      ],
      explanation: "'Dogmatic' describes adhering strictly to doctrines without regard to practical realities, making it the antonym of pragmatic.",
    },
  },
  {
    id: "v-4",
    word: "Exacerbate",
    phonetic: "/ɪɡˈzæs.ə.beɪt/",
    partOfSpeech: "verb [transitive]",
    bandTarget: "Band 8.5–9.0 Lexical Resource",
    category: "Writing Task 2",
    definition: "To aggravate, intensify, or make a negative problem, disease, dispute, or undesirable condition substantially worse.",
    wordFamily: {
      verb: "exacerbate",
      noun: "exacerbation",
      adjective: "exacerbated",
    },
    collocations: [
      "exacerbate existing inequalities",
      "inevitably exacerbate the crisis",
      "exacerbate environmental degradation",
      "serve only to exacerbate tensions",
    ],
    synonyms: [
      { word: "Aggravate", nuance: "Make heavier or more annoying" },
      { word: "Intensify", nuance: "Increase in severity" },
      { word: "Compound", nuance: "Add an extra layer of difficulty" },
      { word: "Inflame", nuance: "Incite emotional volatility" },
    ],
    antonyms: ["Ameliorate", "Mitigate", "Alleviate", "Assuage"],
    modelEssayContext: {
      topic: "Rural-to-Urban Migration & Housing Shortages",
      sentence: "Unregulated commercial rezoning without proportional municipal investment inevitably exacerbates the affordable housing deficit facing underprivileged families.",
      highlight: "inevitably exacerbates the affordable housing deficit",
      examinerComment: "'Exacerbates the deficit' shows excellent grasp of topic-specific collocations required for Band 9 Writing Task 2.",
    },
    speakingContext: {
      prompt: "What happens when schools cut funding for physical education?",
      response: "Such short-sighted measures inevitably exacerbate childhood obesity and place tremendous downstream burdens on healthcare facilities.",
    },
    avoidTrap: {
      wrong: "This policy will exacerbate positive results...",
      right: "This policy will exacerbate socioeconomic disparities.",
      explanation: "'Exacerbate' ONLY applies to negative phenomena, crises, illnesses, and conflicts—never to positive or neutral conditions.",
    },
    quiz: {
      question: "Which sentence accurately utilizes 'exacerbate' in formal academic English?",
      options: [
        { text: "Rapid urban expansion without green spaces exacerbates respiratory illnesses", isCorrect: true, tag: "Correct Usage" },
        { text: "Technological advancements exacerbate student productivity dramatically", isCorrect: false, tag: "Incorrect Negative Connotation" },
        { text: "The treaty exacerbated peace agreements between nations", isCorrect: false, tag: "Contradictory Context" },
        { text: "The new medicine exacerbated his recovery process", isCorrect: false, tag: "Wrong Semantic Direction" },
      ],
      explanation: "'Exacerbate' exclusively describes worsening an adverse situation. Respiratory illness is a negative condition, so its usage here is flawless.",
    },
  },
  {
    id: "v-5",
    word: "Mitigate",
    phonetic: "/ˈmɪt.ɪ.ɡeɪt/",
    partOfSpeech: "verb [transitive]",
    bandTarget: "Band 8.0–8.5 Lexical Resource",
    category: "Academic Collocations",
    definition: "To moderate, reduce, or lessen the gravity, harshness, painfulness, or catastrophic repercussions of an adverse occurrence.",
    wordFamily: {
      verb: "mitigate",
      noun: "mitigation",
      adjective: "mitigative / unmitigated",
    },
    collocations: [
      "mitigate the adverse effects",
      "mitigate climate risks",
      "comprehensive mitigation strategies",
      "mitigate severe financial losses",
    ],
    synonyms: [
      { word: "Alleviate", nuance: "Lighten suffering or discomfort" },
      { word: "Attenuate", nuance: "Weaken physical force or severity" },
      { word: "Diminish", nuance: "Reduce in size or magnitude" },
      { word: "Palliate", nuance: "Relieve symptoms without cure" },
    ],
    antonyms: ["Exacerbate", "Amplify", "Escalate", "Intensify"],
    modelEssayContext: {
      topic: "Global Warming & Carbon Emission Taxes",
      sentence: "Accelerating the global transition toward decentralized solar and wind infrastructure is indispensable to mitigate the irreversible impacts of anthropogenic climate change.",
      highlight: "indispensable to mitigate the irreversible impacts",
      examinerComment: "Pairs cleanly with 'impacts' and 'risks', forming an authoritative academic tone.",
    },
    speakingContext: {
      prompt: "Can noise-canceling headphones help workers in open offices?",
      response: "Undoubtedly. While they cannot eliminate conversational distractions entirely, they do mitigate ambient background disturbances sufficiently for concentrated analysis.",
    },
    avoidTrap: {
      wrong: "The team mitigated against the problem...",
      right: "The team mitigated the problem through preventative measures.",
      explanation: "Do not confuse 'mitigate' (transitive: 'mitigate X') with 'militate against' (an entirely different idiom meaning 'to act as a weight against').",
    },
    quiz: {
      question: "Which phrase represents an authentic IELTS collocation with 'mitigate'?",
      options: [
        { text: "Mitigate the catastrophic repercussions of extreme weather", isCorrect: true, tag: "Band 9 Collocation" },
        { text: "Mitigate against the success of students", isCorrect: false, tag: "Confusion with Militate" },
        { text: "Mitigate the happiness of the audience", isCorrect: false, tag: "Illogical Valence" },
        { text: "Mitigate easily without planning", isCorrect: false, tag: "Incomplete Transitive" },
      ],
      explanation: "'Mitigate repercussions/impacts/consequences' is a staple academic collocation that examiners love in IELTS Writing Task 2.",
    },
  },
  {
    id: "v-6",
    word: "Juxtaposition",
    phonetic: "/ˌdʒʌk.stə.pəˈzɪʃ.ən/",
    partOfSpeech: "noun",
    bandTarget: "Band 9.0 Lexical Resource",
    category: "Writing Task 2",
    definition: "The deliberate placement of two contrasting elements, concepts, or images side-by-side to highlight comparisons or paradoxes.",
    wordFamily: {
      verb: "juxtapose",
      noun: "juxtaposition",
      adjective: "juxtaposed",
    },
    collocations: [
      "stark juxtaposition of wealth and poverty",
      "jarring juxtaposition of old and new",
      "revealing juxtaposition",
      "juxtapose contemporary architecture with heritage",
    ],
    synonyms: [
      { word: "Contrast", nuance: "General divergence" },
      { word: "Collocation", nuance: "Placement side-by-side" },
      { word: "Antithesis", nuance: "Direct structural opposite" },
      { word: "Dichotomy", nuance: "Division into two opposing parts" },
    ],
    antonyms: ["Homogeneity", "Uniformity", "Conformity", "Similarity"],
    modelEssayContext: {
      topic: "Economic Disparity in Modern Megacities",
      sentence: "The poignant juxtaposition of lavish gated skyscrapers directly overlooking impoverished informal settlements exemplifies the deepening economic chasm within developing metropolises.",
      highlight: "poignant juxtaposition of lavish gated skyscrapers directly overlooking",
      examinerComment: "Band 9 Lexical Resource mark awarded for effortless deployment of sophisticated noun phrase architecture.",
    },
    speakingContext: {
      prompt: "What do you like about the architecture in your capital city?",
      response: "I find the juxtaposition of classical 19th-century brick facades and sleek modern glass high-rises visually breathtaking.",
    },
    avoidTrap: {
      wrong: "The juxtaposition of two identical houses...",
      right: "The juxtaposition of historical temples and neon skyscrapers...",
      explanation: "'Juxtaposition' implies contrasting or paradoxical elements—never use it to describe two items that are nearly identical.",
    },
    quiz: {
      question: "In IELTS Speaking Part 3, how should a candidate use 'juxtaposition' to describe contrasting urban developments?",
      options: [
        { text: "To emphasize the stark architectural contrast between ancient temples and modern skyscrapers", isCorrect: true, tag: "Perfect Contrast" },
        { text: "To describe two identical residential apartment complexes", isCorrect: false, tag: "Lack of Contrast" },
        { text: "To complain about traffic signals malfunctioning", isCorrect: false, tag: "Irrelevant Concept" },
        { text: "To replace the word 'construction' in general", isCorrect: false, tag: "Semantic Confusion" },
      ],
      explanation: "'Juxtaposition' highlights comparative contrasts placed alongside each other.",
    },
  },
  {
    id: "v-7",
    word: "Disproportionate",
    phonetic: "/ˌdɪs.prəˈpɔː.ʃən.ət/",
    partOfSpeech: "adjective",
    bandTarget: "Band 8.5–9.0 Lexical Resource",
    category: "Task 1 Trends",
    definition: "Too large or too small in relation to something else; lacking proper proportion, balance, or parity.",
    wordFamily: {
      noun: "disproportion",
      adjective: "disproportionate",
      adverb: "disproportionately",
    },
    collocations: [
      "bear a disproportionate burden",
      "disproportionate allocation of resources",
      "disproportionately affected demographic",
      "disproportionate share of expenditure",
    ],
    synonyms: [
      { word: "Inordinate", nuance: "Exceeding reasonable limits" },
      { word: "Asymmetrical", nuance: "Lacking geometric balance" },
      { word: "Unequal", nuance: "Basic unevenness" },
      { word: "Lopsided", nuance: "Informal, heavily weighted on one side" },
    ],
    antonyms: ["Commensurate", "Proportionate", "Equitable", "Balanced"],
    modelEssayContext: {
      topic: "Academic Task 1 Data Analysis & Task 2 Equity",
      sentence: "Low-income households allocate a disproportionate share of their disposable income toward basic energy expenditures, leaving negligible capital for tertiary education.",
      highlight: "allocate a disproportionate share of their disposable income",
      examinerComment: "Essential for Task 1 high-band overviews and Task 2 socioeconomic balance paragraphs.",
    },
    speakingContext: {
      prompt: "Do younger generations suffer more from inflation?",
      response: "Arguably yes, since first-time home buyers shoulder a disproportionate financial strain given real estate inflation versus median entry-level wages.",
    },
    avoidTrap: {
      wrong: "The graph shows disproportionate amounts without comparison...",
      right: "Female enrollment in STEM faculties was disproportionately low compared to humanities.",
      explanation: "'Disproportionate' always requires an explicit or implicit baseline comparison to establish lack of parity.",
    },
    quiz: {
      question: "Which adverbial phrase is indispensable for describing a group heavily overrepresented in IELTS Academic Task 1?",
      options: [
        { text: "Accounted for a disproportionately large percentage of the total budget", isCorrect: true, tag: "Band 9 Task 1 Collocation" },
        { text: "Showed a very unequal number casually", isCorrect: false, tag: "Informal / Imprecise" },
        { text: "Stayed disproportionate without changing", isCorrect: false, tag: "Grammatically Awkward" },
        { text: "Had a proportionate difference in all sectors", isCorrect: false, tag: "Contradictory" },
      ],
      explanation: "'Accounted for a disproportionately large/small percentage' is the gold standard Task 1 lexical benchmark.",
    },
  },
  {
    id: "v-8",
    word: "Proliferation",
    phonetic: "/prəˌlɪf.əˈreɪ.ʃən/",
    partOfSpeech: "noun",
    bandTarget: "Band 8.5–9.0 Lexical Resource",
    category: "Writing Task 2",
    definition: "Rapid reproduction, explosive multiplication, or sudden widespread increase in number or quantity.",
    wordFamily: {
      verb: "proliferate",
      noun: "proliferation",
      adjective: "proliferative",
    },
    collocations: [
      "rapid proliferation of misinformation",
      "witness a proliferation of streaming platforms",
      "nuclear non-proliferation treaty",
      "the proliferation of fast-food franchises",
    ],
    synonyms: [
      { word: "Surge", nuance: "Sudden upward rush" },
      { word: "Mushrooming", nuance: "Sprouting everywhere overnight" },
      { word: "Escalation", nuance: "Rising upward in intensity" },
      { word: "Burgeoning", nuance: "Growing healthily and quickly" },
    ],
    antonyms: ["Decline", "Depletion", "Stagnation", "Contraction"],
    modelEssayContext: {
      topic: "Social Media & Journalistic Standards",
      sentence: "The unbridled proliferation of unchecked digital blogs has eroded public trust in legacy journalism, intensifying political polarization worldwide.",
      highlight: "The unbridled proliferation of unchecked digital blogs",
      examinerComment: "'Unbridled proliferation' represents high-tier collocated nominalization that native examiners immediately recognize.",
    },
    speakingContext: {
      prompt: "Have dining habits changed in your country recently?",
      response: "Dramatically so; there has been a remarkable proliferation of specialized organic vegan bistros throughout residential suburbs.",
    },
    avoidTrap: {
      wrong: "The proliferation decreased gradually over the decade...",
      right: "The proliferation of electric vehicles accelerated across Scandinavia.",
      explanation: "'Proliferation' denotes the actual act of expanding or multiplying rapidly, so saying it 'decreased gradually' is contradictory; use 'decline' instead.",
    },
    quiz: {
      question: "How can you upgrade 'There are many new fast-food chains opening everywhere' in IELTS Task 2?",
      options: [
        { text: "The alarming proliferation of fast-food outlets has intensified public health crises", isCorrect: true, tag: "Band 9 Academic Upgrade" },
        { text: "Fast-food shops proliferate themselves everywhere around town", isCorrect: false, tag: "Incorrect Reflexive Verb" },
        { text: "A massive proliferation of customers are eating fast foods", isCorrect: false, tag: "Misapplied Subject" },
        { text: "Fast-food proliferation is appearing very high", isCorrect: false, tag: "Clumsy Structure" },
      ],
      explanation: "'The proliferation of [noun]' functions as an elegant subject noun phrase that sets up an academic causal argument.",
    },
  },
];

const CATEGORIES = [
  "All Words",
  "Writing Task 2",
  "Speaking Part 3",
  "Task 1 Trends",
  "Academic Collocations"
] as const;

export function DailyVocabChallenge({ initialVocab }: DailyVocabProps) {
  const initialMatchingId = initialVocab?.id 
    || (initialVocab?.word ? VOCAB_DATABASE.find(v => v.word.toLowerCase() === initialVocab.word?.toLowerCase())?.id : undefined)
    || VOCAB_DATABASE[0].id;

  const [selectedCategory, setSelectedCategory] = useState<string>("All Words");
  const [activeWordId, setActiveWordId] = useState<string>(initialMatchingId);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(["v-1"]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"writing" | "speaking" | "trap">("writing");
  const [xpGained, setXpGained] = useState(0);

  // Filter words by category
  const filteredWords = VOCAB_DATABASE.filter(word => {
    if (selectedCategory === "All Words") return true;
    return word.category === selectedCategory;
  });

  // Safe current word
  const currentWord = filteredWords.find(w => w.id === activeWordId) 
    || filteredWords[0] 
    || VOCAB_DATABASE[0];

  const currentIndex = filteredWords.findIndex(w => w.id === currentWord.id);
  const isBookmarked = bookmarkedIds.includes(currentWord.id);

  // Reset quiz on word change
  const selectWord = (wordId: string) => {
    setActiveWordId(wordId);
    setSelectedOption(null);
    setHasSubmitted(false);
    setActiveTab("writing");
  };

  const handleNextWord = () => {
    if (filteredWords.length === 0) return;
    const nextIdx = (currentIndex + 1) % filteredWords.length;
    selectWord(filteredWords[nextIdx].id);
  };

  const handlePrevWord = () => {
    if (filteredWords.length === 0) return;
    const prevIdx = (currentIndex - 1 + filteredWords.length) % filteredWords.length;
    selectWord(filteredWords[prevIdx].id);
  };

  const handleShuffleWord = () => {
    if (filteredWords.length <= 1) return;
    const remaining = filteredWords.filter(w => w.id !== currentWord.id);
    const randomWord = remaining[Math.floor(Math.random() * remaining.length)];
    selectWord(randomWord.id);
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleCopy = (text: string, key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const handlePronounce = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(currentWord.word);
      utterance.lang = "en-GB";
      utterance.rate = 0.85;

      // Try British accent voice if available
      const voices = window.speechSynthesis.getVoices();
      const britishVoice = voices.find(v => v.lang.includes("en-GB") || v.name.includes("British") || v.name.includes("UK"));
      if (britishVoice) {
        utterance.voice = britishVoice;
      }

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSelectQuiz = (idx: number) => {
    if (hasSubmitted) return;
    setSelectedOption(idx);
    setHasSubmitted(true);
    if (currentWord.quiz.options[idx]?.isCorrect) {
      setXpGained(prev => prev + 20);
    }
  };

  const isQuizCorrect = selectedOption !== null && currentWord.quiz.options[selectedOption]?.isCorrect;

  return (
    <section 
      aria-label="Daily Vocabulary Challenge" 
      className="w-full relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-[#111726]/95 backdrop-blur-xl shadow-[0_10px_35px_-5px_rgba(15,23,42,0.06),0_2px_8px_-2px_rgba(15,23,42,0.04)] transition-all duration-300"
    >
      {/* Decorative subtle background ambient lighting */}
      <div className="absolute top-0 right-1/4 -translate-y-1/2 w-96 h-96 bg-primary/5 dark:bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 translate-y-1/2 w-80 h-80 bg-purple-500/5 dark:bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Command Bar & Global Controls */}
      <div className="relative border-b border-slate-100 dark:border-slate-800/80 p-5 sm:p-6 lg:px-8 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Header Title & Description */}
          <div className="flex items-start gap-4">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#3572C6] via-[#3572C6] to-[#0F294A] text-white flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
              <BookMarked className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  Daily Band 8.5–9.0 Lexical Resource Studio
                </h2>
                <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/80 font-bold text-xs gap-1 py-0.5 px-2.5 rounded-full">
                  <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> 5-Day Vocab Streak
                </Badge>
                {xpGained > 0 && (
                  <Badge className="bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800 text-xs font-bold gap-1 px-2.5 py-0.5 rounded-full animate-bounce">
                    <Sparkles className="w-3 h-3 text-amber-500" /> +{xpGained} XP Earned Today
                  </Badge>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                Active recall drills, British RP phonetics, authentic Cambridge collocations & examiner model usage to elevate your IELTS Lexical score.
              </p>
            </div>
          </div>

          {/* Action Tools: Wordbook, Progress Indicator & Word Stepper */}
          <div className="flex items-center gap-2.5 flex-wrap self-start lg:self-center">
            {/* Wordbook Bookmark Button */}
            <button
              onClick={() => toggleBookmark(currentWord.id)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 ${
                isBookmarked
                  ? "bg-amber-50/90 text-amber-700 border-amber-300 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-700 shadow-xs"
                  : "bg-white dark:bg-slate-800/70 border-slate-200/90 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
              title={isBookmarked ? "Remove from Saved Wordbook" : "Save to Personal Wordbook"}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-amber-500 text-amber-500" : ""}`} />
              <span>{isBookmarked ? "Word Saved" : "Save Word"}</span>
              <span className="ml-0.5 text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold">
                {bookmarkedIds.length}
              </span>
            </button>

            {/* Quick Word Shuffle */}
            <button
              onClick={handleShuffleWord}
              className="p-2 sm:px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:text-primary hover:border-primary/50 transition-all text-xs font-bold flex items-center gap-1.5"
              title="Shuffle a random word"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Shuffle</span>
            </button>

            {/* Word Stepper Nav */}
            <div className="flex items-center bg-white dark:bg-slate-800/70 border border-slate-200/90 dark:border-slate-700 rounded-xl p-1 gap-1">
              <button
                onClick={handlePrevWord}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 disabled:opacity-40 transition-colors"
                title="Previous word"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono font-bold px-2 text-slate-800 dark:text-slate-200">
                {currentIndex + 1} / {filteredWords.length}
              </span>
              <button
                onClick={handleNextWord}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 disabled:opacity-40 transition-colors"
                title="Next word"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Pills & Mini Progress Rail */}
        <div className="mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1 shrink-0">
              Domains:
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  // Auto-select first in new category
                  const matching = VOCAB_DATABASE.filter(w => cat === "All Words" ? true : w.category === cat);
                  if (matching.length > 0) {
                    selectWord(matching[0].id);
                  }
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all shrink-0 ${
                  selectedCategory === cat
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                    : "bg-slate-100/80 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Vocabulary Pool: <strong>{VOCAB_DATABASE.length} words</strong></span>
            <span>•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">100% Academic Band 8.5+</span>
          </div>
        </div>
      </div>

      {/* Main Full-Width 3-Column Studio Grid */}
      <div className="p-5 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* ============================================================== */}
        {/* COLUMN 1 (4/12 cols): Word Profile, Phonetics, Audio & Forms  */}
        {/* ============================================================== */}
        <div className="lg:col-span-4 space-y-5">
          {/* Hero Word Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-slate-50/80 to-white dark:from-slate-900/60 dark:to-slate-900/20 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge variant="outline" className="text-[11px] font-bold text-primary bg-primary/10 border-primary/25 rounded-md px-2 py-0.5 mb-2">
                  {currentWord.category}
                </Badge>
                <h3 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight font-serif">
                  {currentWord.word}
                </h3>
              </div>

              {/* British Pronunciation Button with Animated Soundwave Bars */}
              <button
                onClick={handlePronounce}
                className={`group relative p-3 rounded-2xl border transition-all flex flex-col items-center justify-center shrink-0 ${
                  isSpeaking
                    ? "bg-primary text-white border-primary shadow-md shadow-primary/25 scale-105"
                    : "bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-primary hover:border-primary/50 hover:bg-primary/5"
                }`}
                title="Listen to British English Pronunciation"
                aria-label="Listen pronunciation"
              >
                <div className="flex items-center gap-1.5">
                  <Volume2 className={`w-5 h-5 ${isSpeaking ? "animate-pulse" : "group-hover:scale-110 transition-transform"}`} />
                  {isSpeaking && (
                    <div className="flex items-end gap-0.5 h-4">
                      <span className="w-1 bg-white rounded-full animate-bounce [animation-delay:0.1s] h-3"></span>
                      <span className="w-1 bg-white rounded-full animate-bounce [animation-delay:0.3s] h-4"></span>
                      <span className="w-1 bg-white rounded-full animate-bounce [animation-delay:0.2s] h-2"></span>
                    </div>
                  )}
                </div>
                <span className="text-[10px] font-bold mt-1 tracking-tight">
                  {isSpeaking ? "Playing" : "UK RP"}
                </span>
              </button>
            </div>

            {/* Phonetics & Grammatical Class */}
            <div className="flex items-center gap-2.5 text-xs">
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold font-mono">
                {currentWord.phonetic}
              </span>
              <span className="text-slate-400">•</span>
              <span className="italic text-primary font-semibold">
                {currentWord.partOfSpeech}
              </span>
            </div>

            {/* Authoritative Definition */}
            <p className="text-sm text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
              {currentWord.definition}
            </p>

            {/* Target Band Pill */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-semibold">Lexical Rating:</span>
              <Badge className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-[11px] shadow-xs">
                {currentWord.bandTarget}
              </Badge>
            </div>
          </div>

          {/* Morphological Word Family (Band 8.5 requirement) */}
          <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Layers className="w-3.5 h-3.5 text-indigo-500" />
              <span>Morphological Word Family</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              {currentWord.wordFamily.verb && (
                <div className="p-2 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Verb</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{currentWord.wordFamily.verb}</span>
                </div>
              )}
              {currentWord.wordFamily.noun && (
                <div className="p-2 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Noun</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{currentWord.wordFamily.noun}</span>
                </div>
              )}
              {currentWord.wordFamily.adjective && (
                <div className="p-2 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Adjective</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{currentWord.wordFamily.adjective}</span>
                </div>
              )}
              {currentWord.wordFamily.adverb && (
                <div className="p-2 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Adverb</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{currentWord.wordFamily.adverb}</span>
                </div>
              )}
            </div>
          </div>

          {/* Key Collocations (Click to Copy) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Examiner Collocations:
              </span>
              <span className="text-[10px] text-slate-400">Click to copy</span>
            </div>

            <div className="space-y-1.5">
              {currentWord.collocations.map((colloc, idx) => {
                const key = `colloc-${idx}`;
                const isCopied = copiedKey === key;
                return (
                  <button
                    key={idx}
                    onClick={() => handleCopy(colloc, key)}
                    className="w-full text-left p-2.5 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 hover:border-primary/50 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-all flex items-center justify-between group shadow-2xs"
                  >
                    <span className="group-hover:text-primary transition-colors pr-2 truncate">
                      • {colloc}
                    </span>
                    {isCopied ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                        <CheckCheck className="w-3.5 h-3.5" /> Copied
                      </span>
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary shrink-0 opacity-60 group-hover:opacity-100 transition-opacity" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* COLUMN 2 (4/12 cols): Authentic Context, Synonyms & Traps     */}
        {/* ============================================================== */}
        <div className="lg:col-span-4 space-y-5">
          {/* Tab Selector: Model Essay | Speaking Response | Common Trap */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 gap-1 text-xs font-bold">
            <button
              onClick={() => setActiveTab("writing")}
              className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "writing"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Task 2 Essay</span>
            </button>
            <button
              onClick={() => setActiveTab("speaking")}
              className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "speaking"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <MessageSquareQuote className="w-3.5 h-3.5" />
              <span>Speaking P3</span>
            </button>
            <button
              onClick={() => setActiveTab("trap")}
              className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "trap"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>Avoid Trap</span>
            </button>
          </div>

          {/* Context Tab 1: Task 2 Model Essay Paragraph */}
          {activeTab === "writing" && (
            <div className="p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-xs animate-in fade-in-50 duration-200">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4" />
                  Band 9 Essay Context
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  Topic: {currentWord.modelEssayContext.topic}
                </span>
              </div>

              <blockquote className="p-4 rounded-xl bg-white dark:bg-slate-800/70 border-l-4 border-indigo-500 text-slate-800 dark:text-slate-200 text-xs sm:text-sm leading-relaxed italic shadow-2xs">
                &ldquo;{currentWord.modelEssayContext.sentence}&rdquo;
              </blockquote>

              <div className="flex items-start gap-2 pt-1 text-xs text-slate-600 dark:text-slate-400">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed">
                  <strong className="text-slate-800 dark:text-slate-200">Examiner Commentary: </strong>
                  {currentWord.modelEssayContext.examinerComment}
                </p>
              </div>
            </div>
          )}

          {/* Context Tab 2: Speaking Part 3 Conversational Usage */}
          {activeTab === "speaking" && (
            <div className="p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-xs animate-in fade-in-50 duration-200">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquareQuote className="w-4 h-4" />
                  Speaking Part 3 Model Answer
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  Natural Delivery
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Examiner Prompt:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">&ldquo;{currentWord.speakingContext.prompt}&rdquo;</span>
                </div>
                <div className="p-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-900/60 text-purple-950 dark:text-purple-200 leading-relaxed font-medium">
                  &ldquo;{currentWord.speakingContext.response}&rdquo;
                </div>
              </div>
            </div>
          )}

          {/* Context Tab 3: Common Low-Band Mistake & Avoid Trap */}
          {activeTab === "trap" && (
            <div className="p-5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 space-y-3 shadow-xs animate-in fade-in-50 duration-200">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Avoid This Lexical Trap:</span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-white/90 dark:bg-slate-900/80 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold text-rose-600 uppercase block">Common Mistake (Band 6.0):</span>
                    <span className="text-slate-700 dark:text-slate-300 font-mono text-[11px]">{currentWord.avoidTrap.wrong}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-white/90 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-900/50 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase block">Band 8.5+ Precision Upgrade:</span>
                    <span className="text-slate-800 dark:text-slate-200 font-mono text-[11px] font-bold">{currentWord.avoidTrap.right}</span>
                  </div>
                </div>

                <p className="text-[11px] text-amber-900/80 dark:text-amber-300/80 pt-1 leading-relaxed">
                  {currentWord.avoidTrap.explanation}
                </p>
              </div>
            </div>
          )}

          {/* High-Band Synonyms Matrix with Nuances */}
          <div className="space-y-2">
            <span className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] block">
              High-Band Synonyms & Nuance Matrix:
            </span>

            <div className="grid grid-cols-2 gap-2">
              {currentWord.synonyms.map((item, idx) => {
                const key = `syn-${idx}`;
                const isCopied = copiedKey === key;
                return (
                  <button
                    key={idx}
                    onClick={() => handleCopy(item.word, key)}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 hover:border-primary/50 text-left transition-all group shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                        {item.word}
                      </span>
                      {isCopied ? (
                        <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-300 group-hover:text-primary shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5 truncate">
                      {item.nuance}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Antonyms Chips */}
          <div className="pt-1 flex items-center gap-2 text-xs flex-wrap">
            <span className="text-slate-400 text-[11px] font-bold uppercase">Antonyms:</span>
            {currentWord.antonyms.map((ant, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 text-[11px] font-medium"
              >
                {ant}
              </span>
            ))}
          </div>
        </div>

        {/* ============================================================== */}
        {/* COLUMN 3 (4/12 cols): Interactive Active Recall Drill & XP    */}
        {/* ============================================================== */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 dark:from-slate-900/60 dark:via-slate-900/30 dark:to-indigo-950/20 border border-slate-200/90 dark:border-slate-800 space-y-4 shadow-xs">
          
          {/* Header & XP Badge */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                Active Recall Drill
              </span>
            </div>
            <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/80 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800 shadow-2xs">
              <Sparkles className="w-3 h-3 text-amber-500" /> +20 Vocab XP
            </span>
          </div>

          {/* Quiz Question */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 shadow-2xs">
            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
              {currentWord.quiz.question}
            </p>
          </div>

          {/* Multiple Choice Options */}
          <div className="space-y-2">
            {currentWord.quiz.options.map((opt, idx) => {
              const isChosen = selectedOption === idx;
              const optionLetter = String.fromCharCode(65 + idx);

              let btnStyle = "bg-white dark:bg-slate-800/80 border-slate-200/90 dark:border-slate-700 hover:border-primary/60 text-slate-900 dark:text-white shadow-2xs";

              if (hasSubmitted) {
                if (opt.isCorrect) {
                  btnStyle = "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold shadow-xs";
                } else if (isChosen && !opt.isCorrect) {
                  btnStyle = "bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200";
                } else {
                  btnStyle = "opacity-50 bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectQuiz(idx)}
                  disabled={hasSubmitted}
                  className={`w-full p-3 rounded-xl border text-xs text-left font-semibold transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      isChosen ? "bg-primary text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                    }`}>
                      {optionLetter}
                    </span>
                    <span className="truncate">{opt.text}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {opt.tag && !hasSubmitted && (
                      <span className="text-[9px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                        {opt.tag}
                      </span>
                    )}
                    {hasSubmitted && opt.isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    {hasSubmitted && isChosen && !opt.isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Feedback & Detailed Rationale */}
          {hasSubmitted && (
            <div className={`p-4 rounded-xl border text-xs space-y-2.5 transition-all duration-300 animate-in fade-in-50 ${
              isQuizCorrect
                ? "bg-emerald-50/90 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 shadow-sm"
                : "bg-rose-50/90 border-rose-300 dark:bg-rose-950/40 dark:border-rose-800 text-rose-950 dark:text-rose-200 shadow-sm"
            }`}>
              <div className="font-bold flex items-center gap-1.5 text-xs">
                {isQuizCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Brilliant! Band 9 Lexical Recall confirmed. (+20 XP)</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Review the examiner distinction below:</span>
                  </>
                )}
              </div>

              <p className="text-[11px] leading-relaxed opacity-95">
                {currentWord.quiz.explanation}
              </p>

              <div className="pt-2 flex items-center justify-between border-t border-slate-200/50 dark:border-slate-700/50">
                <button
                  onClick={() => toggleBookmark(currentWord.id)}
                  className="text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-primary flex items-center gap-1"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-amber-500 text-amber-500" : ""}`} />
                  {isBookmarked ? "Saved in Flashcards" : "Save for Review"}
                </button>

                <Button
                  size="sm"
                  onClick={handleNextWord}
                  className="h-8 px-3 text-xs font-bold rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:bg-slate-800"
                >
                  Next Word <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Quick Mastery Footer Stats */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Memorization State:</span>
            <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              {hasSubmitted && isQuizCorrect ? "Mastered (+1)" : "Learning"}
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}

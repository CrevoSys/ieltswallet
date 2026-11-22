"use client";

import React, { useState } from "react";
import Link from "next/link";
import {  
  Volume2, 
  CheckCircle2, 
  XCircle,  
  Bookmark,
  Check,
  ArrowRight,
  ArrowLeft,
  Shuffle,
} from "lucide-react";
import { dashCard } from "./card";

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


export function DailyVocabChallenge({ initialVocab }: DailyVocabProps) {
  const initialMatchingId = initialVocab?.id 
    || (initialVocab?.word ? VOCAB_DATABASE.find(v => v.word.toLowerCase() === initialVocab.word?.toLowerCase())?.id : undefined)
    || VOCAB_DATABASE[0].id;

  const [activeWordId, setActiveWordId] = useState<string>(initialMatchingId);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(["v-1"]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [xpGained, setXpGained] = useState(0);

  const filteredWords = VOCAB_DATABASE;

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

  const label = "text-xs font-medium text-slate-500 dark:text-slate-400";
  const iconBtn =
    "w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors";

  return (
    <section aria-label="Word of the day" className={`${dashCard} w-full`}>
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6 pt-5 sm:pt-6">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Word of the day</h2>
          <Link href="/dashboard/vocab" className="text-xs font-semibold text-primary hover:underline">
            Today&apos;s 10 words &amp; full list →
          </Link>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => toggleBookmark(currentWord.id)}
            className={iconBtn}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? "Remove from saved words" : "Save word"}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-amber-500 text-amber-500" : ""}`} />
          </button>
          <button onClick={handleShuffleWord} className={iconBtn} aria-label="Random word">
            <Shuffle className="w-4 h-4" />
          </button>
          <button onClick={handlePrevWord} className={iconBtn} aria-label="Previous word">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-slate-500 tabular-nums w-9 text-center">
            {currentIndex + 1}/{filteredWords.length}
          </span>
          <button onClick={handleNextWord} className={iconBtn} aria-label="Next word">
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 lg:divide-x divide-slate-100 dark:divide-white/[0.06]">
        {/* The word */}
        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-[34px] leading-tight font-semibold tracking-tight font-serif text-slate-900 dark:text-white break-words">
                {currentWord.word}
              </h3>
              <div className="text-sm text-slate-500 dark:text-slate-400">
                <span className="font-mono">{currentWord.phonetic}</span> · <span className="italic">{currentWord.partOfSpeech.split(" ")[0]}</span>
              </div>
            </div>
            <button
              onClick={handlePronounce}
              aria-label="Play British pronunciation"
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-95 ${
                isSpeaking ? "bg-primary text-white" : "bg-primary/10 text-primary hover:bg-primary/15"
              }`}
            >
              <Volume2 className={`w-5 h-5 ${isSpeaking ? "animate-pulse" : ""}`} />
            </button>
          </div>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{currentWord.definition}</p>
        </div>

        {/* Example and synonyms */}
        <div className="p-5 sm:p-6 space-y-5 border-t lg:border-t-0 border-slate-100 dark:border-white/[0.06]">
          <div className="space-y-2">
            <div className={label}>Example</div>
            <blockquote className="pl-4 border-l-2 border-primary text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {currentWord.modelEssayContext.sentence}
            </blockquote>
          </div>
          <div className="space-y-2">
            <div className={label}>Synonyms</div>
            <div className="flex flex-wrap gap-2">
              {currentWord.synonyms.map((item, idx) => {
                const key = `syn-${idx}`;
                return (
                  <button
                    key={idx}
                    onClick={() => handleCopy(item.word, key)}
                    title="Copy"
                    className="h-8 px-3 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-sm text-slate-700 dark:text-slate-200 hover:bg-primary/10 hover:text-primary transition-colors inline-flex items-center gap-1.5"
                  >
                    {item.word}
                    {copiedKey === key && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick check */}
        <div className="p-5 sm:p-6 space-y-3 border-t lg:border-t-0 border-slate-100 dark:border-white/[0.06]">
          <div className="flex items-center justify-between">
            <div className={label}>Quick check</div>
            {xpGained > 0 && <span className="text-xs text-amber-600 dark:text-amber-400">+{xpGained} XP</span>}
          </div>
          <p className="text-sm font-medium leading-snug text-slate-900 dark:text-white">{currentWord.quiz.question}</p>

          <div className="space-y-2">
            {currentWord.quiz.options.map((opt, idx) => {
              const isChosen = selectedOption === idx;
              let style =
                "border-slate-200/70 dark:border-white/[0.08] hover:border-primary/50 hover:bg-primary/[0.03] text-slate-800 dark:text-slate-200";
              if (hasSubmitted) {
                if (opt.isCorrect) style = "border-emerald-500/60 bg-emerald-500/[0.06] text-slate-900 dark:text-white";
                else if (isChosen) style = "border-rose-500/60 bg-rose-500/[0.06] text-slate-900 dark:text-white";
                else style = "border-slate-200/70 dark:border-white/[0.06] text-slate-400 opacity-60";
              }
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectQuiz(idx)}
                  disabled={hasSubmitted}
                  className={`w-full min-h-11 px-3 py-2.5 rounded-xl border text-sm text-left transition-colors flex items-center gap-3 ${style}`}
                >
                  <span className="flex-1 min-w-0">{opt.text}</span>
                  {hasSubmitted && opt.isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  {hasSubmitted && isChosen && !opt.isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {hasSubmitted && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <p className={`text-sm font-medium ${isQuizCorrect ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
                {isQuizCorrect ? "Correct" : "Not quite"}
              </p>
              <button
                onClick={handleNextWord}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-primary hover:bg-primary/90 active:scale-[0.98] text-white text-sm font-semibold transition-all"
              >
                Next word <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

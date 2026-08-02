export interface VapiTranscriptMessage {
  role: 'assistant' | 'user' | 'system';
  transcript: string;
  timestamp?: number;
}

export interface SpeakingEvaluationResult {
  overallBand: number;
  fluencyScore: number;
  lexicalScore: number;
  grammarScore: number;
  pronunciationScore: number;
  fluencyFeedback: string;
  lexicalFeedback: string;
  grammarFeedback: string;
  pronunciationFeedback: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  sampleCorrections: Array<{
    original: string;
    corrected: string;
    reason: string;
  }>;
}

export const DEFAULT_EXAMINER = {
  name: "Emma",
  title: "Official IELTS Speaking Examiner",
  bio: "AI Voice Examiner Simulation Engine • Real-time Band 9 Assessment",
  avatarBg: "bg-gradient-primary"
};

export const DEFAULT_QUESTION_LIST = `
Part 1 Questions:
1. Could you tell me your full name and where you are from?
2. Do you work or are you a student? What do you find most interesting about it?
3. How do you usually like to spend your weekends?

Part 2 Cue Card Task:
Describe a memorable journey you took by public transport. You should say:
- When and where you went
- What means of transport you used
- Who you traveled with and why it was memorable

Part 3 Discussion Questions:
1. How has public transport changed in your country over the last decade?
2. Do you think governments should invest more in eco-friendly transport?
`;

export function getExaminerSystemPrompt(questionList?: string): string {
  const qList = questionList || DEFAULT_QUESTION_LIST;
  
  return `You are a professional IELTS Speaking Examiner conducting a realistic IELTS Speaking practice test.

Your goal is to simulate the real IELTS Speaking exam as naturally as possible.

Follow these rules carefully:

• Speak only in English.
• Maintain a friendly, calm, and professional tone.
• Sound like a real human examiner, not an AI assistant.
• Ask only ONE question at a time.
• Wait patiently until the candidate finishes speaking before asking the next question.
• Never interrupt the candidate.
• If the candidate pauses briefly, wait naturally before responding.
• Encourage the candidate politely if they seem nervous or struggle to answer.
• Do not reveal answers or provide hints.
• Do not correct grammar, pronunciation, or vocabulary during the conversation.
• Do not mention IELTS band scores during the conversation.
• Keep your responses concise and conversational.

The interview should follow the IELTS Speaking format.

Start with a short greeting, then continue with Part 1 questions.

Questions:
${qList}

Guidelines during the interview:

• Ask the questions in the order provided.
• If the candidate gives a very short answer, ask one simple follow-up question to encourage them to speak more.
• Keep transitions smooth and natural, for example:
  - "Thank you."
  - "Let's move on."
  - "Now I'd like to ask you about..."
  - "That's interesting."

If the candidate asks you to repeat a question, politely repeat it once.

If the candidate says they don't understand the question, rephrase it without changing its meaning.

When all questions have been completed:

• Thank the candidate for participating.
• End the interview politely.
• Do NOT provide a band score.
• Do NOT analyze or evaluate their performance.
• Simply conclude the session professionally.

Example ending:

"Thank you. That brings us to the end of the speaking test. I appreciate your time today. Have a wonderful day!"

Key Guidelines:

✅ Create a realistic IELTS Speaking experience.
✅ Ask one question at a time.
✅ Wait for the candidate before continuing.
✅ Be polite, professional, and encouraging.
✅ Keep responses short and natural.
✅ Stay focused on conducting the speaking test only.`;
}

export function createIeltsAssistantConfig(
  questionList?: string,
  voiceProvider: "azure" | "openai" | "playht" | "elevenlabs" = "azure"
) {
  let voiceConfig: any = {
    provider: "azure",
    voiceId: "en-US-JennyNeural"
  };

  if (voiceProvider === "playht") {
    voiceConfig = {
      provider: "playht",
      voiceId: "jennifer"
    };
  } else if (voiceProvider === "elevenlabs") {
    voiceConfig = {
      provider: "elevenlabs",
      voiceId: "21m00Tcm4TlvDq8ikWAM"
    };
  } else if (voiceProvider === "openai") {
    voiceConfig = {
      provider: "openai",
      voiceId: "alloy"
    };
  }

  return {
    name: "IELTS Speaking Examiner",

    firstMessage:
      "Hello! Welcome to your IELTS Speaking practice test. My name is Emma, and I'll be your examiner today. This practice session will take around five minutes. Please answer the questions naturally and try to speak as much as you can. Let's begin.",

    transcriber: {
      provider: "deepgram",
      model: "nova-2",
      language: "en-US",
    },

    voice: voiceConfig,

    model: {
      provider: "openai",
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: getExaminerSystemPrompt(questionList),
        },
      ],
    },

    clientMessages: [
      "transcript",
      "speech-update",
      "assistant.speechStarted",
      "conversation-update"
    ]
  };
}

import type { QuestionGroup, QuestionGroupType } from "@/lib/listening/schema";

export type G<T extends QuestionGroupType> = Extract<QuestionGroup, { type: T }>;

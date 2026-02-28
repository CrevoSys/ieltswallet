import { listeningTests } from "./listening";
import { readingTests } from "./reading";
import { writingTests } from "./writing";
import { speakingTests } from "./speaking";
import { TestPart } from "../types";

export const book1Data: Record<string, Record<string, TestPart[]>> = {
  listening: listeningTests,
  reading: readingTests,
  writing: writingTests,
  speaking: speakingTests,
};

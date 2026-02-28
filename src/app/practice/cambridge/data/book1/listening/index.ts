import { test1Parts } from "./test1";
import { test2Parts } from "./test2";
import { test3Parts } from "./test3";
import { test4Parts } from "./test4";
import { TestPart } from "../../types";

export const listeningTests: Record<string, TestPart[]> = {
  test1: test1Parts,
  test2: test2Parts,
  test3: test3Parts,
  test4: test4Parts,
};

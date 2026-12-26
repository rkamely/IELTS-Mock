import { test1 } from "./tests/test-1.constants.js";
import { test2 } from "./tests/test-2.constants.js";
import { test3 } from "./tests/test-3.constants.js";
import { test4 } from "./tests/test-4.constants.js";

export const cambridge20Academic = {
  id: "cambridge-20-academic",
  number: 20,
  title: "Cambridge IELTS 20",
  shortTitle: "Cambridge 20",
  module: "Academic",
  edition: 2025,
  audioDirectory: "/audio/cambridge-20-academic",
  tests: [
    { ...test1, subtitle: "Practice Test 1" },
    { ...test2, subtitle: "Practice Test 2" },
    { ...test3, subtitle: "Practice Test 3" },
    { ...test4, subtitle: "Practice Test 4" },
  ],
};

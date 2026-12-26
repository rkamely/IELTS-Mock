import { test1 } from "./tests/test-1.constants.js";
import { test2 } from "./tests/test-2.constants.js";
import { test3 } from "./tests/test-3.constants.js";
import { test4 } from "./tests/test-4.constants.js";

export const cambridge21Academic = {
  id: "cambridge-21-academic",
  number: 21,
  title: "Cambridge IELTS 21",
  shortTitle: "Cambridge 21",
  module: "Academic",
  edition: 2026,
  audioDirectory: "/audio/cambridge-21-academic",
  tests: [
    { ...test1, subtitle: "Find your baseline" },
    { ...test2, subtitle: "Strengthen your accuracy" },
    { ...test3, subtitle: "Practice under pressure" },
    { ...test4, subtitle: "Bring it all together" },
  ],
};

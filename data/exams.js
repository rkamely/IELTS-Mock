export const skills = ["Listening", "Reading", "Writing", "Speaking"];
export const durations = {
  Listening: 30,
  Reading: 60,
  Writing: 60,
  Speaking: 14,
};
export const descriptions = {
  Listening: "4 parts · 40 questions",
  Reading: "3 passages · 40 questions",
  Writing: "2 tasks · 150 / 250 words",
  Speaking: "3 parts · Self-practice",
};
const L = [
  "10/ten|weather|safety|discount|dictionary|certificate|towel|cafe/café|videos|lockers|A|B|A|A|A|C|C|A|B|C|B|D|C|E|G|B|F|H|A|E|metal/metals|slow|demand|equator|recycle|fungus|weather|strong|roots|soil",
  "13 January/13th January/the 13th of January/13th of January/the 13th January/January 13/January 13th/13.01/13.1|48/forty-eight|pizza|India|mirror|6 April/6th April/the 6th of April/6th of April/the 6th April/April 6/April 6th/06.04/6.4|natural|67.50/sixty-seven fifty|shirt|hammer|B|E|C|D|F|B|D|A|H|E|B|E|C|D|A|C|C|D|F|A|pollution|tax|chocolate|timing|cost|rules|diving|vegan|wifi/wi-fi|videos",
  "Northern|week|250/two hundred and fifty|voucher|window|books|blanket|dolphins|Drum|Italian|C|E|B|E|B|C|F|A|B|D|B|D|D|E|G|B|F|A|H|D|disease|ecosystem|holiday/holidays|pets|sugar|light|virus|behaviour/behavior|database|photograph",
  "Leigh|motorbike|hairdresser|suit|laptop|Monday|coffee|books|plants|cinema|C|E|A|B|C|G|D|A|F|B|B|A|B|B|E|I|A|D|H|G|routine|trials|calming|pillows|anxiety|medication|awake|distraction|nature|volume",
];
const R = [
  "mining|education|notes|journals|Venice|canteen|friends|TRUE|NOT GIVEN|FALSE|NOT GIVEN|TRUE|TRUE|C|B|A|G|breath|questionnaire|wellbeing|depression|C|A|B|D|C|B|A|C|A|H|E|I|A|G|C|YES|NOT GIVEN|NO|YES",
  "rats|visual|half|temperature|vivid|TRUE|FALSE|NOT GIVEN|FALSE|TRUE|FALSE|NOT GIVEN|NOT GIVEN|E|G|C|D|B|A|B|D|prosperity|whistles|bodies|ancestors|jewellery/jewelry|B|A|C|F|G|I|C|A|D|NO|NOT GIVEN|NO|YES|B",
  "dust|blood|coat|horns|habitat|routes|streams|FALSE|FALSE|TRUE|NOT GIVEN|TRUE|NOT GIVEN|NOT GIVEN|FALSE|NOT GIVEN|TRUE|FALSE|lanes|boarding|wheelchairs|fuel|flood|smartcards|gates|queues|A|A|D|A|E|F|D|B|NO|NOT GIVEN|NOT GIVEN|YES|YES|NO",
  "TRUE|FALSE|TRUE|NOT GIVEN|NOT GIVEN|FALSE|TRUE|cow dung|fermentation/fermentation process|pipes|time|money|price|I|J|H|B|E|F|NO|NOT GIVEN|YES|NO|C|D|D|G|J|I|C|A|E|NO|NOT GIVEN|NOT GIVEN|YES|B|C|D|A",
];
const start = [12, 34, 56, 77];
const titles = [
  ["The Davies Sisters", "Why we need silence", "The World of Sugar"],
  ["Do animals dream?", "Mapungubwe", "Artificial Intelligence"],
  ["Saving the saiga", "Dar es Salaam", "Rethinking the Past"],
  ["Water hyacinth in Kenya", "Multilingualism in India", "The Globemakers"],
];
const samples = [
  [
    [127, 128],
    [129, 130],
  ],
  [[131], [132, 133]],
  [
    [134, 135],
    [136, 137],
  ],
  [
    [138, 139],
    [140, 141],
  ],
];
const scripts = [
  [
    [99, 100],
    [100, 101],
    [101, 102],
    [103, 104],
  ],
  [
    [104, 105],
    [105, 106],
    [106, 107],
    [108, 109],
  ],
  [
    [109, 110],
    [110, 111],
    [111, 112],
    [112, 113],
  ],
  [
    [114, 115],
    [115, 116],
    [116, 117],
    [117, 118],
  ],
];
const ranges = [
  [1, 10],
  [11, 20],
  [21, 30],
  [31, 40],
];
const rRanges = [
  [1, 13],
  [14, 26],
  [27, 40],
];
const listeningTypes = [
  [
    [11, 20, "ABC"],
    [21, 24, "ABCDE"],
    [25, 30, "ABCDEFGH"],
  ],
  [
    [11, 14, "ABCDE"],
    [15, 20, "ABCDEFGHI"],
    [21, 26, "ABCDE"],
    [27, 30, "ABCDEF"],
  ],
  [
    [11, 14, "ABCDE"],
    [15, 16, "ABC"],
    [17, 20, "ABCDEF"],
    [21, 24, "ABCDE"],
    [25, 30, "ABCDEFGH"],
  ],
  [
    [11, 14, "ABCDE"],
    [15, 20, "ABCDEFG"],
    [21, 23, "ABC"],
    [24, 30, "ABCDEFGHI"],
  ],
];
const readingTypes = [
  [
    [8, 13, "TF"],
    [14, 17, "ABCDEFG"],
    [22, 26, "ABCD"],
    [27, 30, "ABCD"],
    [31, 36, "ABCDEFGHI"],
    [37, 40, "YN"],
  ],
  [
    [6, 13, "TF"],
    [14, 19, "ABCDEFG"],
    [20, 21, "ABCDE"],
    [27, 29, "ABCD"],
    [30, 35, "ABCDEFGHI"],
    [36, 39, "YN"],
    [40, 40, "ABCD"],
  ],
  [
    [8, 18, "TF"],
    [27, 30, "ABCD"],
    [31, 34, "ABCDEF"],
    [35, 40, "YN"],
  ],
  [
    [1, 7, "TF"],
    [14, 19, "ABCDEFGHIJ"],
    [20, 23, "YN"],
    [24, 26, "ABCD"],
    [27, 32, "ABCDEFGHIJ"],
    [33, 36, "YN"],
    [37, 40, "ABCD"],
  ],
];
const pairGroups = [
  [21, 23],
  [11, 13, 21, 23, 25],
  [11, 13, 21, 23],
  [11, 13],
];
const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export function getExam(test, skill) {
  const i = test - 1,
    s = start[i];
  if (skill === "Listening")
    return {
      sections: [[s], [s + 1, s + 2], [s + 3, s + 4], [s + 5]].map(
        (pages, j) => ({
          pages,
          range: ranges[j],
          title: `Part ${j + 1}`,
          source: scripts[i][j],
        }),
      ),
      answers: L[i].split("|"),
      types: listeningTypes[i],
      pairs: pairGroups[i],
    };
  if (skill === "Reading") {
    const base = s + 6;
    const thirdEnd =
      i === 1 || i === 3 ? base + 12 : base + 12 - (i === 2 ? 1 : 0);
    const spans =
      i === 0
        ? [
            [base, base + 3],
            [base + 4, base + 8],
            [base + 9, base + 12],
          ]
        : i === 1
          ? [
              [base, base + 3],
              [base + 4, base + 7],
              [base + 8, base + 12],
            ]
          : i === 2
            ? [
                [base, base + 3],
                [base + 4, base + 7],
                [base + 8, base + 11],
              ]
            : [
                [base, base + 3],
                [base + 4, base + 7],
                [base + 8, base + 12],
              ];
    return {
      sections: spans.map(([a, b], j) => ({
        pages: seq(a + 2, b),
        passage: [a, a + 1],
        range: rRanges[j],
        title: titles[i][j],
      })),
      answers: R[i].split("|"),
      types: readingTypes[i],
      pairs: i === 1 ? [20] : [],
    };
  }
  const writingStart = [31, 53, 74, 96][i];
  if (skill === "Writing")
    return {
      sections: [0, 1].map((j) => ({
        title: `Task ${j + 1}`,
        pages: [writingStart + j],
        source: samples[i][j],
        minimum: j === 0 ? 150 : 250,
      })),
    };
  return {
    sections: [0, 1, 2].map((j) => ({
      title: `Part ${j + 1}`,
      pages: [writingStart + 2],
    })),
  };
}
export function optionsFor(exam, q) {
  const t = exam.types?.find(([a, b]) => q >= a && q <= b)?.[2];
  return t === "TF"
    ? ["TRUE", "FALSE", "NOT GIVEN"]
    : t === "YN"
      ? ["YES", "NO", "NOT GIVEN"]
      : t?.split("") || null;
}
const normalize = (v) =>
  (v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[-–]/g, " ")
    .replace(/^£/, "");
export function grade(exam, answers, q) {
  const pair = exam.pairs?.find((n) => q === n || q === n + 1);
  const actual = normalize(answers[q]);
  if (!actual) return false;
  if (pair) {
    const valid = [exam.answers[pair - 1], exam.answers[pair]].map(normalize);
    return (
      valid.includes(actual) &&
      (q === pair || normalize(answers[pair]) !== actual)
    );
  }
  return exam.answers[q - 1].split("/").some((v) => normalize(v) === actual);
}
export function band(score, skill) {
  const thresholds =
    skill === "Listening"
      ? [
          [39, 9],
          [37, 8.5],
          [35, 8],
          [32, 7.5],
          [30, 7],
          [26, 6.5],
          [23, 6],
          [18, 5.5],
          [16, 5],
          [13, 4.5],
          [10, 4],
          [8, 3.5],
          [6, 3],
          [4, 2.5],
          [2, 2],
          [1, 1],
        ]
      : [
          [39, 9],
          [37, 8.5],
          [35, 8],
          [33, 7.5],
          [30, 7],
          [27, 6.5],
          [23, 6],
          [19, 5.5],
          [15, 5],
          [13, 4.5],
          [10, 4],
          [8, 3.5],
          [6, 3],
          [4, 2.5],
          [2, 2],
          [1, 1],
        ];
  return thresholds.find(([min]) => score >= min)?.[1] || 0;
}

export const pageRanges = {
  Listening: [
    [
      [1, 10],
      [11, 16],
      [17, 20],
      [21, 24],
      [25, 30],
      [31, 40],
    ],
    [
      [1, 10],
      [11, 14],
      [15, 20],
      [21, 26],
      [27, 30],
      [31, 40],
    ],
    [
      [1, 10],
      [11, 14],
      [15, 20],
      [21, 24],
      [25, 30],
      [31, 40],
    ],
    [
      [1, 10],
      [11, 14],
      [15, 20],
      [21, 23],
      [24, 30],
      [31, 40],
    ],
  ],
  Reading: [
    [
      [1, 7],
      [8, 13],
      [14, 17],
      [18, 21],
      [22, 26],
      [27, 30],
      [31, 40],
    ],
    [
      [1, 5],
      [6, 13],
      [14, 21],
      [22, 26],
      [27, 29],
      [30, 35],
      [36, 40],
    ],
    [
      [1, 7],
      [8, 13],
      [14, 18],
      [19, 26],
      [27, 34],
      [35, 40],
    ],
    [
      [1, 7],
      [8, 13],
      [14, 23],
      [24, 26],
      [27, 32],
      [33, 36],
      [37, 40],
    ],
  ],
};

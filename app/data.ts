export const subjects = [
  { name: "Mathematics", art: "math", progress: 72, total: 12, accuracy: 88 },
  { name: "Science", art: "science", progress: 65, total: 12, accuracy: 82 },
  { name: "English", art: "english", progress: 48, total: 10, accuracy: 76 },
  { name: "Social Science", art: "social", progress: 56, total: 15, accuracy: 90 },
];

export type Question = [string, string[], number, string];
export type Lesson = {
  subject: number;
  title: string;
  chapter: number;
  topic: string;
  notes: string[];
  questions: Question[];
};

export const lessons: Lesson[] = [
  {
    title: "Gravitation",
    subject: 1,
    chapter: 9,
    topic: "The universal law of gravitation",
    notes: [
      "Every object with mass attracts every other object with mass. The force acts along the line joining their centres.",
      "F = G × m₁ × m₂ / r². Double one mass and the force doubles. Double the distance between centres and the force drops to a quarter.",
      "The Moon keeps moving forward while gravity pulls it towards Earth. The combination keeps it in orbit.",
    ],
    questions: [
      [
        "If the distance between two objects doubles, their gravitational force becomes…",
        ["Twice as large", "Half as large", "One quarter as large", "Unchanged"],
        2,
        "The force varies as 1/r². Doubling r divides the force by 2², or 4.",
      ],
      [
        "Which quantity stays the same on Earth and the Moon?",
        ["Weight", "Mass", "Acceleration due to gravity", "Gravitational force"],
        1,
        "Mass measures the amount of matter. Weight depends on the local gravitational field.",
      ],
      [
        "Which unit measures gravitational force?",
        ["Newton", "Joule", "Kilogram", "Watt"],
        0,
        "The newton (N) is the SI unit of force.",
      ],
    ],
  },
  {
    title: "Polynomials",
    subject: 0,
    chapter: 2,
    topic: "Finding zeros",
    notes: [
      "A polynomial in x is a sum of terms with whole-number powers of x. The highest power with a non-zero coefficient is the degree.",
      "A zero of a polynomial is a value of x that makes the expression equal to zero.",
      "For p(x) = 2x − 6, set 2x − 6 = 0. Add 6 on both sides and divide by 2 to find x = 3.",
    ],
    questions: [
      ["What is the degree of 4x³ + 2x − 5?", ["4", "2", "3", "5"], 2, "The highest power of x is 3."],
      ["Which value is a zero of 3x − 12?", ["3", "4", "−4", "12"], 1, "Solving 3x = 12 gives x = 4."],
      ["Evaluate x² + 3 at x = 2.", ["7", "5", "10", "9"], 0, "Substitute 2 for x to get 4 + 3 = 7."],
    ],
  },
  {
    title: "Tenses",
    subject: 2,
    chapter: 3,
    topic: "Past, present and future",
    notes: [
      "A verb’s tense tells us when something happens. For routines, use the simple present. ‘I read every night.’",
      "Use the simple past for a completed event. ‘I finished a book yesterday.’",
      "Use the simple future to describe what will happen. ‘I will start a new book tomorrow.’",
    ],
    questions: [
      [
        "Choose the simple past form of ‘go’.",
        ["Goes", "Gone", "Going", "Went"],
        3,
        "Go is irregular. Its simple past form is went.",
      ],
      [
        "She ___ to school every day.",
        ["walk", "walks", "walking", "has walk"],
        1,
        "A daily routine uses simple present, with an s for ‘she’.",
      ],
      [
        "Which verb phrase is in the simple future?",
        ["will play", "is playing", "played", "plays"],
        0,
        "Use will with the base verb for the simple future.",
      ],
    ],
  },
  {
    title: "The French Revolution",
    subject: 3,
    chapter: 1,
    topic: "The three estates",
    notes: [
      "Before the revolution, French society was divided into three estates. The clergy formed the First Estate and the nobility the Second.",
      "The Third Estate included peasants, workers and the middle classes. It carried most of the tax burden.",
      "In 1789, representatives of the Third Estate formed the National Assembly. The storming of the Bastille became a symbol of the revolution.",
    ],
    questions: [
      [
        "When was the Bastille stormed?",
        ["1789", "1799", "1776", "1804"],
        0,
        "The Bastille was stormed on 14 July 1789.",
      ],
      [
        "Who belonged to the First Estate?",
        ["Workers", "Clergy", "Nobility", "Peasants"],
        1,
        "The clergy were the First Estate.",
      ],
      [
        "Which group carried most of the tax burden?",
        ["Nobility", "Clergy", "Third Estate", "Royal family"],
        2,
        "The first two estates enjoyed tax privileges.",
      ],
    ],
  },
  {
    title: "Linear Equations",
    subject: 0,
    chapter: 4,
    topic: "Equations in two variables",
    notes: [
      "A linear equation in x and y can be written as ax + by + c = 0, where a and b are not both zero.",
      "To find a solution, choose x and solve for y. For x + y = 5, choose x = 2 to get y = 3.",
      "Plot two solutions as points and draw the straight line through them. Every point on that line is a solution.",
    ],
    questions: [
      [
        "Which point lies on x + y = 5?",
        ["(1, 3)", "(2, 3)", "(4, 2)", "(0, 4)"],
        1,
        "Only 2 + 3 equals 5.",
      ],
      [
        "If y = 2x + 1 and x = 4, find y.",
        ["9", "8", "7", "6"],
        0,
        "Multiply 4 by 2 and add 1 to get 9.",
      ],
      [
        "What shape is the graph of a linear equation in two variables?",
        ["Circle", "Parabola", "Straight line", "Ellipse"],
        2,
        "Every solution lies on the same straight line.",
      ],
    ],
  },
  {
    title: "Atoms and Molecules",
    subject: 1,
    chapter: 3,
    topic: "Reading chemical formulae",
    notes: [
      "Atoms are the building blocks of elements. A molecule contains two or more atoms bonded together.",
      "A subscript tells you how many atoms of an element are present. H₂O has two hydrogen atoms and one oxygen atom.",
      "A number before the formula multiplies the whole molecule. Two water molecules contain six atoms in total.",
    ],
    questions: [
      [
        "How many atoms are there in one molecule of CO₂?",
        ["2", "3", "4", "1"],
        1,
        "One carbon and two oxygen atoms make three.",
      ],
      [
        "What is the symbol for oxygen?",
        ["O", "Ox", "Og", "H"],
        0,
        "A single oxygen atom is represented by O.",
      ],
      [
        "How many hydrogen atoms are in 3H₂O?",
        ["3", "2", "5", "6"],
        3,
        "Three molecules times two hydrogen atoms gives six.",
      ],
    ],
  },
];

export const activities = [
  { lesson: 1, kind: "Practice", duration: 15 },
  { lesson: 0, kind: "Video lesson", duration: 20 },
  { lesson: 2, kind: "Revision", duration: 10 },
  { lesson: 3, kind: "Quick test", duration: 10 },
  { lesson: 4, kind: "Practice", duration: 15 },
  { lesson: 5, kind: "Video lesson", duration: 20 },
];
export const isTest = (i: number) => ["Practice", "Quick test"].includes(activities[i].kind);
export const defaultProfile = {
  name: "Aarav Sharma",
  grade: "9",
  board: "CBSE",
  reminders: true,
  plus: false,
};
export type Profile = typeof defaultProfile;
export type Result = { lesson: number; score: number; secs: number };

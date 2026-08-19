const gameImage = "/src/assets/traditional-game-learning.png";

const gameSeeds = [
  {
    id: "pallanguzhi",
    name: "Pallanguzhi",
    month: "january",
    description: "A traditional South Indian counting game that supports counting, concentration and turn-taking.",
    benefits: ["Counting", "Focus", "Memory", "Patience", "Turn-taking"],
    rules: ["Use two rows of small cups and seeds.", "Take seeds from one cup and place one seed in each next cup.", "Continue the turn by following the local rule taught by the caregiver.", "Count the collected seeds at the end."],
    steps: ["Place the board on a steady surface.", "Fill each cup with the same number of seeds.", "Choose who starts first.", "Move seeds one by one while counting aloud or visually.", "Finish by counting the collected seeds together."],
  },
  {
    id: "paramapadham",
    name: "Paramapadham",
    month: "february",
    description: "A traditional ladder-and-snake board game used for patience, choices and number movement.",
    benefits: ["Counting", "Patience", "Number movement", "Decision making"],
    rules: ["Roll the dice or shell.", "Move the token by the number shown.", "Climb up when the token reaches a ladder.", "Move down when the token reaches a snake."],
    steps: ["Place all tokens at the start.", "Roll when it is your turn.", "Count each square clearly.", "Follow the ladder or snake path.", "Reach the final square to complete the game."],
  },
  {
    id: "kabaddi",
    name: "Kabaddi",
    month: "march",
    description: "A team game that builds breath control, strategy, spatial awareness and cooperation.",
    benefits: ["Teamwork", "Listening", "Planning", "Body awareness"],
    rules: ["One player enters the other team's side.", "The player tags safely and returns before being caught.", "Teams take turns.", "Use adapted safe movement rules for the child."],
    steps: ["Mark a safe play area.", "Choose teams or partners.", "Practise the call and movement slowly.", "Try a short turn.", "Discuss what strategy worked."],
  },
  {
    id: "kho-kho",
    name: "Kho Kho",
    month: "april",
    description: "A running and chasing game that encourages listening, timing and teamwork.",
    benefits: ["Listening", "Timing", "Teamwork", "Direction awareness"],
    rules: ["Players sit in a line facing alternate directions.", "The active player chases safely.", "A teammate is activated with a clear touch or call.", "Use slow adapted rules when needed."],
    steps: ["Set a clear line and safe boundaries.", "Practise direction changes.", "Begin with one chaser and one runner.", "Call or tap clearly to switch.", "Celebrate careful teamwork."],
  },
  {
    id: "gilli-danda",
    name: "Gilli Danda",
    month: "may",
    description: "A traditional outdoor striking game that develops focus, coordination and distance estimation.",
    benefits: ["Focus", "Hand control", "Estimation", "Coordination"],
    rules: ["Place the small stick safely.", "Strike it with the longer stick only in a supervised area.", "Estimate or measure distance.", "Use soft adapted equipment for children."],
    steps: ["Choose a safe open space.", "Use soft practice materials.", "Watch the starting position.", "Strike gently.", "Estimate how far it moved."],
  },
  {
    id: "lagori",
    name: "Lagori",
    month: "june",
    description: "A seven-stones game that supports aiming, movement planning and group play.",
    benefits: ["Aiming", "Planning", "Teamwork", "Memory"],
    rules: ["Stack seven safe flat pieces.", "One team knocks the stack down with a soft ball.", "The team rebuilds the stack while avoiding tags.", "Use soft materials and clear boundaries."],
    steps: ["Build the stack together.", "Stand at a safe distance.", "Aim with a soft ball.", "Rebuild the stack in order.", "Count teamwork points."],
  },
  {
    id: "aadupuli-aattam",
    name: "Aadu Puli Aattam",
    month: "july",
    description: "A Tamil strategy game of goats and tigers that encourages planning and problem solving.",
    benefits: ["Problem solving", "Planning", "Memory", "Turn-taking"],
    rules: ["Use a board with connected points.", "Tiger pieces try to capture goats.", "Goat pieces try to block tiger movement.", "Players take turns moving one piece."],
    steps: ["Set the board and pieces.", "Place tiger and goat pieces.", "Move one piece at a time.", "Think before each move.", "Discuss how the goats or tigers worked together."],
  },
  {
    id: "chowka-bara",
    name: "Chowka Bara",
    month: "august",
    description: "A traditional race game that builds counting, waiting and turn-taking skills.",
    benefits: ["Counting", "Turn-taking", "Waiting", "Planning"],
    rules: ["Roll shells or dice.", "Move pieces around the board.", "Follow safe squares and capture rules as taught.", "Reach the home area to complete."],
    steps: ["Place pieces at the start.", "Roll the shells or dice.", "Count spaces clearly.", "Move one piece.", "Try to bring pieces home."],
  },
  {
    id: "kancha",
    name: "Kancha",
    month: "september",
    description: "A marble game that develops hand control, aiming and patience.",
    benefits: ["Aiming", "Hand control", "Patience", "Focus"],
    rules: ["Use safe large marbles or practice tokens.", "Aim at a target marble.", "Take turns flicking gently.", "Keep the play area clear."],
    steps: ["Place a target marker.", "Hold the marble safely.", "Aim slowly.", "Release with control.", "Notice how close it landed."],
  },
  {
    id: "nondi",
    name: "Nondi",
    month: "october",
    description: "A hopping game that supports balance, rhythm and movement confidence.",
    benefits: ["Balance", "Rhythm", "Movement planning", "Confidence"],
    rules: ["Draw a safe grid.", "Hop or step through the spaces.", "Use adapted movement if hopping is not suitable.", "Avoid stepping on boundary lines when possible."],
    steps: ["Mark a clear grid.", "Choose hop, step or assisted movement.", "Move through one square at a time.", "Pause and balance safely.", "Return to the start."],
  },
  {
    id: "dayakattai",
    name: "Dayakattai",
    month: "november",
    description: "A traditional dice-and-race game that encourages counting and family participation.",
    benefits: ["Counting", "Family play", "Planning", "Patience"],
    rules: ["Roll the long dice.", "Read the value with help if needed.", "Move the piece along the track.", "Take turns until pieces reach the goal."],
    steps: ["Set the board and pieces.", "Roll the dice in a tray.", "Count the value.", "Move carefully.", "Mark progress toward the goal."],
  },
  {
    id: "uri-adi",
    name: "Uri Adi",
    month: "december",
    description: "A festive coordination game often played during celebrations with guided safety and teamwork.",
    benefits: ["Listening", "Coordination", "Trust", "Teamwork"],
    rules: ["Use a safe symbolic target.", "Guide the player with clear instructions.", "Take turns carefully.", "Celebrate participation, not force."],
    steps: ["Set a soft safe target.", "Explain the direction words.", "Practise listening first.", "Try a gentle guided turn.", "Share what instructions helped."],
  },
];

function quizFor(game) {
  return [
    {
      id: `${game.id}-q1`,
      question: `What skill does ${game.name} practise?`,
      options: [game.benefits[0], "Ignoring turns", "Closing the game"],
      answer: 0,
    },
    {
      id: `${game.id}-q2`,
      question: "What should players do during turns?",
      options: ["Take turns clearly", "Push others", "Hide the pieces"],
      answer: 0,
    },
    {
      id: `${game.id}-q3`,
      question: "What helps everyone learn safely?",
      options: ["Clear instructions", "Rushing", "No rules"],
      answer: 0,
    },
  ];
}

export const games = gameSeeds.map((game) => ({
  ...game,
  image: gameImage,
  imageAlt: `${game.name} learning scene with Indian children playing together`,
  video: { en: "", ta: "" },
  videoTitle: `${game.name} Tutorial`,
  videoDuration: "3-5 minutes",
  ar: {
    provider: "MindAR + Three.js ready architecture",
    mode: "marker",
    markerAsset: `${game.id}-marker`,
  },
  arMarker: `Kalvi Kal ${game.name} marker`,
  arInstructions: `Point your camera at the ${game.name} marker. If AR is unavailable, continue with visual learning.`,
  audio: { en: "", ta: "" },
  quiz: quizFor(game),
  memoryChallenge: {
    pairs: [
      { id: "skill", label: game.benefits[0], code: "SK" },
      { id: "turn", label: "Turn", code: "TR" },
      { id: "game", label: game.name, code: "GM" },
    ],
  },
  puzzle: {
    grid: 3,
    image: gameImage,
  },
  reward: `${game.id}-explorer`,
}));

export function findGame(id) {
  return games.find((game) => game.id === id);
}

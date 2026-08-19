export const festivals = [
  { id: "world-braille-day", month: "january", date: 4, title: "World Braille Day", type: "international observance", description: "A day to learn about Braille and reading access.", origin: "Observed globally to recognise the importance of Braille for literacy and independence.", importance: "It helps children understand that reading can happen through touch, sound and sight.", theme: { primary: "#10264c", secondary: "#197b75", background: "#f4fbf8", accent: "#f1b444" } },
  { id: "republic-day", month: "january", date: 26, title: "Republic Day", type: "national day", description: "A national day for learning about India and citizenship.", origin: "India marks the adoption of the Constitution on 26 January.", importance: "It connects learning with rights, responsibility and belonging.", theme: { primary: "#0b5e3f", secondary: "#ff9933", background: "#fff8ec", accent: "#10264c" } },
  { id: "science-day", month: "february", date: 28, title: "National Science Day", type: "special learning day", description: "A day for curiosity, observation and simple experiments.", origin: "A learning day connected to science discovery in India.", importance: "It encourages children to ask questions and notice patterns.", theme: { primary: "#174d8f", secondary: "#197b75", background: "#eef6ff", accent: "#f1b444" } },
  { id: "womens-day", month: "march", date: 8, title: "International Women's Day", type: "international observance", description: "A day to honour girls and women in learning, family and community.", origin: "Observed internationally to discuss equality and participation.", importance: "It helps children notice respect, fairness and opportunity.", theme: { primary: "#6f2c5c", secondary: "#197b75", background: "#fff3fa", accent: "#f1b444" } },
  { id: "autism-awareness", month: "april", date: 2, title: "World Autism Awareness Day", type: "international observance", description: "A day to learn about different communication and sensory needs.", origin: "Marked globally to support autism awareness and acceptance.", importance: "It builds empathy and respect for different ways of learning.", theme: { primary: "#174d8f", secondary: "#197b75", background: "#eef6ff", accent: "#f1b444" } },
  { id: "labour-day", month: "may", date: 1, title: "Labour Day", type: "important cultural day", description: "A day to respect work, helpers and community contribution.", origin: "Observed in many places to recognise workers and dignity of work.", importance: "Children learn that every helpful role matters.", theme: { primary: "#7c4b00", secondary: "#197b75", background: "#fff8e8", accent: "#174d8f" } },
  { id: "environment-day", month: "june", date: 5, title: "World Environment Day", type: "international observance", description: "A day to care for plants, water, air and the earth.", origin: "Observed globally to encourage environmental responsibility.", importance: "It turns daily observation into care for nature.", theme: { primary: "#0b5e3f", secondary: "#197b75", background: "#edf8f0", accent: "#f1b444" } },
  { id: "doctors-day", month: "july", date: 1, title: "National Doctors' Day", type: "national observance", description: "A day to thank health workers and learn about care.", origin: "Marked in India to recognise medical service.", importance: "It helps children connect support, health and gratitude.", theme: { primary: "#174d8f", secondary: "#197b75", background: "#f0f8ff", accent: "#8d1f2c" } },
  { id: "independence-day", month: "august", date: 15, title: "Independence Day", type: "national day", description: "A day to celebrate India and learn about freedom.", origin: "India celebrates independence on 15 August.", importance: "It supports learning about history, identity and shared responsibility.", theme: { primary: "#0b5e3f", secondary: "#ff9933", background: "#fff8ec", accent: "#10264c" } },
  { id: "teachers-day", month: "september", date: 5, title: "Teachers' Day", type: "special learning day", description: "A day to thank teachers and helpers.", origin: "Observed in India as a day of appreciation for teachers.", importance: "It helps children recognise guidance and support.", theme: { primary: "#10264c", secondary: "#197b75", background: "#f8fbff", accent: "#f1b444" } },
  { id: "gandhi-jayanti", month: "october", date: 2, title: "Gandhi Jayanti", type: "national day", description: "A day for peace, truth and simple acts of kindness.", origin: "India observes this day on Mahatma Gandhi's birth anniversary.", importance: "Children can practise calm communication and care.", theme: { primary: "#7c4b00", secondary: "#197b75", background: "#fff8e8", accent: "#10264c" } },
  { id: "childrens-day", month: "november", date: 14, title: "Children's Day", type: "special learning day", description: "A day to celebrate children, play and learning.", origin: "Observed in India as a day focused on children.", importance: "It reminds adults that children need joy, safety and opportunity.", theme: { primary: "#174d8f", secondary: "#197b75", background: "#eef6ff", accent: "#f1b444" } },
  { id: "disability-day", month: "december", date: 3, title: "International Day of Persons with Disabilities", type: "international observance", description: "A day to learn about inclusion, rights and accessibility.", origin: "Observed globally to promote the rights and dignity of persons with disabilities.", importance: "It is central to Kalvi Kal's inclusive learning purpose.", theme: { primary: "#10264c", secondary: "#197b75", background: "#f4fbf8", accent: "#f1b444" } },
];

const festivalDetails = {
  "republic-day": {
    name: "Republic Day",
    region: "India",
    image: "/src/assets/traditional-game-learning.png",
    learning: "India's Constitution reminds us that every person has dignity and rights.",
    quiz: [
      { id: "rd-q1", question: "When is Republic Day celebrated?", options: ["26 January", "15 August", "2 October"], answer: 0 },
      { id: "rd-q2", question: "What does this day help us learn about?", options: ["Citizenship", "Skipping turns", "Only games"], answer: 0 },
    ],
    audio: { en: "", ta: "" },
  },
  "independence-day": {
    name: "Independence Day",
    region: "India",
    image: "/src/assets/traditional-game-learning.png",
    learning: "Freedom also means respecting and including each other.",
    quiz: [
      { id: "id-q1", question: "When is Independence Day celebrated in India?", options: ["15 August", "26 January", "14 November"], answer: 0 },
      { id: "id-q2", question: "What can we practise on this day?", options: ["Respect and responsibility", "Leaving people out", "No learning"], answer: 0 },
    ],
    audio: { en: "", ta: "" },
  },
  "gandhi-jayanti": {
    name: "Gandhi Jayanti",
    region: "India",
    image: "/src/assets/traditional-game-learning.png",
    learning: "Small acts of truth, peace and kindness can shape the day.",
    quiz: [
      { id: "gj-q1", question: "When is Gandhi Jayanti observed?", options: ["2 October", "5 September", "1 May"], answer: 0 },
      { id: "gj-q2", question: "Which value fits this day?", options: ["Peace", "Pushing", "Rushing"], answer: 0 },
    ],
    audio: { en: "", ta: "" },
  },
};

for (const event of festivals) {
  const extra = festivalDetails[event.id] || {};
  event.name = extra.name || event.title;
  event.region = extra.region || "Global";
  event.image = extra.image || "/src/assets/traditional-game-learning.png";
  event.learning = extra.learning || event.importance;
  event.quiz = extra.quiz || [
    { id: `${event.id}-q1`, question: `What is ${event.title} about?`, options: [event.description, "A random game", "A missed task"], answer: 0 },
    { id: `${event.id}-q2`, question: "What should we practise?", options: ["Respectful learning", "Ignoring others", "No care"], answer: 0 },
  ];
  event.audio = extra.audio || { en: "", ta: "" };
}

export function eventsForMonth(month) {
  return festivals.filter((event) => event.month === month);
}

export function findEvent(id) {
  return festivals.find((event) => event.id === id);
}

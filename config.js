// Edit these at launch.
window.VIBE = {
  CA: "",                         // paste the CA here
  X_URL: "https://x.com/vibecodingpf",
  SITE: "vibecodingcoin.live",
  BUY_URL: "",                    // leave blank to use pump.fun/coin/<CA>
  PROMPT_POST: ""                 // link to today's "drop your prompt" post on X
};

// The arcade. Every build is one prompt. Add new ones to the top.
// id must match a build in games.js. thumb is the picture on its card.
window.ARCADE = [
  { id: "bugs", thumb: "assets/thumbs/bugs.jpg",  title: "Bug Dodger", kind: "Game", shipped: "2026-12-18", by: "launch day",
    prompt: "make a game where you dodge falling bugs and catch coffee. it should get harder every 10 seconds." },
  { id: "ship", thumb: "assets/thumbs/ship.jpg",  title: "Ship It", kind: "Game", shipped: "2026-12-18", by: "launch day",
    prompt: "make a stacking game where every block is a new feature and it always breaks in production." },
  { id: "vibe", thumb: "assets/thumbs/vibe.jpg",  title: "Vibe Check", kind: "Tool", shipped: "2026-12-18", by: "launch day",
    prompt: "make a vibe check that scores any X handle out of 100. be honest. be brutal." },
  { id: "idea", thumb: "assets/thumbs/idea.jpg",  title: "Weekend Idea Machine", kind: "Tool", shipped: "2026-12-18", by: "launch day",
    prompt: "give me a startup idea i can vibecode this weekend. one tap. no thinking required." }
];

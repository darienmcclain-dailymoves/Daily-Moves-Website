// ─── BRAND COLORS ─────────────────────────────────────────────────────────
export const B = {
  orange:    "#FF6B00",
  orangeHot: "#FF8C35",
  orangeDim: "#CC5500",
  black:     "#050505",
  dark:      "#0C0C0C",
  card:      "#131313",
  border:    "#1D1D1D",
  surface:   "#191919",
  xdim:      "#282828",
  muted:     "#383838",
  dim:       "#505050",
  off:       "#E0E0E0",
  white:     "#FFFFFF",
};

// ─── CONSTANTS ───────────────────────────────────────────────────────────
export const SPORTS = [
  { id: "basketball", label: "Basketball", icon: "🏀" },
  { id: "football",   label: "Football",   icon: "🏈" },
  { id: "soccer",     label: "Soccer",     icon: "⚽" },
  { id: "baseball",   label: "Baseball",   icon: "⚾" },
  { id: "track",      label: "Track",      icon: "🏃" },
  { id: "wrestling",  label: "Wrestling",  icon: "🤼" },
  { id: "volleyball", label: "Volleyball", icon: "🏐" },
  { id: "other",      label: "Other",      icon: "🎽" },
];

export const POSITIONS: Record<string, string[]> = {
  basketball: ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"],
  football:   ["Quarterback", "Running Back", "Wide Receiver", "Tight End", "Linebacker", "Cornerback", "Safety", "Lineman"],
  soccer:     ["Goalkeeper", "Defender", "Midfielder", "Forward", "Winger"],
  baseball:   ["Pitcher", "Catcher", "Infielder", "Outfielder", "Designated Hitter"],
  track:      ["Sprinter", "Distance Runner", "Jumper", "Thrower", "Hurdler", "Multi-Event"],
  wrestling:  ["Lightweight", "Middleweight", "Heavyweight"],
  volleyball: ["Setter", "Libero", "Outside Hitter", "Middle Blocker", "Opposite"],
  other:      ["Athlete"],
};

export const SKILL_LEVELS = [
  { id: "beginner",     label: "Beginner",     sub: "Just getting started",         rating: 50 },
  { id: "recreational", label: "Recreational", sub: "Play for fun, some structure",  rating: 55 },
  { id: "intermediate", label: "Intermediate", sub: "School / club level",           rating: 60 },
  { id: "competitive",  label: "Competitive",  sub: "Varsity / regional level",      rating: 65 },
  { id: "elite",        label: "Elite",        sub: "State / national level",        rating: 72 },
  { id: "professional", label: "Professional", sub: "Pro / semi-pro",               rating: 80 },
];

export const GOALS = [
  { id: "strength",    label: "Strength & Power",     icon: "💪", stat: "strength",    color: "#FF3D3D" },
  { id: "mentality",   label: "Mentality & Focus",    icon: "🧠", stat: "mentality",   color: "#8B6FFF" },
  { id: "reflexes",    label: "Speed & Reflexes",     icon: "⚡", stat: "reflexes",    color: B.orange },
  { id: "skill",       label: "Skill & Control",      icon: "🏀", stat: "skill",       color: "#FFFFFF" },
  { id: "consistency", label: "Consistency & Trust",   icon: "🎯", stat: "consistency", color: "#00D4A0" },
  { id: "recovery",    label: "Recovery & Endurance",  icon: "💆", stat: "recovery",    color: "#00AAFF" },
];

export const STATS_LIST = [
  { key: "mentality",   label: "Mentality",   sub: "Focus",     icon: "🧠", color: "#8B6FFF" },
  { key: "strength",    label: "Strength",    sub: "Power",     icon: "💪", color: "#FF3D3D" },
  { key: "reflexes",    label: "Reflexes",    sub: "Quickness", icon: "⚡", color: B.orange },
  { key: "skill",       label: "Skill",       sub: "Control",   icon: "🏀", color: "#FFFFFF" },
  { key: "consistency", label: "Consistency", sub: "Trust",     icon: "🎯", color: "#00D4A0" },
  { key: "recovery",    label: "Recovery",    sub: "Endurance", icon: "💆", color: "#00AAFF" },
];

export const ROOMS = [
  { id: "gym",      label: "The Gym",        icon: "🏀", color: B.orange,  x: 50, y: 15, boosts: ["skill", "reflexes"],       desc: "Run drills. Shoot around. Sharpen your game." },
  { id: "weight",   label: "Weight Room",    icon: "🏋️", color: "#FF3D3D", x: 12, y: 37, boosts: ["strength", "consistency"], desc: "Lift heavy. Log your reps. Build real power." },
  { id: "coach",    label: "Coach's Office", icon: "📋", color: "#8B6FFF", x: 88, y: 37, boosts: ["mentality", "skill"],       desc: "Study film. Get mentored. Grow your IQ." },
  { id: "locker",   label: "Locker Room",    icon: "👕", color: "#AAAAAA", x: 12, y: 67, boosts: [] as string[],               desc: "Customize your fit, skin, hair & number." },
  { id: "recovery", label: "Recovery",       icon: "💆", color: "#00AAFF", x: 88, y: 67, boosts: ["recovery", "consistency"],  desc: "Rest. Ice. Fuel. Protect your body." },
  { id: "training", label: "Training Room",  icon: "⚡", color: "#00D4A0", x: 50, y: 84, boosts: ["reflexes", "recovery"],     desc: "Speed. Agility. Reaction time drills." },
];

export const ROOM_TASKS: Record<string, string[]> = {
  gym:      ["Complete 5 shooting drills", "Play a full 1v1 game", "Make 25 free throws in a row"],
  weight:   ["Log your full lift session", "Complete 5×5 squat sets", "Hit a new personal record"],
  coach:    ["Watch today's mindset video", "Review your last game tape", "Set your 3 weekly goals"],
  locker:   ["Upgrade your jersey", "Unlock a new colorway", "Equip your starter kit"],
  recovery: ["Log 8 hours of sleep", "Complete an ice bath session", "Log full-day nutrition"],
  training: ["Finish the cone drill set", "Complete ladder drills", "Run 10 × 40-yard sprints"],
};

export const DAILIES = [
  { id: "d1", label: "Morning Mindset",  desc: "Complete a 10-min focus session",  xp: 30, cr: 25, stat: "mentality",   icon: "🧠" },
  { id: "d2", label: "Strength Log",     desc: "Log today's full lift session",     xp: 40, cr: 35, stat: "strength",    icon: "💪" },
  { id: "d3", label: "Watch Film",       desc: "Watch one coaching video today",    xp: 25, cr: 20, stat: "skill",       icon: "📺" },
  { id: "d4", label: "Reflex Drill",     desc: "Complete 3 reaction exercises",     xp: 35, cr: 30, stat: "reflexes",    icon: "⚡" },
  { id: "d5", label: "Recovery Check",   desc: "Log your sleep and hydration",      xp: 20, cr: 15, stat: "recovery",    icon: "💆" },
  { id: "d6", label: "Just Show Up",     desc: "Log any session. Be here.",         xp: 45, cr: 40, stat: "consistency", icon: "🎯" },
];

export const OPPONENTS = [
  { id: 1,  name: "Park Rookie",      rating: 10, img: "🏀", prize: "50 Credits",     unlockAt: 0 },
  { id: 2,  name: "City Hustler",     rating: 20, img: "🔥", prize: "Starter Kit",    unlockAt: 12 },
  { id: 3,  name: "Street Legend",    rating: 30, img: "⚡", prize: "150 Credits",    unlockAt: 22 },
  { id: 4,  name: "Gym Rat",          rating: 40, img: "💪", prize: "Pro Jersey",     unlockAt: 32 },
  { id: 5,  name: "College Star",     rating: 50, img: "🌟", prize: "300 Credits",    unlockAt: 42 },
  { id: 6,  name: "D-League Grinder", rating: 60, img: "🎯", prize: "Elite Kicks",    unlockAt: 52 },
  { id: 7,  name: "NBA Bench",        rating: 70, img: "🏆", prize: "500 Credits",    unlockAt: 62 },
  { id: 8,  name: "NBA Starter",      rating: 80, img: "💎", prize: "Legend Fit",     unlockAt: 72 },
  { id: 9,  name: "NBA All-Star",     rating: 88, img: "👑", prize: "1000 Credits",   unlockAt: 82 },
  { id: 10, name: "Michael Jordan",   rating: 99, img: "🐐", prize: "🐐 GOAT Trophy", unlockAt: 92 },
];

export const STORE_ITEMS = [
  { id: "starter_tee",  name: "DM Starter Tee",    cost: 50,  icon: "👕", desc: "Official Daily Moves gear",         color: "#888888" },
  { id: "elite_kicks",  name: "Elite Kicks",        cost: 150, icon: "👟", desc: "Performance footwear",              color: B.orange },
  { id: "recovery_kit", name: "Recovery Kit",       cost: 100, icon: "💆", desc: "Ice packs, bands & foam roller",    color: "#00AAFF" },
  { id: "headband",     name: "Focus Headband",     cost: 40,  icon: "🎽", desc: "Sharpens your mental game",         color: "#8B6FFF" },
  { id: "coaching",     name: "Coaching Drop",      cost: 200, icon: "📋", desc: "Exclusive 1-on-1 coaching session", color: "#00D4A0" },
  { id: "orange_pack",  name: "Orange Pack",        cost: 300, icon: "🔥", desc: "Full Daily Moves branded kit",      color: B.orange },
  { id: "goat_pack",    name: "GOAT Pack",          cost: 999, icon: "🐐", desc: "Unlock legendary GOAT status fit",  color: "#FFD700" },
];

export const SKIN_TONES   = ["#FDDBB4", "#E8B88A", "#C68642", "#8D5524", "#6B3A2A", "#3B1F0E"];
export const HAIR_COLORS  = ["#1a0a00", "#3B2314", "#8B4513", "#D4A017", "#C0C0C0", "#080808"];
export const JERSEY_COLORS = [B.orange, "#FF3D3D", "#8B6FFF", "#00D4A0", "#00AAFF", "#FFFFFF", "#FFD700", "#111111"];

export const TABS = [
  { key: "arena",  label: "Arena",  icon: "🏟️" },
  { key: "player", label: "Player", icon: "👤" },
  { key: "stats",  label: "Stats",  icon: "📊" },
  { key: "daily",  label: "Daily",  icon: "📅" },
  { key: "store",  label: "Store",  icon: "🛍️" },
];

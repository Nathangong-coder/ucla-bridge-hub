/**
 * The Resources page, as data. Edit links and problems here, like club.ts.
 *
 * Every link was checked to load (Dec 2026). Run `node scripts/check-links.mjs`
 * after changing any of them. Problems assume Standard American: five-card
 * majors, a 15–17 1NT, standard (high-encourage) signals.
 */

export type Level = "novice" | "beginner" | "intermediate" | "advanced";
export type Skill = "bidding" | "defense" | "declaring";

export const LEVEL_ORDER: Level[] = ["novice", "beginner", "intermediate", "advanced"];
export const SKILLS: Skill[] = ["bidding", "defense", "declaring"];

export const LEVEL_LABEL: Record<Level, string> = {
  novice: "Novice",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const SKILL_LABEL: Record<Skill, string> = {
  bidding: "Bidding",
  defense: "Defense",
  declaring: "Declaring",
};

export type Link = { name: string; href: string; host: string; why: string };

/** Ranks high to low; "T" is the ten. "—" or "" is a void. */
export type Hand = { S: string; H: string; D: string; C: string };

export type Problem = {
  id: string;
  level: Level;
  skill: Skill | "rules";
  prompt: string;
  hand?: Hand;
  dummy?: Hand;
  auction?: string[];
  options: string[];
  answer: number;
  explanation: string;
};

/** Every card in a hand as suit+rank ("SA", "HT"), for checking deals. */
export function cardsIn(h: Hand): string[] {
  return (["S", "H", "D", "C"] as const).flatMap((s) =>
    [...h[s].replace(/—/g, "")].map((r) => `${s}${r}`),
  );
}

/* ------------------------------------------------------------------------- */
/* Shared links                                                              */
/* ------------------------------------------------------------------------- */

const BBO_PRACTICE = "https://news.bridgebase.com/tools-to-learn-practice-and-teach-bridge/";
const RP = "https://www.rpbridge.net";
const BUM = "https://www.bridgebum.com";

/** Places to actually play, at any level. */
export const PLAY: Link[] = [
  {
    name: "Bridge Base Online",
    href: "https://www.bridgebase.com/",
    host: "bridgebase.com",
    why: "The biggest bridge site in the world. Robots will partner you at two in the morning without complaint.",
  },
  {
    name: "IntoBridge",
    href: "https://intobridge.com/",
    host: "intobridge.com",
    why: "Free play in a browser or an app — the easiest way to get hands in on your phone.",
  },
  {
    name: "College Bridge Online",
    href: "https://www.acbl.org/cbo/",
    host: "acbl.org",
    why: "Online games only college students can enter, with real masterpoints. ACBL membership is $5 a year if you're 25 or under.",
  },
  {
    name: "Collegiate Bridge Bowl",
    href: "https://www.acbl.org/portfolio/bridge-bowl/",
    host: "acbl.org",
    why: "The national college championship — a target to point a year of Fridays at.",
  },
];

/* ------------------------------------------------------------------------- */
/* Novice                                                                    */
/* ------------------------------------------------------------------------- */

export const NOVICE = {
  intro: [
    "Bridge is a card game for four people playing as two partnerships: North–South against East–West. Partners sit across from each other. Everyone gets thirteen cards from a normal 52-card deck.",
    "Each hand has two halves. First comes the auction, where the four players bid for the right to name trumps and promise a number of tricks. Then comes the play, where one side tries to take the tricks it promised and the other tries to stop them.",
  ],
  steps: [
    {
      title: "Tricks",
      body: "One player leads a card and each player in turn plays one. You must follow the suit that was led if you can. The highest card of the led suit wins, unless someone plays a trump. There are thirteen tricks in every hand.",
    },
    {
      title: "Trumps",
      body: "The auction decides a trump suit, or none at all, called notrump. If you can't follow suit you may play a trump, and any trump beats every card of the other suits.",
    },
    {
      title: "The auction",
      body: "A bid is a number and a suit. \"2♥\" means: with hearts as trumps, our side will take 6 + 2 = 8 tricks. Each bid must outrank the last: a higher number, or the same number in a higher suit (♣ < ♦ < ♥ < ♠ < notrump). Three passes in a row end it.",
    },
    {
      title: "Declarer and dummy",
      body: "Whoever first named the final contract's suit for the winning side is declarer. Their partner lays all their cards face up on the table as the dummy, and declarer plays both hands. The player to declarer's left makes the opening lead.",
    },
    {
      title: "Scoring",
      body: "Make your contract and your side scores; fall short and the other side scores for every trick you're down. The big bonus is for bidding and making game: 3NT, 4♥, 4♠, 5♣ or 5♦, which is why so many auctions stop at exactly those levels. Anything lower is a part-score, worth far less. Bid and make 6 for a small slam, or all 13 tricks at the seven level for a grand slam, and the bonus is bigger again.",
    },
    {
      title: "Counting your hand",
      body: "To judge how high to bid, count high-card points: ace 4, king 3, queen 2, jack 1. There are 40 in the deck. About 12–13 is enough to open the bidding, and two hands with 25 between them usually make a game.",
    },
  ],
  links: [
    {
      name: "Bridge with Pete",
      href: "https://www.youtube.com/@BridgeWithPete",
      host: "youtube.com",
      why: "Start here. His \"Learn to Play Bridge in 5 Minutes\" is the fastest way in, and the rest of the channel is him playing hands out loud.",
    },
    {
      name: "ACBL: How to play bridge",
      href: "https://www.acbl.org/learn_page/how-to-play-bridge/",
      host: "acbl.org",
      why: "The governing body's own walkthrough of the rules, with free practice software to go with it.",
    },
    {
      name: "Minibridge on BBO",
      href: BBO_PRACTICE,
      host: "bridgebase.com",
      why: "Bridge with the auction stripped out. You play real hands against robots before you've learned a single bid. Find it under Practice → MiniBridge.",
    },
    {
      name: "Bridge Basics, by Richard Pavlicek",
      href: `${RP}/rpbl.htm`,
      host: "rpbridge.net",
      why: "If you'd rather read it: the rules, the scoring and the vocabulary, laid out plainly by a former world-class player.",
    },
  ] as Link[],
};

/* ------------------------------------------------------------------------- */
/* Beginner → Advanced                                                       */
/* ------------------------------------------------------------------------- */

type LevelContent = {
  blurb: string;
  skills: Record<Skill, { focus: string; links: Link[] }>;
};

export const LEVELS: Record<Exclude<Level, "novice">, LevelContent> = {
  beginner: {
    blurb: "You know how a trick works and can get through an auction. Now make the bidding mean something, and start planning the play before trick one.",
    skills: {
      bidding: {
        focus: "Opening bids, responses, and the point ranges behind them: when to open 1NT, when to raise partner, when to bid game.",
        links: [
          {
            name: "Bridge Bum: bidding principles",
            href: `${BUM}/bridge_bidding_principles.php`,
            host: "bridgebum.com",
            why: "Short, clear pages on why bids mean what they mean — forcing, limit and sign-off bids.",
          },
          {
            name: "Pavlicek's bidding guide",
            href: `${RP}/rpbg.htm`,
            host: "rpbridge.net",
            why: "A complete Standard American system written out bid by bid, so you can look up any auction.",
          },
          {
            name: "ACBL lesson library",
            href: "https://www.acbl.org/cg-lessons/",
            host: "acbl.org",
            why: "Hundreds of short lessons you can filter by topic and level, each with practice hands.",
          },
        ],
      },
      defense: {
        focus: "The opening lead, and the habits that win tricks: second hand low, third hand high, and cover an honor with an honor.",
        links: [
          {
            name: "Bridge Bum: defense",
            href: `${BUM}/bridge_defense.php`,
            host: "bridgebum.com",
            why: "Which card to lead and what partner's cards are telling you, one idea per page.",
          },
          {
            name: "Hart House Bridge Club lessons",
            href: "https://sites.utoronto.ca/bridge/lessons.html",
            host: "utoronto.ca",
            why: "A university bridge club's full beginner course, with handouts on leads and signals. Close to what we teach on Fridays.",
          },
        ],
      },
      declaring: {
        focus: "Count your winners (or losers) before you play a card, then pick a plan: draw trumps, set up a long suit, or take a finesse.",
        links: [
          {
            name: "Bridge Master on BBO",
            href: BBO_PRACTICE,
            host: "bridgebase.com",
            why: "Free declarer-play puzzles you play out yourself, with an undo button and the solution after. Start on level 1 under Practice → Bridge Master.",
          },
          {
            name: "Bridge Base Online",
            href: "https://www.bridgebase.com/",
            host: "bridgebase.com",
            why: "Nothing replaces playing hands. Robots bid sensibly and never mind waiting while you think.",
          },
          {
            name: "Bridge Bum: declarer play",
            href: `${BUM}/bridge_declarer_play.php`,
            host: "bridgebum.com",
            why: "The standard techniques — finesses, ruffing losers, establishing a suit — each with an example.",
          },
        ],
      },
    },
  },

  intermediate: {
    blurb: "You're comfortable at the table. This is where conventions come in, defense becomes a conversation with partner, and declarer play gets a plan.",
    skills: {
      bidding: {
        focus: "The conventions everyone plays: Stayman, Jacoby transfers, takeout doubles, overcalls, and competitive bidding.",
        links: [
          {
            name: "Bridge Bum: conventions",
            href: `${BUM}/bridge_bidding_conventions.php`,
            host: "bridgebum.com",
            why: "The standard reference for conventions. Look up anything an opponent alerts.",
          },
          {
            name: "Bridge Bum: Stayman",
            href: `${BUM}/stayman.php`,
            host: "bridgebum.com",
            why: "The convention you'll use most after partner opens 1NT. Its sister, Jacoby transfers, is linked from the same page."
          },
          {
            name: "Pavlicek's bidding practice",
            href: `${RP}/rpbp.htm`,
            host: "rpbridge.net",
            why: "Pairs of hands to bid with a partner, then compare your auction with his.",
          },
        ],
      },
      defense: {
        focus: "Attitude and count signals, leads against notrump versus suit contracts, and working out declarer's hand from the bidding.",
        links: [
          {
            name: "Pavlicek's bridge lessons",
            href: `${RP}/rpil.htm`,
            host: "rpbridge.net",
            why: "Full lessons on opening leads and signalling, with separate notrump and suit-contract material.",
          },
          {
            name: "ACBL lesson library",
            href: "https://www.acbl.org/cg-lessons/",
            host: "acbl.org",
            why: "Filter to Defense, Intermediate for short lessons on signals and leads, each with hands to try.",
          },
          {
            name: "Pavlicek's quizzes",
            href: `${RP}/rpqz.htm`,
            host: "rpbridge.net",
            why: "Self-scoring quizzes across bidding, play and defense — find out what you don't know yet.",
          },
        ],
      },
      declaring: {
        focus: "Hold-up plays, entries, ruffing in the short hand, and choosing between two lines.",
        links: [
          {
            name: "Bridge Master and Just Declare on BBO",
            href: BBO_PRACTICE,
            host: "bridgebase.com",
            why: "Work through Bridge Master levels 2–3, then try Solitaire → Just Declare to play real deals as declarer.",
          },
          {
            name: "Pavlicek's card play techniques",
            href: `${RP}/rppt.htm`,
            host: "rpbridge.net",
            why: "Each technique — hold-ups, safety plays, endplays — explained and then shown in a deal.",
          },
          {
            name: "Pavlicek's training drills",
            href: `${RP}/rptd.htm`,
            host: "rpbridge.net",
            why: "Quick repetition drills on suit combinations until the right play becomes automatic.",
          },
        ],
      },
    },
  },

  advanced: {
    blurb: "You've played a lot of bridge. Get better now by studying how experts think: slam bidding, defensive inference, and the odds.",
    skills: {
      bidding: {
        focus: "A complete system (2/1 or Precision), slam tools like Keycard Blackwood and splinters, and judgement in competitive auctions.",
        links: [
          {
            name: "Bridge Bum: bidding systems",
            href: `${BUM}/bridge_bidding_systems.php`,
            host: "bridgebum.com",
            why: "2/1 Game Force, Precision and others laid out side by side. Pick one with your partner.",
          },
          {
            name: "Bridge Winners",
            href: "https://bridgewinners.com/",
            host: "bridgewinners.com",
            why: "Where the experts argue in public. The bidding polls show you how a hundred strong players would bid your hand.",
          },
        ],
      },
      defense: {
        focus: "Suit-preference signals, counting declarer's hand, false-carding, and finding the defense that beats the contract rather than the obvious one.",
        links: [
          {
            name: "Pavlicek's advanced lessons",
            href: `${RP}/rppl.htm`,
            host: "rpbridge.net",
            why: "Lessons on inference and counting, written for players who already know the basics cold.",
          },
          {
            name: "BBO Vugraph",
            href: "https://www.bridgebase.com/vugraph/schedule.php",
            host: "bridgebase.com",
            why: "Watch world championships live and free, with commentary. See what experts lead and signal, then work out why.",
          },
          {
            name: "Pavlicek's puzzles",
            href: `${RP}/rppz.htm`,
            host: "rpbridge.net",
            why: "Hard single-dummy and double-dummy problems. Several are defense problems in disguise.",
          },
        ],
      },
      declaring: {
        focus: "Safety plays, endplays, squeezes, and playing the percentages when there's no sure line.",
        links: [
          {
            name: "Bridge Master levels 4–5 on BBO",
            href: BBO_PRACTICE,
            host: "bridgebase.com",
            why: "The top levels are genuinely expert problems: squeezes, trump coups and deceptive play.",
          },
          {
            name: "Pavlicek's advanced play",
            href: "https://rpbridge.net/rp4w.htm",
            host: "rpbridge.net",
            why: "Endplays, squeezes and coups, each built up step by step from a simple position.",
          },
          {
            name: "Pavlicek's odds & theory",
            href: `${RP}/rpot.htm`,
            host: "rpbridge.net",
            why: "Suit-split probabilities and the maths of combining chances, so that \"the percentage play\" means something.",
          },
        ],
      },
    },
  },
};

/* ------------------------------------------------------------------------- */
/* Practice problems. Each answer was worked out by hand: count the points, */
/* count the cards, count the tricks.                                        */
/* ------------------------------------------------------------------------- */

export const PROBLEMS: Problem[] = [
  // ---- Novice: the rules ----
  {
    id: "n-tricks",
    level: "novice",
    skill: "rules",
    prompt: "Your side is declaring 4♥. How many tricks do you need to take?",
    options: ["4", "7", "10", "13"],
    answer: 2,
    explanation: "Every contract counts tricks above the first six (\"the book\"). 4♥ promises 6 + 4 = 10 tricks with hearts as trumps.",
  },
  {
    id: "n-rank",
    level: "novice",
    skill: "rules",
    prompt: "In the auction, which of these outranks the others at the same level?",
    options: ["♠ Spades", "♥ Hearts", "Notrump", "♣ Clubs"],
    answer: 2,
    explanation: "From lowest to highest: ♣, ♦, ♥, ♠, then notrump. So 2NT outranks 2♠, and over 2NT you have to go to the three level.",
  },
  {
    id: "n-follow",
    level: "novice",
    skill: "rules",
    prompt: "A heart is led and you have no hearts left. What may you play?",
    options: [
      "You must play a trump",
      "Any card in your hand",
      "Your lowest card",
      "Nothing — you skip the trick",
    ],
    answer: 1,
    explanation: "You only have to follow suit if you can. With no hearts, play any card: a trump to try to win the trick, or a discard from another suit.",
  },
  {
    id: "n-lead",
    level: "novice",
    skill: "rules",
    prompt: "Who makes the opening lead once the auction is over?",
    options: [
      "Declarer",
      "The player to declarer's left",
      "The dummy",
      "Whoever opened the bidding",
    ],
    answer: 1,
    explanation: "The defender on declarer's left leads first. Only then does dummy go face up, so the opening lead is made without seeing it.",
  },
  {
    id: "n-hcp",
    level: "novice",
    skill: "rules",
    prompt: "How many high-card points does this hand have?",
    hand: { S: "AKJ4", H: "Q93", D: "K82", C: "J75" },
    options: ["12", "13", "14", "15"],
    answer: 2,
    explanation: "Ace 4, king 3, queen 2, jack 1. Spades A+K+J = 8, hearts Q = 2, diamonds K = 3, clubs J = 1, for 14 in total. That's plenty to open the bidding.",
  },
  {
    id: "n-end",
    level: "novice",
    skill: "rules",
    prompt: "When is the auction over?",
    options: [
      "After each player has bid once",
      "When someone bids game",
      "After three passes in a row following a bid",
      "After four rounds of bidding",
    ],
    answer: 2,
    explanation: "Once someone has bid, three passes in a row end the auction and the last bid is the contract. Four passes at the start mean nobody bid, and the hand is thrown in.",
  },

  // ---- Beginner ----
  {
    id: "b-open-major",
    level: "beginner",
    skill: "bidding",
    prompt: "You're the dealer. What do you open?",
    hand: { S: "KQ953", H: "A4", D: "K72", C: "J86" },
    options: ["Pass", "1♠", "1NT", "2♠"],
    answer: 1,
    explanation: "13 high-card points and five spades: open 1♠. 13 points is too few for 1NT (15–17), so open your five-card major. 2♠ would be a weak two-bid, showing six spades and fewer points.",
  },
  {
    id: "b-open-nt",
    level: "beginner",
    skill: "bidding",
    prompt: "You're the dealer. What do you open?",
    hand: { S: "KJ5", H: "AQ4", D: "KT83", C: "Q92" },
    options: ["1♣", "1♦", "1NT", "2NT"],
    answer: 2,
    explanation: "15 points with a balanced shape (4-3-3-3) is exactly a 1NT opening (15–17). It describes your whole hand in one bid, and partner can usually place the contract.",
  },
  {
    id: "b-raise",
    level: "beginner",
    skill: "bidding",
    prompt: "Partner opens 1♥ and the next player passes. What do you bid?",
    auction: ["1♥", "Pass", "?"],
    hand: { S: "Q84", H: "KT62", D: "J953", C: "73" },
    options: ["Pass", "1♠", "2♥", "4♥"],
    answer: 2,
    explanation: "Six points and four-card support: raise to 2♥. Telling partner about the fit straight away is the most useful thing you can do, and 2♥ limits you to 6–9 points.",
  },
  {
    id: "b-lead-nt",
    level: "beginner",
    skill: "defense",
    prompt: "The opponents bid 1NT – 3NT. What do you lead?",
    auction: ["1NT", "Pass", "3NT", "All pass"],
    hand: { S: "82", H: "KQJT4", D: "763", C: "952" },
    options: ["♠8", "♥K", "♥4", "♣9"],
    answer: 1,
    explanation: "Against notrump, lead your long suit. With a strong sequence (K-Q-J), lead the top card. The ♥K forces out the ace and sets up four more heart tricks, while a low heart could let declarer win cheaply with something like the ♥9.",
  },
  {
    id: "b-third-hand",
    level: "beginner",
    skill: "defense",
    prompt: "Against 4♥, partner leads the ♠2. Dummy has ♠7 5 3 and plays the 3. You hold ♠Q J 4. Which card do you play?",
    options: ["♠Q", "♠J", "♠4"],
    answer: 1,
    explanation: "Third hand high, but with touching honors play the lower one. The ♠J does the same job as the queen, and if declarer wins with the king, partner can work out that you hold the queen.",
  },
  {
    id: "b-count",
    level: "beginner",
    skill: "declaring",
    prompt: "You have ♠A K Q 3 in your hand and ♠6 4 2 in dummy. If the opponents' six spades split 3–3, how many spade tricks can you take?",
    options: ["3", "4", "5", "7"],
    answer: 1,
    explanation: "Cash the A, K and Q. With a 3–3 split that draws all six of their spades, so your 3 becomes a winner too, for four tricks. Counting these \"length\" tricks is how notrump contracts get made.",
  },
  {
    id: "b-finesse",
    level: "beginner",
    skill: "declaring",
    prompt: "Dummy has ♥A Q and you have ♥5 2. How do you give yourself the best chance of two heart tricks?",
    options: [
      "Cash the ace, then lead the queen",
      "Lead low toward dummy and play the queen if the next player plays low",
      "Lead the queen from dummy",
      "Lead the ace and hope the king falls",
    ],
    answer: 1,
    explanation: "This is the finesse. Lead toward the A-Q, and if the player on your left has the king, the queen wins. It works about half the time. Cashing the ace first only wins if the king is a singleton.",
  },

  // ---- Intermediate ----
  {
    id: "i-stayman",
    level: "intermediate",
    skill: "bidding",
    prompt: "Partner opens 1NT (15–17) and the next player passes. What do you bid?",
    auction: ["1NT", "Pass", "?"],
    hand: { S: "KJ84", H: "QT63", D: "A5", C: "763" },
    options: ["3NT", "2♣", "2♥", "4♠"],
    answer: 1,
    explanation: "With 10 points you want game, and with both four-card majors you want to know whether partner has one too. 2♣ is Stayman: partner shows a major if they have one, and you bid game in the fit (or 3NT without one). 2♥ would be a transfer to spades, promising five.",
  },
  {
    id: "i-transfer",
    level: "intermediate",
    skill: "bidding",
    prompt: "Partner opens 1NT and the next player passes. Playing Jacoby transfers, what do you bid first?",
    auction: ["1NT", "Pass", "?"],
    hand: { S: "J97532", H: "4", D: "J85", C: "Q62" },
    options: ["Pass", "2♣", "2♥", "2♠"],
    answer: 2,
    explanation: "2♥ is a transfer: it asks partner to bid 2♠, and then you pass. With this weak hand you want to play in spades, and the transfer makes the strong 1NT hand declarer, so the opening lead comes up to their honors.",
  },
  {
    id: "i-double",
    level: "intermediate",
    skill: "bidding",
    prompt: "The opponent on your right opens 1♥. What do you bid?",
    auction: ["1♥", "?"],
    hand: { S: "KJ84", H: "5", D: "AQ63", C: "KT72" },
    options: ["1♠", "1NT", "Double", "2♦"],
    answer: 2,
    explanation: "This is the classic takeout double: opening values, shortness in their suit, and support for all three of the others. It asks partner to choose the suit. 1NT would promise a heart stopper, and 1♠ needs a five-card suit.",
  },
  {
    id: "i-lead-suit",
    level: "intermediate",
    skill: "defense",
    prompt: "The opponents bid 1♠ – 2♠ – 4♠. What do you lead?",
    auction: ["1♠", "Pass", "2♠", "Pass", "4♠", "All pass"],
    hand: { S: "73", H: "KQJ5", D: "A842", C: "T64" },
    options: ["♥K", "♦A", "♦2", "♥5"],
    answer: 0,
    explanation: "The ♥K is safe and constructive: it sets up two heart tricks while you still hold the ♦A as an entry. Leading away from an ace against a suit contract (♦2) is a classic way to give a trick away, and cashing the ♦A first gives up control of the suit.",
  },
  {
    id: "i-attitude",
    level: "intermediate",
    skill: "defense",
    prompt: "Against 4♠, partner leads the ♥K. You hold ♥8 3 2 and the ♦A Q, and you'd like partner to switch to diamonds. Playing standard signals, which heart do you play?",
    options: ["♥8", "♥3", "♥2"],
    answer: 2,
    explanation: "An attitude signal: a high card encourages and a low card discourages. Play your lowest, the ♥2, to say \"not hearts\". Partner can then look at dummy and find the diamond switch.",
  },
  {
    id: "i-holdup",
    level: "intermediate",
    skill: "declaring",
    prompt: "You're in 3NT. The opening lead is the ♠K. You hold ♠A 7 3 and dummy has ♠8 5. You must lose the lead once to set up your diamonds. When do you win the ♠A?",
    options: ["Win the first trick", "Duck once, win the second", "Duck twice, win the third"],
    answer: 2,
    explanation: "The Rule of 7: subtract your side's cards in the suit (5) from 7, and hold up that many times (2). By the time the defenders win their diamond trick, the player who gets in has probably run out of spades and can't lead one back to partner's long suit.",
  },
  {
    id: "i-ruff",
    level: "intermediate",
    skill: "declaring",
    prompt: "You're in 4♠ with ♥A 8 4 3 in hand opposite a singleton heart in dummy. Dummy has three small trumps. After winning the ♥A, what's the plan?",
    options: [
      "Draw all the trumps first, then deal with hearts",
      "Ruff your losing hearts in dummy before drawing all the trumps",
      "Lead hearts from hand and hope they split 3–3",
    ],
    answer: 1,
    explanation: "Ruffing in the short hand makes extra tricks. Each heart ruffed in dummy is a trick you would otherwise have lost. If you draw trumps first, dummy's trumps go with them and the losers stay losers.",
  },

  // ---- Advanced ----
  {
    id: "a-jacoby2nt",
    level: "advanced",
    skill: "bidding",
    prompt: "Partner opens 1♠. Playing 2/1 with Jacoby 2NT and splinters, what do you bid?",
    auction: ["1♠", "Pass", "?"],
    hand: { S: "KQ84", H: "A3", D: "K962", C: "QT5" },
    options: ["4♠", "3♠", "2NT", "2♣"],
    answer: 2,
    explanation: "With 14 points and four trumps you're going to game, and slam is possible. Jacoby 2NT shows a game-forcing raise and asks opener to describe their hand. You have no singleton, so a splinter is out. 4♠ would be a weak, preemptive raise and 3♠ a limit raise.",
  },
  {
    id: "a-splinter",
    level: "advanced",
    skill: "bidding",
    prompt: "Partner opens 1♥ and you jump to 4♦, playing splinters. What have you told partner?",
    auction: ["1♥", "Pass", "4♦"],
    options: [
      "A long diamond suit and a weak hand",
      "Heart support, game values, and a singleton or void in diamonds",
      "A diamond control, asking about slam",
      "A request for a diamond stopper",
    ],
    answer: 1,
    explanation: "An unusual double jump in a new suit is a splinter: four-card support, enough for game, and shortness in the suit you bid. Opener can now judge slam. Honors facing your singleton are wasted, and aces and kings elsewhere are gold.",
  },
  {
    id: "a-rkcb",
    level: "advanced",
    skill: "bidding",
    prompt: "Hearts are agreed. You bid 4NT, Roman Keycard Blackwood (1430). Partner answers 5♦. What does that show?",
    options: [
      "0 or 3 keycards",
      "1 or 4 keycards",
      "2 keycards without the trump queen",
      "2 keycards with the trump queen",
    ],
    answer: 0,
    explanation: "In 1430 responses: 5♣ = 1 or 4, 5♦ = 3 or 0, 5♥ = 2 without the queen, 5♠ = 2 with it. The five keycards are the four aces plus the trump king. The bidding almost always tells you which of the two numbers it is.",
  },
  {
    id: "a-suitpref",
    level: "advanced",
    skill: "defense",
    prompt: "Against 4♠, partner leads the ♦A. Dummy has a singleton diamond and ♥K 6 4. You hold ♦9 7 5 3 2 and the ♥A Q, sitting over dummy's king. Which diamond do you play?",
    options: ["♦9", "♦5", "♦2"],
    answer: 0,
    explanation: "With a singleton in dummy, attitude and count signals tell partner nothing useful, so your card is suit preference. A high card asks for the higher of the other two side suits (hearts), and a low one for the lower (clubs). The ♦9 asks for a heart switch, through dummy's king to your ace-queen.",
  },
  {
    id: "a-cover",
    level: "advanced",
    skill: "defense",
    prompt: "Dummy has ♥Q J T 9 and declarer leads the ♥Q from dummy. You hold ♥K 7 4 right behind it. What do you play?",
    options: ["Cover with the ♥K", "Play low"],
    answer: 1,
    explanation: "Cover an honor with an honor only when it might promote a card for your side. With J-10-9 behind the queen in dummy there's nothing to promote, so covering can't gain. If partner has the ace, it costs: your king and partner's ace fall on the same trick. The rule of thumb: cover the last of touching honors, not the first.",
  },
  {
    id: "a-drop",
    level: "advanced",
    skill: "declaring",
    prompt: "You hold ♥A K J 5 4 opposite dummy's ♥T 8 3 2, missing the queen. You have no clues from the bidding and no entry problems. How do you play the suit?",
    options: [
      "Cash the ace and king, playing for the queen to drop",
      "Lead toward the jack and finesse",
      "Lead the ten and let it run",
    ],
    answer: 0,
    explanation: "\"Eight ever, nine never.\" With nine cards missing the queen, cashing the top cards wins slightly more often than finessing, because a doubleton queen falls. Cash the ace first: if an opponent shows out, you know where the queen is and can finesse anyway. With eight cards, you finesse.",
  },
  {
    id: "a-rule11",
    level: "advanced",
    skill: "defense",
    prompt: "Against 3NT, partner leads the ♠7, which you play as fourth-best. Using the Rule of 11, how many spades higher than the 7 are held by dummy, you, and declarer together?",
    options: ["3", "4", "5", "7"],
    answer: 1,
    explanation: "Subtract the card led from 11: 11 − 7 = 4. Those four higher cards are split between dummy, you and declarer. Count the ones you can see in dummy and your own hand, and the rest are in declarer's hand.",
  },
];

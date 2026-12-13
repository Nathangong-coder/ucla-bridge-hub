/**
 * Everything factual about the club lives here, so a room change or a new
 * Discord invite is a one-line edit rather than a hunt through four pages.
 */

export const CLUB = {
  name: "Bridge Club @ UCLA",
  discord: "https://discord.gg/BXm7HPEuHQ",
  instagram: "https://www.instagram.com/bridgeclubucla/",
  instagramHandle: "@bridgeclubucla",
  meets: {
    day: "Fridays",
    time: "6–8 PM",
    place: "Posted on Discord & Instagram",
    placeShort: "Room posted weekly",
  },
  pay: {
    rate: "$15",
    unit: "an hour",
    condition:
      "Paid to members who attend at least half of that quarter's sessions.",
  },
} as const;

export const SUITS = [
  { glyph: "♠", red: false, label: "spades" },
  { glyph: "♥", red: true, label: "hearts" },
  { glyph: "♦", red: true, label: "diamonds" },
  { glyph: "♣", red: false, label: "clubs" },
] as const;

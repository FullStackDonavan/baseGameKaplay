// src/prompts/versePrompts.js

export const versePrompts = [
  {
    verse: "For God so loved the ___ that He gave His only Son.",
    answer: "world"
  },
  // Add more prompts here as needed
];

export function getPromptForBoundary(boundaryName) {
  // For now, return the first prompt for any named boundary
  // You can expand this to map boundary names to specific prompts
  return versePrompts[0];
}

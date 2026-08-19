import { games } from "./games.js";

export const rewards = games.map((game) => ({
  id: `${game.id}-explorer`,
  gameId: game.id,
  name: `${game.name} Explorer`,
  description: `Completed the ${game.name} learning experience.`,
  icon: "BD",
  skills: game.benefits.slice(0, 5),
  criteria: "Complete video, AR or visual learning, quiz, memory and puzzle.",
}));

export function rewardForGame(gameId) {
  return rewards.find((reward) => reward.gameId === gameId);
}

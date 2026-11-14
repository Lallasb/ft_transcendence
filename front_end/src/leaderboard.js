
export const PLAYERS = Array.from({ length: 20 }, ( _ , index ) => {
  
  const rank = index + 1;
  const wins = Math.max(12, 96 - index * 3);
  const played = wins + 8 + index;

  return {
    nick: "jilali",
    played,
    wins,
    losses: played - wins,
    score: wins * 100 - index * 17,
  };

});

export const score = (stats) => (stats.wins ?? 0) * 100 - (stats.losses ?? 0) * 10;

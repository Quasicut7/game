import React from 'react';

interface GameStatsProps {
  gameHistory: Array<{word: string; team: string; action: string; round: number}>;
  roundNumber: number;
  scores: { team1: number; team2: number };
}

export const GameStats: React.FC<GameStatsProps> = ({
  gameHistory,
  roundNumber
}) => {
  const correctGuesses = gameHistory.filter(h => h.action === 'correct').length;
  const tabooViolations = gameHistory.filter(h => h.action === 'taboo').length;
  const team1Correct = gameHistory.filter(h => h.team === 'team1' && h.action === 'correct').length;
  const team2Correct = gameHistory.filter(h => h.team === 'team2' && h.action === 'correct').length;

  return (
    <div className="backdrop-blur-sm rounded-xl p-4 bg-white bg-opacity-20">
      <h3 className="text-lg font-bold mb-3 text-white">Game Stats</h3>
      
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-300">{team1Correct}</div>
          <div className="opacity-80 text-white">Blue Correct</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-300">{team2Correct}</div>
          <div className="opacity-80 text-white">Red Correct</div>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs opacity-80 text-white">
        <div className="flex justify-between">
          <span>Round:</span>
          <span>{roundNumber}</span>
        </div>
        <div className="flex justify-between">
          <span>Total Correct:</span>
          <span>{correctGuesses}</span>
        </div>
        <div className="flex justify-between">
          <span>Taboo Violations:</span>
          <span>{tabooViolations}</span>
        </div>
      </div>
    </div>
  );
};
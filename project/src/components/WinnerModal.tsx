import React from 'react';
// Component not used in current App

interface Team {
  id: number;
  name: string;
  score: number;
  color: string;
  members: Array<{ name: string; isDescriber: boolean }>;
}

interface WinnerModalProps {
  winner: Team;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

export const WinnerModal: React.FC<WinnerModalProps> = ({
  winner,
  onPlayAgain,
  onNewGame,
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full mx-auto overflow-hidden transform animate-bounce">
        {/* Confetti Effect */}
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random() * 2}s`,
              }}
            >
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className={`bg-gradient-to-r ${winner.color} text-white p-8 text-center relative`}>
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
            <Trophy className="w-16 h-16 text-yellow-300 animate-bounce" />
          </div>
          <div className="mt-12">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-2">
              🎉 WINNER! 🎉
            </h1>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {winner.name}
            </h2>
            <p className="text-xl opacity-90">
              Final Score: {winner.score} points
            </p>
          </div>
        </div>

        {/* Team Members */}
        <div className="p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">
            Winning Team Members
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
            {winner.members.map((member, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-gray-100 rounded-xl"
              >
                <span className="font-semibold text-gray-800">{member.name}</span>
                <span className="px-3 py-1 bg-yellow-400 text-yellow-900 rounded-full text-sm font-bold">
                  🏆 Champion
                </span>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={onPlayAgain}
              className="flex items-center justify-center space-x-3 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl font-bold text-lg transform transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg"
            >
              <RotateCcw className="w-6 h-6" />
              <span>Play Again</span>
            </button>

            <button
              onClick={onNewGame}
              className="flex items-center justify-center space-x-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-bold text-lg transform transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg"
            >
              <Users className="w-6 h-6" />
              <span>New Teams</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
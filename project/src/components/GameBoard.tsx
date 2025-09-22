import React from 'react';
import { Card, CardContent } from './ui/Card';

interface GameBoardProps {
  currentWord: string;
  tabooWords: string[];
  isGameActive: boolean;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  currentWord,
  tabooWords,
  isGameActive,
}) => {
  return (
    <div className="flex flex-col items-center space-y-6 w-full max-w-2xl mx-auto">
      {/* Current Word Card */}
      <Card className={`w-full transform transition-all duration-500 ${
        isGameActive ? 'animate-pulse scale-105' : 'scale-100'
      }`}>
        <CardContent className="p-8 bg-gradient-to-br from-yellow-400 to-orange-500 text-white text-center">
          <h2 className="text-5xl md:text-6xl font-extrabold mb-2 drop-shadow-lg">
            {currentWord || "Waiting for game..."}
          </h2>
          <p className="text-lg opacity-90 font-medium">Current Word</p>
        </CardContent>
      </Card>

      {/* Taboo Words Card */}
      {tabooWords.length > 0 && (
        <Card className="w-full transform transition-all duration-300 hover:scale-102">
          <CardContent className="p-6 bg-gradient-to-br from-red-500 to-pink-600 text-white">
            <div className="flex items-center justify-center mb-4">
              <div className="flex-1 h-0.5 bg-white bg-opacity-30"></div>
              <div className="mx-4 flex items-center space-x-2">
                <div className="w-3 h-3 bg-white rounded-full opacity-60"></div>
                <h3 className="text-2xl font-bold text-center drop-shadow px-2">
                  TABOO WORDS
                </h3>
                <div className="w-3 h-3 bg-white rounded-full opacity-60"></div>
              </div>
              <div className="flex-1 h-0.5 bg-white bg-opacity-30"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {tabooWords.map((word, index) => (
                <div
                  key={index}
                  className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3 text-center transform transition-transform hover:scale-105"
                >
                  <span className="text-xl font-semibold">{word}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
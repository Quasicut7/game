import React, { useState } from 'react';
import { Card } from './ui/Card';

interface MultiplayerSetupProps {
  onJoinGame: (playerName: string, teamChoice: number | 'random') => void;
  isConnected: boolean;
}

export const MultiplayerSetup: React.FC<MultiplayerSetupProps> = ({
  onJoinGame,
  isConnected
}) => {
  const [playerName, setPlayerName] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<number | 'random' | null>(null);

  const handleTeamSelect = (teamChoice: number | 'random') => {
    if (playerName.trim()) {
      onJoinGame(playerName.trim(), teamChoice);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-900">
      <Card className="w-full max-w-md p-8 backdrop-blur-sm bg-gray-800 bg-opacity-95 text-white">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold mb-2 text-white">
            TABOO
          </h1>
          <p className="text-gray-300">Multiplayer Game</p>
        </div>

        <div className="mb-6">
          <div className={`flex items-center justify-center space-x-2 p-3 rounded-lg ${
            isConnected ? 'bg-green-800 text-green-200' : 'bg-red-800 text-red-200'
          }`}>
            <div className={`w-3 h-3 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`}></div>
            <span className="font-medium">
              {isConnected ? 'Connected to server' : 'Connecting...'}
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label htmlFor="playerName" className="block text-sm font-medium mb-2 text-gray-300">
              Enter your name
            </label>
            <input
              type="text"
              id="playerName"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              placeholder="Your name"
              required
              disabled={!isConnected}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-3 text-gray-300">
              Choose your team
            </label>
            <div className="grid grid-cols-1 gap-3">
              <button
                onClick={() => handleTeamSelect(1)}
                disabled={!isConnected || !playerName.trim()}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Join Team Blue
              </button>
              <button
                onClick={() => handleTeamSelect(2)}
                disabled={!isConnected || !playerName.trim()}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Join Team Red
              </button>
              <button
                onClick={() => handleTeamSelect('random')}
                disabled={!isConnected || !playerName.trim()}
                className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Random Team
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-400">
          <p>Choose your team or let it be random</p>
          <p className="mt-2">Game starts when host clicks "Start Game"</p>
        </div>
      </Card>
    </div>
  );
};
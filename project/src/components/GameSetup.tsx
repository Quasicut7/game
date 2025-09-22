import React, { useState } from 'react';
// Component not used in current App

interface Player {
  name: string;
  teamId: number;
}

interface GameSetupProps {
  onStartGame: (players: Player[]) => void;
}

export const GameSetup: React.FC<GameSetupProps> = ({ onStartGame }) => {
  const [team1Players, setTeam1Players] = useState<string[]>(['']);
  const [team2Players, setTeam2Players] = useState<string[]>(['']);

  const addPlayer = (teamId: number) => {
    if (teamId === 1) {
      setTeam1Players([...team1Players, '']);
    } else {
      setTeam2Players([...team2Players, '']);
    }
  };

  const removePlayer = (teamId: number, index: number) => {
    if (teamId === 1) {
      const newPlayers = team1Players.filter((_, i) => i !== index);
      setTeam1Players(newPlayers.length === 0 ? [''] : newPlayers);
    } else {
      const newPlayers = team2Players.filter((_, i) => i !== index);
      setTeam2Players(newPlayers.length === 0 ? [''] : newPlayers);
    }
  };

  const updatePlayer = (teamId: number, index: number, name: string) => {
    if (teamId === 1) {
      const newPlayers = [...team1Players];
      newPlayers[index] = name;
      setTeam1Players(newPlayers);
    } else {
      const newPlayers = [...team2Players];
      newPlayers[index] = name;
      setTeam2Players(newPlayers);
    }
  };

  const handleStartGame = () => {
    const allPlayers: Player[] = [
      ...team1Players
        .filter(name => name.trim() !== '')
        .map(name => ({ name: name.trim(), teamId: 1 })),
      ...team2Players
        .filter(name => name.trim() !== '')
        .map(name => ({ name: name.trim(), teamId: 2 })),
    ];

    if (allPlayers.filter(p => p.teamId === 1).length >= 2 && 
        allPlayers.filter(p => p.teamId === 2).length >= 2) {
      onStartGame(allPlayers);
    }
  };

  const canStartGame = () => {
    const team1Valid = team1Players.filter(name => name.trim() !== '').length >= 2;
    const team2Valid = team2Players.filter(name => name.trim() !== '').length >= 2;
    return team1Valid && team2Valid;
  };

  const TeamSetup = ({ 
    teamId, 
    players, 
    teamName, 
    teamColor 
  }: { 
    teamId: number; 
    players: string[]; 
    teamName: string; 
    teamColor: string;
  }) => (
    <div className={`bg-gradient-to-br ${teamColor} p-6 rounded-2xl shadow-xl text-white`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-white bg-opacity-20 rounded-full p-2">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold">{teamName}</h2>
        </div>
        <button
          onClick={() => addPlayer(teamId)}
          className="bg-white bg-opacity-20 hover:bg-opacity-30 p-2 rounded-full transition-all duration-200 hover:scale-105"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3">
        {players.map((player, index) => (
          <div key={index} className="flex items-center space-x-3">
            <div className="flex-1">
              <input
                type="text"
                value={player}
                onChange={(e) => updatePlayer(teamId, index, e.target.value)}
                placeholder={`Player ${index + 1} name`}
                className="w-full px-4 py-3 rounded-lg bg-white bg-opacity-20 backdrop-blur-sm border border-white border-opacity-30 text-white placeholder-white placeholder-opacity-70 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 focus:bg-opacity-30 transition-all duration-200"
              />
            </div>
            {players.length > 1 && (
              <button
                onClick={() => removePlayer(teamId, index)}
                className="bg-red-500 hover:bg-red-600 p-2 rounded-lg transition-all duration-200 hover:scale-105"
              >
                <Minus className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 text-sm opacity-80">
        <p>Minimum 2 players per team</p>
        <p>Current players: {players.filter(name => name.trim() !== '').length}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-6xl md:text-8xl font-extrabold text-white mb-4 drop-shadow-lg">
            TABOO
          </h1>
          <p className="text-xl text-white opacity-90 font-medium">
            Set up your teams and get ready to play!
          </p>
        </div>

        {/* Team Setup */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <TeamSetup
            teamId={1}
            players={team1Players}
            teamName="Team Blue"
            teamColor="from-blue-500 to-blue-700"
          />
          <TeamSetup
            teamId={2}
            players={team2Players}
            teamName="Team Red"
            teamColor="from-red-500 to-red-700"
          />
        </div>

        {/* Start Game Button */}
        <div className="text-center">
          <button
            onClick={handleStartGame}
            disabled={!canStartGame()}
            className={`px-12 py-4 rounded-2xl font-extrabold text-2xl text-white shadow-2xl transform transition-all duration-300 ${
              canStartGame()
                ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 hover:scale-105 active:scale-95'
                : 'bg-gray-500 cursor-not-allowed opacity-50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <Play className="w-8 h-8" />
              <span>Start Playing!</span>
            </div>
          </button>
          
          {!canStartGame() && (
            <p className="mt-4 text-white opacity-80 text-lg">
              Each team needs at least 2 players to start
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
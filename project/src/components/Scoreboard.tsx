import React from 'react';
// Component not used in current App
import { Card, CardContent } from './ui/Card';

interface Team {
  id: number;
  name: string;
  score: number;
  color: string;
  members: Array<{ name: string; isDescriber: boolean }>;
}

interface ScoreboardProps {
  teams: Team[];
  maxScore: number;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({ teams, maxScore }) => {
  const getProgressPercentage = (score: number) => {
    return Math.min((score / maxScore) * 100, 100);
  };

  const getLeadingTeam = () => {
    return teams.reduce((leader, team) => 
      team.score > leader.score ? team : leader
    );
  };

  const leadingTeam = getLeadingTeam();

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teams.map((team) => (
          <Card
            key={team.id}
            className={`transform transition-all duration-500 hover:scale-105 ${
              team.id === leadingTeam.id && team.score > 0
                ? 'ring-4 ring-yellow-400 shadow-lg shadow-yellow-200'
                : ''
            }`}
          >
            <CardContent className={`p-6 bg-gradient-to-br ${team.color} text-white relative overflow-hidden`}>
              {/* Leading indicator */}
              {team.id === leadingTeam.id && team.score > 0 && (
                <div className="absolute top-2 right-2">
                  <Star className="w-8 h-8 text-yellow-300 animate-pulse" fill="currentColor" />
                </div>
              )}

              {/* Team Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white bg-opacity-20 rounded-full">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">{team.name}</h3>
                    <p className="text-sm opacity-80">{team.members.length} players</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-extrabold tabular-nums">{team.score}</div>
                  <p className="text-sm opacity-80">points</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Progress to {maxScore}</span>
                  <span>{getProgressPercentage(team.score).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-white bg-opacity-20 rounded-full h-3">
                  <div
                    className="bg-white bg-opacity-80 h-3 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${getProgressPercentage(team.score)}%` }}
                  ></div>
                </div>
              </div>

              {/* Team Members */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm uppercase tracking-wide opacity-80">
                  Team Members
                </h4>
                <div className="space-y-1">
                  {team.members.map((member, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-2 rounded-lg ${
                        member.isDescriber
                          ? 'bg-white bg-opacity-25 ring-2 ring-white ring-opacity-50'
                          : 'bg-white bg-opacity-10'
                      }`}
                    >
                      <span className="font-medium">{member.name}</span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          member.isDescriber
                            ? 'bg-yellow-400 text-yellow-900'
                            : 'bg-white bg-opacity-20'
                        }`}
                      >
                        {member.isDescriber ? '🎯 Describer' : '👂 Listener'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Game Progress */}
      <div className="mt-6 text-center">
        <div className="inline-flex items-center space-x-2 bg-white bg-opacity-90 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg">
          <Trophy className="w-6 h-6 text-yellow-600" />
          <span className="text-lg font-semibold text-gray-800">
            First to {maxScore} points wins!
          </span>
        </div>
      </div>
    </div>
  );
};
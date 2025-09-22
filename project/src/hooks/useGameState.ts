import { useState, useCallback } from 'react';
import { getRandomWord, WordCard } from '../data/words';

interface Player {
  name: string;
  teamId: number;
}

interface Team {
  id: number;
  name: string;
  score: number;
  color: string;
  members: Array<{ name: string; isDescriber: boolean }>;
}

interface GameState {
  isSetup: boolean;
  isActive: boolean;
  currentWord: WordCard | null;
  usedWords: string[];
  teams: Team[];
  currentTeamIndex: number;
  currentDescriberIndex: number;
  maxScore: number;
  winner: Team | null;
}

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>({
    isSetup: true,
    isActive: false,
    currentWord: null,
    usedWords: [],
    teams: [],
    currentTeamIndex: 0,
    currentDescriberIndex: 0,
    maxScore: 10,
    winner: null,
  });

  const initializeGame = useCallback((players: Player[]) => {
    const team1Players = players.filter(p => p.teamId === 1);
    const team2Players = players.filter(p => p.teamId === 2);

    const teams: Team[] = [
      {
        id: 1,
        name: "Team Blue",
        score: 0,
        color: "from-blue-500 to-blue-700",
        members: team1Players.map((p, index) => ({
          name: p.name,
          isDescriber: index === 0,
        })),
      },
      {
        id: 2,
        name: "Team Red",
        score: 0,
        color: "from-red-500 to-red-700",
        members: team2Players.map((p, index) => ({
          name: p.name,
          isDescriber: index === 0,
        })),
      },
    ];

    const firstWord = getRandomWord();
    
    setGameState({
      isSetup: false,
      isActive: false,
      currentWord: firstWord,
      usedWords: [firstWord.word],
      teams,
      currentTeamIndex: 0,
      currentDescriberIndex: 0,
      maxScore: 10,
      winner: null,
    });
  }, []);

  const startGame = useCallback(() => {
    setGameState(prev => ({ ...prev, isActive: true }));
  }, []);

  const pauseGame = useCallback(() => {
    setGameState(prev => ({ ...prev, isActive: false }));
  }, []);

  const nextWord = useCallback(() => {
    const newWord = getRandomWord(gameState.usedWords);
    setGameState(prev => ({
      ...prev,
      currentWord: newWord,
      usedWords: [...prev.usedWords, newWord.word],
    }));
  }, [gameState.usedWords]);

  const addScore = useCallback((teamId: number, points: number) => {
    setGameState(prev => {
      const newTeams = prev.teams.map(team => {
        if (team.id === teamId) {
          const newScore = Math.max(0, team.score + points);
          return { ...team, score: newScore };
        }
        return team;
      });

      // Check for winner
      const winner = newTeams.find(team => team.score >= prev.maxScore);

      return {
        ...prev,
        teams: newTeams,
        winner: winner || null,
        isActive: winner ? false : prev.isActive,
      };
    });
  }, []);

  const nextRound = useCallback(() => {
    setGameState(prev => {
      const currentTeam = prev.teams[prev.currentTeamIndex];
      const nextDescriberIndex = (prev.currentDescriberIndex + 1) % currentTeam.members.length;
      const nextTeamIndex = nextDescriberIndex === 0 ? (prev.currentTeamIndex + 1) % prev.teams.length : prev.currentTeamIndex;

      // Update describer roles
      const newTeams = prev.teams.map((team, teamIndex) => {
        if (teamIndex === prev.currentTeamIndex) {
          // Current team - update describer
          return {
            ...team,
            members: team.members.map((member, memberIndex) => ({
              ...member,
              isDescriber: memberIndex === nextDescriberIndex,
            })),
          };
        } else if (teamIndex === nextTeamIndex && nextTeamIndex !== prev.currentTeamIndex) {
          // Next team - set first member as describer if switching teams
          return {
            ...team,
            members: team.members.map((member, memberIndex) => ({
              ...member,
              isDescriber: memberIndex === 0,
            })),
          };
        } else {
          // Other teams - no describers
          return {
            ...team,
            members: team.members.map(member => ({
              ...member,
              isDescriber: false,
            })),
          };
        }
      });

      const newWord = getRandomWord(prev.usedWords);

      return {
        ...prev,
        teams: newTeams,
        currentTeamIndex: nextTeamIndex,
        currentDescriberIndex: nextTeamIndex !== prev.currentTeamIndex ? 0 : nextDescriberIndex,
        currentWord: newWord,
        usedWords: [...prev.usedWords, newWord.word],
        isActive: false,
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      isActive: false,
      teams: prev.teams.map(team => ({
        ...team,
        score: 0,
        members: team.members.map((member, index) => ({
          ...member,
          isDescriber: index === 0,
        })),
      })),
      currentTeamIndex: 0,
      currentDescriberIndex: 0,
      usedWords: [],
      winner: null,
      currentWord: getRandomWord(),
    }));
  }, []);

  const backToSetup = useCallback(() => {
    setGameState({
      isSetup: true,
      isActive: false,
      currentWord: null,
      usedWords: [],
      teams: [],
      currentTeamIndex: 0,
      currentDescriberIndex: 0,
      maxScore: 10,
      winner: null,
    });
  }, []);

  return {
    gameState,
    initializeGame,
    startGame,
    pauseGame,
    nextWord,
    addScore,
    nextRound,
    resetGame,
    backToSetup,
  };
};
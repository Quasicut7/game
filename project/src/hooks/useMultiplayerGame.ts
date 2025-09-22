import { useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface Team {
  id: number;
  name: string;
  score: number;
  color: string;
  members: Array<{ name: string; isDescriber: boolean }>;
}

interface GameState {
  isConnected: boolean;
  isSetup: boolean;
  isActive: boolean;
  roundActive: boolean;
  currentWord: string;
  tabooWords: string[];
  teams: Team[];
  currentTeamIndex: number;
  timeLeft: number;
  scores: { team1: number; team2: number };
  winner: string | null;
  playerName: string;
  roundNumber: number;
  gameHistory: Array<{word: string; team: string; action: string; round: number}>;
  notifications: string[];
  connectionStatus: 'connected' | 'connecting' | 'disconnected';
  isHost: boolean;
  showInstructions: boolean;
}

export const useMultiplayerGame = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    isConnected: false,
    isSetup: true,
    isActive: false,
    roundActive: false,
    currentWord: '',
    tabooWords: [],
    teams: [],
    currentTeamIndex: 0,
    timeLeft: 60,
    scores: { team1: 0, team2: 0 },
    winner: null,
    playerName: '',
    roundNumber: 1,
    gameHistory: [],
    notifications: [],
    connectionStatus: 'connecting',
    isHost: false,
    showInstructions: true
  });

  useEffect(() => {
    // Always apply dark mode
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setGameState(prev => ({ 
        ...prev, 
        isConnected: true, 
        connectionStatus: 'connected',
        notifications: [...prev.notifications, 'Connected to server']
      }));
    });

    newSocket.on('disconnect', () => {
      setGameState(prev => ({ 
        ...prev, 
        isConnected: false, 
        connectionStatus: 'disconnected',
        notifications: [...prev.notifications, 'Disconnected from server']
      }));
    });

    newSocket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setGameState(prev => ({ 
        ...prev, 
        connectionStatus: 'disconnected',
        notifications: [...prev.notifications, 'Connection failed']
      }));
    });

    newSocket.on('game-full', (message) => {
      setGameState(prev => ({
        ...prev,
        notifications: [...prev.notifications, message]
      }));
    });

    newSocket.on('game-state', (state) => {
      console.log('Received game state:', state);
      setGameState(prev => ({
        ...prev,
        teams: state.teams || [],
        scores: state.scores || { team1: 0, team2: 0 },
        isActive: state.gameActive || false,
        currentTeamIndex: state.currentTeamIndex || 0,
        roundNumber: state.roundNumber || 1,
        currentWord: state.currentWord || '',
        tabooWords: state.tabooWords || [],
        timeLeft: state.timeLeft || 60,
        roundActive: state.roundActive || false
      }));
    });

    newSocket.on('game-started', (state) => {
      setGameState(prev => ({
        ...prev,
        isSetup: false,
        isActive: true,
        teams: state.teams
      }));
    });

    newSocket.on('round-ready', (data) => {
      setGameState(prev => ({
        ...prev,
        currentWord: data.word,
        tabooWords: data.tabooWords,
        teams: data.currentTeam ? [data.currentTeam] : prev.teams,
        timeLeft: data.timeLeft,
        roundActive: false
      }));
    });

    newSocket.on('round-started', () => {
      setGameState(prev => ({
        ...prev,
        roundActive: true,
        isActive: true
      }));
    });

    newSocket.on('round-paused', () => {
      setGameState(prev => ({ ...prev, roundActive: false }));
    });

    newSocket.on('timer-update', (timeLeft) => {
      setGameState(prev => ({ ...prev, timeLeft }));
    });

    newSocket.on('correct-guess', (data) => {
      setGameState(prev => ({ 
        ...prev, 
        scores: data.scores,
        notifications: [...prev.notifications, `Correct! +1 point for ${data.team}`]
      }));
    });

    newSocket.on('taboo-violation', (data) => {
      setGameState(prev => ({ 
        ...prev, 
        scores: data.scores,
        notifications: [...prev.notifications, `Taboo violation! -1 point for ${data.team}`]
      }));
    });

    newSocket.on('player-joined', (data) => {
      setGameState(prev => ({
        ...prev,
        notifications: [...prev.notifications, data.message || 'Player joined']
      }));
    });

    newSocket.on('player-disconnected', (data) => {
      setGameState(prev => ({
        ...prev,
        notifications: [...prev.notifications, data.message]
      }));
    });

    newSocket.on('host-assigned', (message) => {
      setGameState(prev => ({
        ...prev,
        isHost: true,
        notifications: [...prev.notifications, message]
      }));
    });

    newSocket.on('not-authorized', (message) => {
      setGameState(prev => ({
        ...prev,
        notifications: [...prev.notifications, message]
      }));
    });

    newSocket.on('round-ended', (data) => {
      setGameState(prev => ({
        ...prev,
        notifications: [...prev.notifications, `Round ${data.roundNumber} ended. Next: ${data.nextTeam}`]
      }));
    });

    newSocket.on('word-changed', (data) => {
      setGameState(prev => ({
        ...prev,
        currentWord: data.word,
        tabooWords: data.tabooWords
      }));
    });

    newSocket.on('time-up', () => {
      setGameState(prev => ({ ...prev, roundActive: false }));
    });

    newSocket.on('game-ended', (data) => {
      setGameState(prev => ({
        ...prev,
        winner: data.winner,
        isActive: false,
        roundActive: false,
        scores: data.scores,
        gameHistory: data.gameHistory || [],
        notifications: [...prev.notifications, `Game ended! ${data.winner === 'team1' ? 'Team Blue' : 'Team Red'} wins!`]
      }));
    });

    newSocket.on('game-reset', (state) => {
      setGameState(prev => ({
        ...prev,
        scores: { team1: 0, team2: 0 },
        winner: null,
        isActive: false,
        roundActive: false,
        teams: state.teams,
        roundNumber: 1,
        gameHistory: [],
        notifications: [...prev.notifications, 'Game reset - new game started']
      }));
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const joinGame = useCallback((playerName: string, teamChoice: number | 'random') => {
    if (socket && socket.connected) {
      console.log('Joining game:', { playerName, teamChoice });
      socket.emit('join-game', { playerName, teamChoice });
      setGameState(prev => ({ ...prev, playerName, isSetup: false }));
    } else {
      console.error('Socket not connected');
      setGameState(prev => ({
        ...prev,
        notifications: [...prev.notifications, 'Not connected to server']
      }));
    }
  }, [socket]);

  const startGame = useCallback(() => {
    if (socket) {
      socket.emit('start-game');
    }
  }, [socket]);

  const startRound = useCallback(() => {
    if (socket) {
      socket.emit('start-round');
    }
  }, [socket]);

  const pauseRound = useCallback(() => {
    if (socket) {
      socket.emit('pause-round');
    }
  }, [socket]);

  const correctGuess = useCallback(() => {
    if (socket) {
      socket.emit('correct-guess');
    }
  }, [socket]);

  const tabooViolation = useCallback(() => {
    if (socket) {
      socket.emit('taboo-violation');
    }
  }, [socket]);

  const nextWord = useCallback(() => {
    if (socket) {
      socket.emit('next-word');
    }
  }, [socket]);

  const nextRound = useCallback(() => {
    if (socket) {
      socket.emit('next-round');
    }
  }, [socket]);

  const resetGame = useCallback(() => {
    if (socket) {
      socket.emit('reset-game');
    }
  }, [socket]);

  const backToSetup = useCallback(() => {
    setGameState(prev => ({ ...prev, isSetup: true }));
  }, []);

  const clearNotifications = useCallback(() => {
    setGameState(prev => ({ ...prev, notifications: [] }));
  }, []);



  return {
    gameState,
    setGameState,
    joinGame,
    startGame,
    startRound,
    pauseRound,
    correctGuess,
    tabooViolation,
    nextWord,
    nextRound,
    resetGame,
    backToSetup,
    clearNotifications
  };
};
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

const PORT = 5000;

// Game state
let gameState = {
  players: {},
  teams: [],
  currentWord: null,
  tabooWords: [],
  currentTeamIndex: 0,
  currentDescriberIndex: 0,
  scores: { team1: 0, team2: 0 },
  timeLeft: 60,
  gameActive: false,
  roundActive: false,
  usedWords: [],
  maxScore: 10,
  winner: null,
  roundNumber: 1,
  totalRounds: 0,
  gameHistory: []
};

// Taboo words from the frontend
const tabooCards = [
  { word: "PIZZA", tabooWords: ["Italian", "Cheese", "Pepperoni", "Slice", "Dough"] },
  { word: "BASKETBALL", tabooWords: ["Sport", "Hoop", "Ball", "Court", "Game"] },
  { word: "COMPUTER", tabooWords: ["Technology", "Screen", "Keyboard", "Mouse", "Laptop"] },
  { word: "BIRTHDAY", tabooWords: ["Cake", "Party", "Candles", "Celebration", "Age"] },
  { word: "MOVIE", tabooWords: ["Film", "Cinema", "Actor", "Director", "Screen"] },
  { word: "GUITAR", tabooWords: ["Music", "Strings", "Play", "Sound", "Instrument"] },
  { word: "OCEAN", tabooWords: ["Water", "Sea", "Blue", "Waves", "Fish"] },
  { word: "COFFEE", tabooWords: ["Drink", "Hot", "Morning", "Caffeine", "Cup"] },
  { word: "AIRPLANE", tabooWords: ["Fly", "Wings", "Pilot", "Airport", "Sky"] },
  { word: "RESTAURANT", tabooWords: ["Food", "Menu", "Eat", "Kitchen", "Waiter"] },
  { word: "ELEPHANT", tabooWords: ["Animal", "Big", "Trunk", "Africa", "Gray"] },
  { word: "CHRISTMAS", tabooWords: ["Holiday", "Santa", "Tree", "Gifts", "December"] },
  { word: "HOSPITAL", tabooWords: ["Doctor", "Sick", "Medicine", "Nurse", "Patient"] },
  { word: "FOOTBALL", tabooWords: ["Sport", "Field", "Ball", "Team", "Goal"] },
  { word: "CHOCOLATE", tabooWords: ["Sweet", "Brown", "Candy", "Dessert", "Sugar"] }
];

let timer = null;

app.use(express.static(join(__dirname, 'dist')));

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  socket.on('join-game', (data) => {
    if (gameState.gameActive) {
      socket.emit('game-full', 'Game already in progress');
      return;
    }
    
    const { playerName, teamChoice } = data;
    const isHost = Object.keys(gameState.players).length === 0;
    
    let teamId;
    if (teamChoice === 'random') {
      teamId = Math.random() < 0.5 ? 1 : 2;
    } else {
      teamId = teamChoice;
    }
    
    gameState.players[socket.id] = {
      id: socket.id,
      name: playerName,
      teamId: teamId,
      score: 0,
      isDescriber: false,
      isHost: isHost
    };
    
    console.log(`${playerName} joined Team ${teamId}`);
    
    updateTeams();
    io.emit('player-joined', { 
      player: gameState.players[socket.id], 
      message: `${playerName} joined Team ${teamId === 1 ? 'Blue' : 'Red'}` 
    });
    io.emit('game-state', gameState);
    
    if (isHost) {
      socket.emit('host-assigned', 'You are the host');
    }
  });

  socket.on('start-game', () => {
    const player = gameState.players[socket.id];
    if (!player?.isHost) {
      socket.emit('not-authorized', 'Only host can start the game');
      return;
    }
    
    if (Object.keys(gameState.players).length >= 2) {
      gameState.gameActive = true;
      startNewRound();
      io.emit('game-started', gameState);
    }
  });

  socket.on('start-round', () => {
    const player = gameState.players[socket.id];
    if (!player?.isHost) {
      socket.emit('not-authorized', 'Only host can start rounds');
      return;
    }
    
    if (!gameState.roundActive) {
      gameState.roundActive = true;
      startTimer();
      io.emit('round-started', gameState);
    }
  });

  socket.on('pause-round', () => {
    const player = gameState.players[socket.id];
    if (!player?.isHost) {
      socket.emit('not-authorized', 'Only host can pause rounds');
      return;
    }
    
    gameState.roundActive = false;
    clearInterval(timer);
    io.emit('round-paused', gameState);
  });

  socket.on('correct-guess', () => {
    if (gameState.roundActive) {
      const currentTeam = gameState.currentTeamIndex === 0 ? 'team1' : 'team2';
      gameState.scores[currentTeam]++;
      gameState.gameHistory.push({
        word: gameState.currentWord,
        team: currentTeam,
        action: 'correct',
        round: gameState.roundNumber
      });
      
      if (gameState.scores[currentTeam] >= gameState.maxScore) {
        endGame(currentTeam);
      } else {
        nextWord();
        io.emit('correct-guess', { 
          team: currentTeam, 
          scores: gameState.scores,
          word: gameState.currentWord
        });
      }
    }
  });

  socket.on('taboo-violation', () => {
    if (gameState.roundActive) {
      const currentTeam = gameState.currentTeamIndex === 0 ? 'team1' : 'team2';
      gameState.scores[currentTeam] = Math.max(0, gameState.scores[currentTeam] - 1);
      gameState.gameHistory.push({
        word: gameState.currentWord,
        team: currentTeam,
        action: 'taboo',
        round: gameState.roundNumber
      });
      nextWord();
      io.emit('taboo-violation', { 
        team: currentTeam, 
        scores: gameState.scores,
        word: gameState.currentWord
      });
    }
  });

  socket.on('next-word', () => {
    const player = gameState.players[socket.id];
    if (!player?.isHost) {
      socket.emit('not-authorized', 'Only host can skip words');
      return;
    }
    
    if (gameState.roundActive) {
      nextWord();
    }
  });

  socket.on('next-round', () => {
    const player = gameState.players[socket.id];
    if (!player?.isHost) {
      socket.emit('not-authorized', 'Only host can advance rounds');
      return;
    }
    
    nextRound();
  });

  socket.on('reset-game', () => {
    const player = gameState.players[socket.id];
    if (!player?.isHost) {
      socket.emit('not-authorized', 'Only host can reset the game');
      return;
    }
    
    resetGame();
  });

  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    const disconnectedPlayer = gameState.players[socket.id];
    
    if (disconnectedPlayer) {
      console.log(`${disconnectedPlayer.name} (Team ${disconnectedPlayer.teamId}) disconnected`);
      delete gameState.players[socket.id];
      
      // Pause game if active player disconnects
      if (gameState.roundActive) {
        gameState.roundActive = false;
        clearInterval(timer);
        io.emit('player-disconnected', { 
          player: disconnectedPlayer.name,
          message: `${disconnectedPlayer.name} disconnected - game paused`
        });
      }
      
      updateTeams();
      io.emit('game-state', gameState);
    }
  });
  
  socket.on('reconnect-player', (playerName) => {
    // Handle reconnection logic
    const existingPlayer = Object.values(gameState.players).find(p => p.name === playerName);
    if (!existingPlayer) {
      socket.emit('join-game', playerName);
    }
  });
});

function updateTeams() {
  const team1Players = Object.values(gameState.players).filter(p => p.teamId === 1);
  const team2Players = Object.values(gameState.players).filter(p => p.teamId === 2);
  
  console.log('All players:', Object.values(gameState.players).map(p => ({ name: p.name, teamId: p.teamId })));
  console.log('Team 1 players:', team1Players.map(p => p.name));
  console.log('Team 2 players:', team2Players.map(p => p.name));
  
  gameState.teams = [
    {
      id: 1,
      name: "Team Blue",
      score: gameState.scores.team1,
      color: "from-blue-500 to-blue-700",
      members: team1Players.map((p, i) => ({ 
        name: p.name, 
        isDescriber: gameState.currentTeamIndex === 0 && i === gameState.currentDescriberIndex 
      }))
    },
    {
      id: 2,
      name: "Team Red", 
      score: gameState.scores.team2,
      color: "from-red-500 to-red-700",
      members: team2Players.map((p, i) => ({ 
        name: p.name, 
        isDescriber: gameState.currentTeamIndex === 1 && i === gameState.currentDescriberIndex 
      }))
    }
  ];
  
  console.log('Final teams:', gameState.teams);
}

function getRandomWord() {
  const availableWords = tabooCards.filter(card => !gameState.usedWords.includes(card.word));
  if (availableWords.length === 0) {
    gameState.usedWords = [];
    return tabooCards[Math.floor(Math.random() * tabooCards.length)];
  }
  return availableWords[Math.floor(Math.random() * availableWords.length)];
}

function startNewRound() {
  const card = getRandomWord();
  gameState.currentWord = card.word;
  gameState.tabooWords = card.tabooWords;
  gameState.usedWords.push(card.word);
  gameState.timeLeft = 60;
  gameState.roundActive = false;
  
  // Always update teams before emitting
  updateTeams();
  
  // Emit complete game state to ensure all clients are synchronized
  io.emit('game-state', gameState);
  
  io.emit('round-ready', {
    word: gameState.currentWord,
    tabooWords: gameState.tabooWords,
    currentTeam: gameState.teams[gameState.currentTeamIndex],
    timeLeft: gameState.timeLeft
  });
}

function nextWord() {
  const card = getRandomWord();
  gameState.currentWord = card.word;
  gameState.tabooWords = card.tabooWords;
  gameState.usedWords.push(card.word);
  
  io.emit('word-changed', {
    word: gameState.currentWord,
    tabooWords: gameState.tabooWords
  });
}

function nextRound() {
  clearInterval(timer);
  gameState.roundActive = false;
  gameState.roundNumber++;
  gameState.totalRounds++;
  
  // Get current team players from actual players object, not teams array
  const team1Players = Object.values(gameState.players).filter(p => p.teamId === 1);
  const team2Players = Object.values(gameState.players).filter(p => p.teamId === 2);
  
  const currentTeamPlayers = gameState.currentTeamIndex === 0 ? team1Players : team2Players;
  
  if (currentTeamPlayers.length > 0) {
    gameState.currentDescriberIndex = (gameState.currentDescriberIndex + 1) % currentTeamPlayers.length;
    
    // If we've cycled through all describers, switch teams
    if (gameState.currentDescriberIndex === 0) {
      gameState.currentTeamIndex = (gameState.currentTeamIndex + 1) % 2;
    }
  }
  
  // Update teams after changing roles
  updateTeams();
  
  io.emit('round-ended', {
    roundNumber: gameState.roundNumber - 1,
    scores: gameState.scores,
    nextTeam: gameState.currentTeamIndex === 0 ? 'Team Blue' : 'Team Red'
  });
  
  setTimeout(() => startNewRound(), 2000);
}

function startTimer() {
  timer = setInterval(() => {
    gameState.timeLeft--;
    io.emit('timer-update', gameState.timeLeft);
    
    if (gameState.timeLeft <= 0) {
      gameState.roundActive = false;
      clearInterval(timer);
      io.emit('time-up');
      setTimeout(() => nextRound(), 3000);
    }
  }, 1000);
}

function resetGame() {
  clearInterval(timer);
  gameState.scores = { team1: 0, team2: 0 };
  gameState.currentTeamIndex = 0;
  gameState.currentDescriberIndex = 0;
  gameState.usedWords = [];
  gameState.winner = null;
  gameState.gameActive = false;
  gameState.roundActive = false;
  gameState.roundNumber = 1;
  gameState.totalRounds = 0;
  gameState.gameHistory = [];
  
  updateTeams();
  startNewRound();
  io.emit('game-reset', gameState);
}

function endGame(winner) {
  gameState.winner = winner;
  gameState.gameActive = false;
  gameState.roundActive = false;
  clearInterval(timer);
  
  const finalStats = {
    winner,
    scores: gameState.scores,
    totalRounds: gameState.totalRounds,
    gameHistory: gameState.gameHistory,
    duration: gameState.totalRounds * 60 // approximate
  };
  
  io.emit('game-ended', finalStats);
}

app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist/index.html'));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n=== TABOO GAME SERVER STARTED ===`);
  console.log(`Local: http://localhost:${PORT}`);
  console.log(`Network: http://[YOUR-IP]:${PORT}`);
  console.log(`\nGame Features:`);
  console.log(`   • Real-time multiplayer`);
  console.log(`   • Auto team assignment`);
  console.log(`   • 50 Taboo word cards`);
  console.log(`   • Score tracking & game history`);
  console.log(`\nReady for players to join!\n`);
});
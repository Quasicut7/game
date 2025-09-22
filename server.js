const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: "*" }
});

const PORT = 5000;

// Game state
let gameState = {
  players: {},
  currentWord: null,
  tabooWords: [],
  currentGiver: null,
  currentGuesser: null,
  scores: { team1: 0, team2: 0 },
  timeLeft: 60,
  gameActive: false,
  roundActive: false
};

// Taboo words database
const tabooCards = [
  { word: "PIZZA", taboo: ["CHEESE", "ITALIAN", "SLICE", "PEPPERONI", "DOUGH"] },
  { word: "COMPUTER", taboo: ["LAPTOP", "KEYBOARD", "MOUSE", "SCREEN", "TECHNOLOGY"] },
  { word: "OCEAN", taboo: ["WATER", "SEA", "BLUE", "WAVES", "FISH"] },
  { word: "BIRTHDAY", taboo: ["CAKE", "PARTY", "CANDLES", "CELEBRATION", "AGE"] },
  { word: "MOVIE", taboo: ["FILM", "CINEMA", "ACTOR", "DIRECTOR", "SCREEN"] },
  { word: "COFFEE", taboo: ["DRINK", "CAFFEINE", "HOT", "BEANS", "MORNING"] },
  { word: "GUITAR", taboo: ["MUSIC", "STRINGS", "INSTRUMENT", "PLAY", "SOUND"] },
  { word: "VACATION", taboo: ["HOLIDAY", "TRAVEL", "RELAX", "BEACH", "TRIP"] }
];

let timer = null;

app.use(express.static(path.join(__dirname, 'client/build')));

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  socket.on('join-game', (playerName) => {
    gameState.players[socket.id] = {
      id: socket.id,
      name: playerName,
      team: Object.keys(gameState.players).length % 2 === 0 ? 'team1' : 'team2'
    };
    
    socket.emit('game-state', gameState);
    socket.broadcast.emit('player-joined', gameState.players[socket.id]);
  });

  socket.on('start-game', () => {
    if (Object.keys(gameState.players).length >= 2) {
      gameState.gameActive = true;
      startNewRound();
      io.emit('game-started', gameState);
    }
  });

  socket.on('make-guess', (guess) => {
    if (gameState.roundActive && gameState.currentWord) {
      if (guess.toLowerCase() === gameState.currentWord.toLowerCase()) {
        const giverTeam = gameState.players[gameState.currentGiver]?.team;
        if (giverTeam) {
          gameState.scores[giverTeam]++;
          io.emit('correct-guess', { guess, team: giverTeam, scores: gameState.scores });
          startNewRound();
        }
      } else {
        io.emit('wrong-guess', guess);
      }
    }
  });

  socket.on('skip-word', () => {
    if (gameState.roundActive) {
      startNewRound();
    }
  });

  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    delete gameState.players[socket.id];
    io.emit('player-left', socket.id);
  });
});

function startNewRound() {
  clearInterval(timer);
  
  const playerIds = Object.keys(gameState.players);
  if (playerIds.length < 2) return;

  // Select random card
  const card = tabooCards[Math.floor(Math.random() * tabooCards.length)];
  gameState.currentWord = card.word;
  gameState.tabooWords = card.taboo;
  
  // Rotate players
  const currentIndex = playerIds.indexOf(gameState.currentGiver);
  const nextIndex = (currentIndex + 1) % playerIds.length;
  gameState.currentGiver = playerIds[nextIndex];
  
  const otherPlayers = playerIds.filter(id => id !== gameState.currentGiver);
  gameState.currentGuesser = otherPlayers[Math.floor(Math.random() * otherPlayers.length)];
  
  gameState.timeLeft = 60;
  gameState.roundActive = true;

  io.emit('round-start', {
    word: gameState.currentWord,
    tabooWords: gameState.tabooWords,
    giver: gameState.players[gameState.currentGiver],
    guesser: gameState.players[gameState.currentGuesser],
    timeLeft: gameState.timeLeft
  });

  // Start timer
  timer = setInterval(() => {
    gameState.timeLeft--;
    io.emit('timer-update', gameState.timeLeft);
    
    if (gameState.timeLeft <= 0) {
      gameState.roundActive = false;
      clearInterval(timer);
      io.emit('round-end', 'Time up!');
      setTimeout(startNewRound, 3000);
    }
  }, 1000);
}

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build/index.html'));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`LAN access: http://[YOUR-IP]:${PORT}`);
});
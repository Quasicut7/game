# Multiplayer Taboo Game

A local multiplayer Taboo game built with Node.js, Express, Socket.IO, and React.

## Setup & Installation

1. Install server dependencies:
```bash
npm install
```

2. Install client dependencies:
```bash
cd client
npm install
```

3. Build the React app:
```bash
npm run build
```

## Running the Game

1. Start the server:
```bash
npm start
```

2. The server will run on `http://localhost:5000`

3. For LAN play, players connect using host's IP: `http://[HOST-IP]:5000`

## Game Rules

- Players take turns as clue-giver and guesser
- Clue-giver describes the word without saying taboo words
- Guesser tries to guess the word within 60 seconds
- Correct guesses earn points for the team
- Game continues with rotating roles

## Features

- Real-time multiplayer gameplay
- Timer for each round
- Score tracking for teams
- Player reconnection handling
- LAN support for local network play

## Controls

- **Clue-giver**: Can skip words
- **Guesser**: Type guesses and press Enter
- **Host**: Start game when players are ready
# Multiplayer Taboo Game

A real-time multiplayer Taboo game built with React, Node.js, Express, and Socket.IO.

## Features

- **Real-time multiplayer**: Up to 8+ players can join
- **Automatic team assignment**: Players are assigned to Team Blue or Team Red
- **Live game synchronization**: All players see the same game state
- **Timer system**: 60-second rounds with automatic progression
- **Score tracking**: First team to 10 points wins
- **LAN support**: Play on local network using host's IP

## Setup & Installation

1. Install dependencies:
```bash
npm install
```

2. Build the React app:
```bash
npm run build
```

3. Start the server:
```bash
npm start
```

## How to Play

1. **Host starts the server**: Run `npm start` on the host machine
2. **Players join**: Connect to `http://[HOST-IP]:5000` in browser
3. **Enter name**: Each player enters their name to join
4. **Start game**: Host clicks "Start Game" when ready
5. **Play rounds**: 
   - One player describes the word without saying taboo words
   - Other team members guess
   - Use "Correct!" (+1 point) or "Taboo!" (-1 point) buttons
   - Rounds auto-advance after 60 seconds

## Game Controls

- **Start Round**: Begin the timer for current round
- **Pause**: Stop the timer
- **Correct!**: Award point to current team and get new word
- **Taboo!**: Deduct point from current team and get new word
- **Skip Word**: Get a new word without scoring
- **Next Round**: Manually advance to next team/describer
- **Reset Game**: Start over with same players

## Network Setup

- **Local play**: Use `http://localhost:5000`
- **LAN play**: Use `http://[HOST-IP]:5000` where HOST-IP is the host's local IP address
- **Remote play**: Use port forwarding or Dynamic DNS for internet play

## Game Rules

- Players alternate as describers between teams
- Describers give clues without saying the taboo words
- Team members try to guess the word
- Correct guesses earn +1 point
- Saying taboo words results in -1 point
- First team to reach 10 points wins

The game includes 50 carefully selected Taboo cards with popular words and brands!
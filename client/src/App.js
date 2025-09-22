import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

const socket = io();

function App() {
  const [playerName, setPlayerName] = useState('');
  const [joined, setJoined] = useState(false);
  const [gameState, setGameState] = useState(null);
  const [currentWord, setCurrentWord] = useState('');
  const [tabooWords, setTabooWords] = useState([]);
  const [guess, setGuess] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [message, setMessage] = useState('');
  const [isGiver, setIsGiver] = useState(false);

  useEffect(() => {
    socket.on('game-state', setGameState);
    socket.on('game-started', (state) => {
      setGameState(state);
      setMessage('Game started!');
    });
    socket.on('round-start', (data) => {
      setCurrentWord(data.word);
      setTabooWords(data.tabooWords);
      setTimeLeft(data.timeLeft);
      setIsGiver(data.giver.id === socket.id);
      setMessage(data.giver.id === socket.id ? 
        `You're giving clues to ${data.guesser.name}!` : 
        `${data.giver.name} is giving clues!`);
    });
    socket.on('timer-update', setTimeLeft);
    socket.on('correct-guess', (data) => {
      setMessage(`Correct! ${data.guess} - ${data.team} scores!`);
      setGameState(prev => ({ ...prev, scores: data.scores }));
    });
    socket.on('wrong-guess', (wrongGuess) => setMessage(`Wrong: ${wrongGuess}`));
    socket.on('round-end', setMessage);
  }, []);

  const joinGame = () => {
    if (playerName.trim()) {
      socket.emit('join-game', playerName);
      setJoined(true);
    }
  };

  const makeGuess = () => {
    if (guess.trim()) {
      socket.emit('make-guess', guess);
      setGuess('');
    }
  };

  if (!joined) {
    return (
      <div className="join-screen">
        <h1>Taboo Game</h1>
        <input
          type="text"
          placeholder="Enter your name"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && joinGame()}
        />
        <button onClick={joinGame}>Join Game</button>
      </div>
    );
  }

  return (
    <div className="game-container">
      <header>
        <h1>Taboo Game</h1>
        <div className="scores">
          Team 1: {gameState?.scores?.team1 || 0} | Team 2: {gameState?.scores?.team2 || 0}
        </div>
        <div className="timer">Time: {timeLeft}s</div>
      </header>

      {!gameState?.gameActive ? (
        <div className="waiting">
          <p>Players: {Object.keys(gameState?.players || {}).length}</p>
          <button onClick={() => socket.emit('start-game')}>Start Game</button>
        </div>
      ) : (
        <div className="game-board">
          {currentWord && (
            <div className="word-card">
              <h2>{isGiver ? currentWord : '???'}</h2>
              {isGiver && (
                <div>
                  <h3>Don't say:</h3>
                  {tabooWords.map((word, i) => <div key={i}>{word}</div>)}
                </div>
              )}
            </div>
          )}

          {!isGiver ? (
            <div>
              <input
                type="text"
                placeholder="Make your guess..."
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && makeGuess()}
              />
              <button onClick={makeGuess}>Guess</button>
            </div>
          ) : (
            <button onClick={() => socket.emit('skip-word')}>Skip Word</button>
          )}

          {message && <div className="message">{message}</div>}
        </div>
      )}

      <div className="players">
        Players: {Object.values(gameState?.players || {}).map(p => 
          `${p.name} (${p.team})`).join(', ')}
      </div>
    </div>
  );
}

export default App;

import { MultiplayerSetup } from './components/MultiplayerSetup';
import { GameBoard } from './components/GameBoard';
import { NotificationPanel } from './components/NotificationPanel';
import { GameStats } from './components/GameStats';
import { useMultiplayerGame } from './hooks/useMultiplayerGame';

function App() {
  const {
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
  } = useMultiplayerGame();

  const handleStartPause = () => {
    if (gameState.roundActive) {
      pauseRound();
    } else {
      startRound();
    }
  };

  const handleCorrectGuess = () => {
    correctGuess();
  };

  const handleTabooViolation = () => {
    tabooViolation();
  };



  const canStartGame = gameState.teams.length >= 2;

  if (gameState.isSetup) {
    return (
      <MultiplayerSetup 
        onJoinGame={joinGame}
        isConnected={gameState.isConnected}
      />
    );
  }

  // Waiting for game to start
  if (!gameState.isActive && gameState.teams.length > 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-900">
        <div className="backdrop-blur-sm rounded-2xl p-8 text-center max-w-md w-full bg-gray-800 bg-opacity-95 text-white">
          <h2 className="text-2xl font-bold mb-4 text-white">Waiting for Game</h2>
          <p className="mb-6 text-gray-300">Players connected: {gameState.teams.reduce((acc, team) => acc + team.members.length, 0)}</p>
          
          <div className="space-y-4">
            {gameState.teams.map(team => (
              <div key={team.id} className="text-left">
                <h3 className={`font-bold bg-gradient-to-r ${team.color} bg-clip-text text-transparent`}>
                  {team.name}
                </h3>
                <ul className="text-sm ml-4 text-gray-400">
                  {team.members.map((member, i) => (
                    <li key={i}>• {member.name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          {canStartGame && gameState.isHost && (
            <button
              onClick={startGame}
              className="mt-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
            >
              Start Game (Host)
            </button>
          )}
          
          {!gameState.isHost && (
            <div className="mt-6 text-center text-gray-400">
              Waiting for host to start the game...
            </div>
          )}
        </div>
      </div>
    );
  }

  const currentTeam = gameState.teams[gameState.currentTeamIndex];
  const currentDescriber = currentTeam?.members.find(member => member.isDescriber);

  return (
    <div className="min-h-screen p-4 bg-gray-900">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-6xl font-extrabold mb-2 drop-shadow-lg text-white">
          TABOO
        </h1>
        {currentDescriber && currentTeam && (
          <div className="inline-flex items-center space-x-3 bg-white bg-opacity-20 backdrop-blur-sm rounded-full px-6 py-3 text-white">
            <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${currentTeam.color}`}></div>
            <span className="text-lg font-bold">
              {currentDescriber.name} is describing for {currentTeam.name}
            </span>
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Left Column - Timer and Controls */}
          <div className="xl:col-span-1 space-y-4">
            <div className={`backdrop-blur-sm rounded-xl p-4 text-center border-2 shadow-lg bg-white bg-opacity-20 ${
              gameState.currentTeamIndex === 0 ? 'border-blue-400 shadow-blue-400/30' : 'border-red-400 shadow-red-400/30'
            }`}>
              <div className={`text-3xl font-bold mb-1 ${
                gameState.timeLeft <= 10 ? 'text-red-300 animate-pulse' : 
                gameState.currentTeamIndex === 0 ? 'text-blue-200' : 'text-red-200'
              }`}>
                {gameState.timeLeft}
              </div>
              <div className="text-sm opacity-80 text-white">seconds left</div>
              <div className={`text-xs opacity-80 mt-1 font-semibold ${
                gameState.currentTeamIndex === 0 ? 'text-blue-200' : 'text-red-200'
              }`}>
                Round {gameState.roundNumber}
              </div>
            </div>
            
            <div className={`border-2 rounded-xl ${
              gameState.currentTeamIndex === 0 ? 'border-blue-400' : 'border-red-400'
            }`}>
              <GameStats 
                gameHistory={gameState.gameHistory}
                roundNumber={gameState.roundNumber}
                scores={gameState.scores}
              />
            </div>
            
            <div className="space-y-4">
              {gameState.isHost ? (
                <button
                  onClick={handleStartPause}
                  disabled={!gameState.isConnected}
                  className={`w-full py-2 px-4 rounded-lg font-bold text-white transition-all duration-200 disabled:opacity-50 text-sm ${
                    gameState.roundActive
                      ? 'bg-red-500 hover:bg-red-600'
                      : 'bg-green-500 hover:bg-green-600'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-2">
                    {gameState.roundActive ? (
                      <>
                        <div className="w-3 h-3 bg-white rounded-sm"></div>
                        <div className="w-3 h-3 bg-white rounded-sm"></div>
                        <span>Pause Round</span>
                      </>
                    ) : (
                      <>
                        <div className="w-0 h-0 border-l-4 border-l-white border-y-2 border-y-transparent"></div>
                        <span>Start Round</span>
                      </>
                    )}
                  </div>
                </button>
              ) : (
                <div className="w-full py-2 px-4 rounded-lg bg-gray-400 text-white font-bold text-center text-sm">
                  Host Controls Only
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleCorrectGuess}
                  disabled={!gameState.roundActive || !gameState.isConnected}
                  className="py-2 px-4 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
                      <div className="w-2 h-1 bg-green-500 rotate-45 origin-left"></div>
                    </div>
                    <span>Correct!</span>
                  </div>
                </button>
                <button
                  onClick={handleTabooViolation}
                  disabled={!gameState.roundActive || !gameState.isConnected}
                  className="py-2 px-4 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center relative">
                      <div className="w-3 h-0.5 bg-red-500 absolute rotate-45"></div>
                      <div className="w-3 h-0.5 bg-red-500 absolute -rotate-45"></div>
                    </div>
                    <span>Taboo!</span>
                  </div>
                </button>
              </div>
              
              {gameState.isHost && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={nextWord}
                    disabled={!gameState.roundActive || !gameState.isConnected}
                    className="py-2 px-4 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-bold rounded-lg transition-all duration-200"
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-0 h-0 border-l-3 border-l-white border-y-2 border-y-transparent"></div>
                        <div className="w-0.5 h-4 bg-white"></div>
                      </div>
                      <span>Skip</span>
                    </div>
                  </button>
                  <button
                    onClick={nextRound}
                    disabled={!gameState.isConnected}
                    className="py-2 px-4 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 text-white font-bold rounded-lg transition-all duration-200"
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-0 h-0 border-l-3 border-l-white border-y-2 border-y-transparent"></div>
                        <div className="w-0 h-0 border-l-3 border-l-white border-y-2 border-y-transparent"></div>
                      </div>
                      <span>Next Round</span>
                    </div>
                  </button>
                </div>
              )}
              
              {gameState.isHost && (
                <button
                  onClick={resetGame}
                  disabled={!gameState.isConnected}
                  className="w-full py-2 px-4 bg-gray-500 hover:bg-gray-600 disabled:opacity-50 text-white font-bold rounded-lg transition-all duration-200"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Reset Game</span>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Center Column - Game Board */}
          <div className="xl:col-span-2">
            <div className={`mb-6 border-2 rounded-xl ${
              gameState.currentTeamIndex === 0 ? 'border-blue-400 shadow-blue-400/20' : 'border-red-400 shadow-red-400/20'
            } shadow-lg`}>
              <GameBoard
                currentWord={gameState.currentWord}
                tabooWords={gameState.tabooWords}
                isGameActive={gameState.roundActive}
              />
            </div>

            {/* Scoreboard */}
            <div className={`backdrop-blur-sm rounded-xl p-4 border-2 shadow-lg bg-white bg-opacity-20 ${
              gameState.currentTeamIndex === 0 ? 'border-blue-400 shadow-blue-400/50' : 'border-red-400 shadow-red-400/50'
            }`}>
              <h3 className="text-xl font-bold text-center mb-3 text-white">Scores</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className={`text-center p-2 rounded-lg ${
                  gameState.currentTeamIndex === 0 ? 'bg-blue-500 bg-opacity-30' : 'bg-white bg-opacity-10'
                }`}>
                  <div className="text-2xl font-bold text-blue-300">{gameState.scores.team1}</div>
                  <div className="opacity-80 font-semibold text-sm text-white">Team Blue</div>
                  <div className="text-xs opacity-70 mt-1 space-y-1 text-white">
                    {gameState.teams.find(t => t.id === 1)?.members?.map((member, i) => (
                      <div key={i}>
                        <span className="text-blue-200">{member.isDescriber ? '📝' : '🤔'}</span> {member.name}
                      </div>
                    )) || <div>No players</div>}
                  </div>
                </div>
                <div className={`text-center p-2 rounded-lg ${
                  gameState.currentTeamIndex === 1 ? 'bg-red-500 bg-opacity-30' : 'bg-white bg-opacity-10'
                }`}>
                  <div className="text-2xl font-bold text-red-300">{gameState.scores.team2}</div>
                  <div className="opacity-80 font-semibold text-sm text-white">Team Red</div>
                  <div className="text-xs opacity-70 mt-1 space-y-1 text-white">
                    {gameState.teams.find(t => t.id === 2)?.members?.map((member, i) => (
                      <div key={i}>
                        <span className="text-red-200">{member.isDescriber ? '📝' : '🤔'}</span> {member.name}
                      </div>
                    )) || <div>No players</div>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Winner Modal */}
      {gameState.winner && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="rounded-2xl p-8 text-center max-w-md w-full bg-gray-800 text-white">
            <h2 className="text-3xl font-bold mb-4 text-white">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 bg-yellow-600 rounded-full"></div>
                </div>
                <span>{gameState.winner === 'team1' ? 'Team Blue' : 'Team Red'} Wins!</span>
                <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 bg-yellow-600 rounded-full"></div>
                </div>
              </div>
            </h2>
            <div className="text-lg mb-6 text-gray-300">
              Final Score: {gameState.scores.team1} - {gameState.scores.team2}
            </div>
            <div className="space-y-3">
              <button
                onClick={resetGame}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
              >
                Play Again
              </button>
              <button
                onClick={backToSetup}
                className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200"
              >
                New Game
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      <NotificationPanel 
        notifications={gameState.notifications}
        onClear={clearNotifications}
      />

      {/* Instructions Tooltip */}
      {gameState.showInstructions !== false && (
        <div className="fixed bottom-4 right-4">
          <div className="backdrop-blur-sm rounded-xl p-3 shadow-lg max-w-xs bg-gray-800 bg-opacity-90">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-purple-500 rounded flex items-center justify-center">
                  <div className="w-2 h-1 bg-white rounded-sm"></div>
                </div>
                <h4 className="font-bold text-sm text-white">How to Play</h4>
              </div>
              <button
                onClick={() => setGameState(prev => ({ ...prev, showInstructions: false }))}
                className="text-lg leading-none text-gray-400 hover:text-gray-200"
              >
                ×
              </button>
            </div>
            <ul className="text-xs space-y-1 text-gray-300">
              <li>• Describer gives clues without taboo words</li>
              <li>• Click "Correct!" for +1 point</li>
              <li>• Click "Taboo!" for -1 point</li>
              <li>• First team to 10 points wins!</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
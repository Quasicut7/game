import React from 'react';
// Component not used in current App

interface GameControlsProps {
  isGameActive: boolean;
  onStartPause: () => void;
  onNextWord: () => void;
  onNextRound: () => void;
  onResetGame: () => void;
  onCorrectGuess: () => void;
  onTabooViolation: () => void;
  canStartGame: boolean;
}

export const GameControls: React.FC<GameControlsProps> = ({
  isGameActive,
  onStartPause,
  onNextWord,
  onNextRound,
  onResetGame,
  onCorrectGuess,
  onTabooViolation,
  canStartGame,
}) => {
  const Button = ({ 
    onClick, 
    className = '', 
    children, 
    disabled = false,
    variant = 'primary' 
  }: {
    onClick: () => void;
    className?: string;
    children: React.ReactNode;
    disabled?: boolean;
    variant?: 'primary' | 'success' | 'danger' | 'secondary';
  }) => {
    const baseClasses = 'px-6 py-3 rounded-xl font-bold text-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100';
    
    const variantClasses = {
      primary: 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white',
      success: 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white',
      danger: 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white',
      secondary: 'bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white',
    };

    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      >
        {children}
      </button>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Main Game Controls */}
      <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-2xl p-6 shadow-xl mb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Start/Pause Game */}
          <Button
            onClick={onStartPause}
            disabled={!canStartGame}
            className="flex items-center justify-center space-x-2"
          >
            {isGameActive ? (
              <>
                <Pause className="w-5 h-5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                <span>Start</span>
              </>
            )}
          </Button>

          {/* Next Word */}
          <Button
            onClick={onNextWord}
            disabled={!isGameActive}
            variant="secondary"
            className="flex items-center justify-center space-x-2"
          >
            <SkipForward className="w-5 h-5" />
            <span>Skip</span>
          </Button>

          {/* Next Round */}
          <Button
            onClick={onNextRound}
            variant="primary"
            className="flex items-center justify-center space-x-2"
          >
            <Users className="w-5 h-5" />
            <span>Next Turn</span>
          </Button>

          {/* Reset Game */}
          <Button
            onClick={onResetGame}
            variant="danger"
            className="flex items-center justify-center space-x-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Reset</span>
          </Button>
        </div>
      </div>

      {/* Scoring Controls */}
      {isGameActive && (
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-2xl p-6 shadow-xl">
          <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
            Score This Round
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={onCorrectGuess}
              variant="success"
              className="flex items-center justify-center space-x-3 py-4"
            >
              <div className="bg-white bg-opacity-20 rounded-full p-2">
                <Flag className="w-6 h-6" />
              </div>
              <div className="text-left">
                <div className="font-extrabold text-xl">Correct!</div>
                <div className="text-sm opacity-80">+1 Point</div>
              </div>
            </Button>

            <Button
              onClick={onTabooViolation}
              variant="danger"
              className="flex items-center justify-center space-x-3 py-4"
            >
              <div className="bg-white bg-opacity-20 rounded-full p-2">
                <span className="text-2xl">🚫</span>
              </div>
              <div className="text-left">
                <div className="font-extrabold text-xl">Taboo!</div>
                <div className="text-sm opacity-80">-1 Point</div>
              </div>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
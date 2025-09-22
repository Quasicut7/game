import React, { useEffect, useState } from 'react';
// Component not used in current App

interface TimerProps {
  duration: number;
  isActive: boolean;
  onTimeUp: () => void;
  onReset?: () => void;
}

export const Timer: React.FC<TimerProps> = ({
  duration,
  isActive,
  onTimeUp,
  onReset,
}) => {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    if (onReset) {
      setTimeLeft(duration);
    }
  }, [onReset, duration]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            onTimeUp();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, onTimeUp]);

  const getTimerColor = () => {
    const percentage = timeLeft / duration;
    if (percentage > 0.6) return 'from-green-400 to-green-600';
    if (percentage > 0.3) return 'from-yellow-400 to-orange-500';
    return 'from-red-500 to-red-700';
  };

  const getTimerIcon = () => {
    const percentage = timeLeft / duration;
    if (percentage <= 0.3) return <AlertCircle className="w-8 h-8" />;
    return <Clock className="w-8 h-8" />;
  };

  return (
    <div className={`relative flex flex-col items-center justify-center p-6 rounded-2xl shadow-lg bg-gradient-to-br ${getTimerColor()} text-white transform transition-all duration-500 ${
      timeLeft <= 10 ? 'animate-bounce' : ''
    }`}>
      <div className="flex items-center space-x-3 mb-2">
        {getTimerIcon()}
        <span className="text-sm font-medium uppercase tracking-wide">
          Time Remaining
        </span>
      </div>
      <div className={`text-6xl md:text-7xl font-extrabold tabular-nums ${
        timeLeft <= 5 ? 'animate-pulse' : ''
      }`}>
        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
      </div>
      
      {/* Progress Ring */}
      <div className="absolute inset-0 rounded-2xl">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="transparent"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="2"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="transparent"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 45}`}
            strokeDashoffset={`${2 * Math.PI * 45 * (1 - timeLeft / duration)}`}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
      </div>
    </div>
  );
};
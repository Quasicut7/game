import React, { useEffect } from 'react';

interface NotificationPanelProps {
  notifications: string[];
  onClear: () => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  notifications,
  onClear
}) => {
  useEffect(() => {
    if (notifications.length > 5) {
      const timer = setTimeout(onClear, 3000);
      return () => clearTimeout(timer);
    }
  }, [notifications, onClear]);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.slice(-3).map((notification, index) => (
        <div
          key={index}
          className="bg-opacity-95 backdrop-blur-sm rounded-lg p-3 shadow-lg border-l-4 border-blue-500 animate-slide-in bg-white dark:bg-gray-800"
        >
          <p className="text-sm text-gray-800 dark:text-gray-200">{notification}</p>
        </div>
      ))}
      {notifications.length > 3 && (
        <button
          onClick={onClear}
          className="text-xs text-white bg-gray-500 hover:bg-gray-600 px-2 py-1 rounded"
        >
          Clear all
        </button>
      )}
    </div>
  );
};
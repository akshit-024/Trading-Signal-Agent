import React from 'react';

interface AlertBadgeProps {
  show: boolean;
}

const AlertBadge: React.FC<AlertBadgeProps> = ({ show }) => {
  if (!show) return null;

  return (
    <div className="absolute top-2 right-2">
      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/50"></div>
    </div>
  );
};

export default AlertBadge;

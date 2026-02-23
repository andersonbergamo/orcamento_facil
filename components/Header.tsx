
import React from 'react';

interface HeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  variant?: 'default' | 'transparent';
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onBack,
  rightAction,
  variant = 'default',
  className = ''
}) => {
  const baseStyles = "sticky top-0 z-50 flex items-center gap-2 px-4 py-3 border-b transition-all shrink-0";
  const variantStyles = variant === 'transparent'
    ? 'bg-white/80 backdrop-blur-md border-slate-100'
    : 'bg-white border-gray-100 shadow-sm';

  return (
    <header className={`${baseStyles} ${variantStyles} ${className}`}>
      {/* Left Slot */}
      <div className="flex w-10 items-center shrink-0">
        {onBack && (
          <button
            onClick={onBack}
            className="flex size-10 items-center justify-center rounded-full text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">arrow_back_ios_new</span>
          </button>
        )}
      </div>

      {/* Title Slot */}
      <div className="flex-1 min-w-0 flex justify-center">
        <h2 className="text-slate-900 text-base sm:text-lg font-bold leading-tight truncate text-center">
          {title}
        </h2>
      </div>

      {/* Right Slot */}
      <div className="flex items-center justify-end min-w-[40px] shrink-0">
        {rightAction}
      </div>
    </header>
  );
};

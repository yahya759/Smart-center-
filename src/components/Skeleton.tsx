import React from 'react';

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 5,
  cols = 6,
}) => {
  return (
    <div className="bg-surface rounded-[20px] border border-border-soft overflow-hidden">
      <div className="p-4 border-b border-border-soft flex items-center justify-between gap-4">
        <div className="h-9 w-64 rounded-xl bg-canvas animate-pulse" />
        <div className="h-9 w-36 rounded-xl bg-canvas animate-pulse" />
      </div>
      <div className="divide-y divide-border-soft">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-4 px-5 py-4 items-center"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: cols }).map((__, colIndex) => (
              <div
                key={colIndex}
                className="h-4 rounded-lg bg-canvas animate-pulse"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const CardSkeleton: React.FC = () => (
  <div className="bg-surface rounded-[20px] border border-border-soft p-5 space-y-3">
    <div className="flex items-center justify-between">
      <div className="h-4 w-24 rounded-md bg-canvas animate-pulse" />
      <div className="h-8 w-8 rounded-full bg-canvas animate-pulse" />
    </div>
    <div className="h-9 w-20 rounded-lg bg-canvas animate-pulse" />
    <div className="h-3 w-36 rounded-md bg-canvas animate-pulse" />
  </div>
);

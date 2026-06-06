import React from 'react';
import { cn } from '@/lib/utils';

export type LoadingSpinnerMode = 'fullscreen' | 'local';

export interface LoadingSpinnerProps {
  mode?: LoadingSpinnerMode;
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeConfig = {
  sm: { cube: 'w-4 h-4', container: 'gap-1' },
  md: { cube: 'w-8 h-8', container: 'gap-2' },
  lg: { cube: 'w-12 h-12', container: 'gap-3' },
};

export default function LoadingSpinner({
  mode = 'local',
  text = '加载中...',
  size = 'md',
  className,
}: LoadingSpinnerProps) {
  const config = sizeConfig[size];

  const content = (
    <div
      className={cn(
        'flex flex-col items-center justify-center',
        mode === 'fullscreen' ? 'fixed inset-0 bg-gray-900/80 backdrop-blur-sm z-50' : 'p-4',
        className
      )}
    >
      <div className={cn('flex', config.container)} style={{ perspective: '300px' }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn(
              'bg-gradient-to-br from-blue-500 to-cyan-400 rounded-md',
              config.cube
            )}
            style={{
              animation: `cubeRotate 1.5s ease-in-out infinite`,
              animationDelay: `${i * 0.15}s`,
              transformStyle: 'preserve-3d',
            }}
          />
        ))}
      </div>
      {text && (
        <p
          className={cn(
            'mt-4 font-medium',
            mode === 'fullscreen' ? 'text-white text-lg' : 'text-gray-600 text-sm'
          )}
        >
          {text}
        </p>
      )}
      <style>{`
        @keyframes cubeRotate {
          0%, 100% {
            transform: rotateX(0deg) rotateY(0deg);
          }
          25% {
            transform: rotateX(180deg) rotateY(0deg);
          }
          50% {
            transform: rotateX(180deg) rotateY(180deg);
          }
          75% {
            transform: rotateX(0deg) rotateY(180deg);
          }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );

  return content;
}

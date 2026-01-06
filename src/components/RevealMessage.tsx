import { ReactNode } from 'react';

interface RevealMessageProps {
  children: ReactNode;
  className?: string;
}

export function RevealMessage({ children, className = '' }: RevealMessageProps) {
  return (
    <div
      className={`mt-8 p-6 rounded-2xl bg-ethereal/10 border border-ethereal/30 backdrop-blur-sm animate-pulse-glow ${className}`}
    >
      <p className="text-ethereal text-center leading-relaxed italic">{children}</p>
    </div>
  );
}

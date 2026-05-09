import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
}

export default function GlassCard({ children, className = '' }: Props) {
  return (
    <div className={`bg-white/70 dark:bg-gray-900/40 backdrop-blur-lg border border-white/20 shadow-xl rounded-2xl ${className}`}>
      {children}
    </div>
  );
}
import { ReactNode, HTMLAttributes } from 'react';
import { cn } from '../utils/cn';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function GlassCard({ children, className, glow = false, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl border backdrop-blur-md',
        'bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.10)]',
        glow && 'shadow-[0_0_40px_rgba(255,59,0,0.15)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

import { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../utils/cn';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'danger' | 'present' | 'sick' | 'excused' | 'absent';
  selected?: boolean;
}

export function Button({
  children,
  variant = 'primary',
  selected = false,
  className,
  ...props
}: ButtonProps) {
  const variantStyles = {
    primary: 'bg-white text-[#0B0B0F] hover:bg-white/90 border-white/20',
    danger: 'bg-[#FF3B00] text-white hover:bg-[#FF3B00]/90 border-[#FF3B00]/30 shadow-[0_0_20px_rgba(255,59,0,0.4)]',
    present: selected
      ? 'bg-[#7C5CFF] text-white border-[#7C5CFF]/50 shadow-[0_0_20px_rgba(124,92,255,0.5)]'
      : 'bg-[#7C5CFF]/20 text-[#7C5CFF] hover:bg-[#7C5CFF]/30 border-[#7C5CFF]/30',
    sick: selected
      ? 'bg-[#FFB020] text-white border-[#FFB020]/50 shadow-[0_0_20px_rgba(255,176,32,0.5)]'
      : 'bg-[#FFB020]/20 text-[#FFB020] hover:bg-[#FFB020]/30 border-[#FFB020]/30',
    excused: selected
      ? 'bg-[#34C3D6] text-white border-[#34C3D6]/50 shadow-[0_0_20px_rgba(52,195,214,0.5)]'
      : 'bg-[#34C3D6]/20 text-[#34C3D6] hover:bg-[#34C3D6]/30 border-[#34C3D6]/30',
    absent: selected
      ? 'bg-[#FF6B6B] text-white border-[#FF6B6B]/50 shadow-[0_0_20px_rgba(255,107,107,0.5)]'
      : 'bg-[#FF6B6B]/20 text-[#FF6B6B] hover:bg-[#FF6B6B]/30 border-[#FF6B6B]/30',
  };

  return (
    <button
      className={cn(
        'px-8 py-3 rounded-full transition-all duration-200 border backdrop-blur-sm cursor-pointer',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

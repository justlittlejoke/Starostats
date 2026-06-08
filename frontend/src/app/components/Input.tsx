import { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '../utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
}

export function Input({ icon, className, ...props }: InputProps) {
  return (
    <div className="relative">
      {icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[rgba(242,242,242,0.5)]">
          {icon}
        </div>
      )}
      <input
        className={cn(
          'w-full px-6 py-3 rounded-full',
          'bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)]',
          'text-[#F2F2F2] placeholder:text-[rgba(242,242,242,0.5)]',
          'backdrop-blur-md',
          'focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)] focus:border-[rgba(255,59,0,0.5)]',
          'transition-all duration-200',
          icon && 'pl-12',
          className
        )}
        {...props}
      />
    </div>
  );
}

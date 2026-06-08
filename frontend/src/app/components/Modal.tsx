import { ReactNode } from 'react';
import { X } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { cn } from '../utils/cn';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  className?: string;
}

export function Modal({ isOpen, onClose, children, title, className }: ModalProps) {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm pointer-events-none" />

      {/* Modal content */}
      <GlassCard
        className={cn("relative w-full max-w-md p-8 animate-in fade-in zoom-in-95 duration-200", className)}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl text-[#F2F2F2]">{title}</h2>
            <button
              onClick={onClose}
              className="text-[rgba(242,242,242,0.5)] hover:text-[#F2F2F2] transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        )}
        {!title && (
          <button
            onClick={onClose}
            className="absolute top-6 right-6 text-[rgba(242,242,242,0.5)] hover:text-[#F2F2F2] transition-colors"
          >
            <X size={24} />
          </button>
        )}
        {children}
      </GlassCard>
    </div>
  );
}

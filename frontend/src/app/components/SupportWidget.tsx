import { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { Input } from './Input';
import { Button } from './Button';

export function SupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  const messages = [
    { id: 1, text: 'Здравствуйте! Чем могу помочь?', isSupport: true },
    { id: 2, text: 'Не могу войти в систему', isSupport: false },
    { id: 3, text: 'Попробуйте восстановить пароль через форму входа', isSupport: true },
  ];

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-[#FF3B00] text-white flex items-center justify-center shadow-[0_0_30px_rgba(255,59,0,0.6)] hover:shadow-[0_0_40px_rgba(255,59,0,0.8)] transition-all duration-200 z-40"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat widget */}
      {isOpen && (
        <div className="fixed bottom-28 right-8 w-96 z-40 animate-in slide-in-from-bottom-4 fade-in duration-200">
          <GlassCard className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[#F2F2F2]">Поддержка</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-[rgba(242,242,242,0.5)] hover:text-[#F2F2F2] transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="h-64 overflow-y-auto mb-4 space-y-3 pr-2">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`
                    p-3 rounded-2xl max-w-[80%]
                    ${msg.isSupport
                      ? 'bg-[rgba(255,255,255,0.1)] mr-auto'
                      : 'bg-[#FF3B00]/20 ml-auto'
                    }
                  `}
                >
                  <p className="text-sm text-[#F2F2F2]">{msg.text}</p>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Введите сообщение..."
                className="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setMessage('');
                  }
                }}
              />
              <button
                onClick={() => setMessage('')}
                className="p-3 rounded-full bg-[#FF3B00] text-white hover:bg-[#FF3B00]/90 transition-colors"
              >
                <Send size={20} />
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </>
  );
}

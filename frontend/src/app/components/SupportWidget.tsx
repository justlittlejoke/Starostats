import { useState, useEffect } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { Input } from './Input';
import { Button } from './Button';
import { supportApi, Ticket, TicketMessage } from '../../api/support';
import { WS_URL } from '../../api/client';

export function SupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && !ticket) {
      loadTicket();
    }
  }, [isOpen]);

  const loadTicket = async () => {
    try {
      const data = await supportApi.getMyTicket();
      setTicket(data);
    } catch (e) {
      console.error('Failed to load ticket', e);
    }
  };

  useEffect(() => {
    const ws = new WebSocket(WS_URL);
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_message') {
        const msg = data.message as TicketMessage;
        setTicket(prev => {
          if (prev && prev.id === msg.ticket_id) {
            // Check if msg already exists to avoid duplicates from handleSend
            if (!prev.messages.find(m => m.id === msg.id)) {
              if (msg.is_support === 1) {
                // Play sound if support replied
                new Audio('/notification.mp3').play().catch(() => {});
              }
              return { ...prev, messages: [...prev.messages, msg] };
            }
          }
          return prev;
        });
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  const handleSend = async () => {
    if (!message.trim() || !ticket) return;
    setIsLoading(true);
    try {
      const newMsg = await supportApi.sendMessage(ticket.id, message);
      setTicket({ ...ticket, messages: [...ticket.messages, newMsg] });
      setMessage('');
    } catch (e) {
      console.error('Failed to send message', e);
    } finally {
      setIsLoading(false);
    }
  };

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
            <div className="h-64 overflow-y-auto mb-4 space-y-3 pr-2 flex flex-col">
              {(!ticket || ticket.messages.length === 0) && (
                <p className="text-[rgba(242,242,242,0.5)] text-sm text-center mt-4">
                  Опишите вашу проблему, и мы постараемся помочь.
                </p>
              )}
              {ticket?.messages.map(msg => (
                <div
                  key={msg.id}
                  className={`
                    p-3 rounded-2xl max-w-[80%]
                    ${msg.is_support
                      ? 'bg-[rgba(255,255,255,0.1)] mr-auto'
                      : 'bg-[#FF3B00]/20 ml-auto'
                    }
                  `}
                >
                  <p className="text-sm text-[#F2F2F2] whitespace-pre-wrap">{msg.text}</p>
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
                disabled={isLoading || !ticket}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSend();
                  }
                }}
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !ticket}
                className="p-3 rounded-full bg-[#FF3B00] text-white hover:bg-[#FF3B00]/90 transition-colors disabled:opacity-50"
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

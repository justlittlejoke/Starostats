import { useState, useEffect } from 'react';
import { Search, Calendar, Send } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { Input } from '../components/Input';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import { supportApi, Ticket } from '../../api/support';
import { TicketMessage } from '../../api/support';
import { WS_URL } from '../../api/client';

interface SupportPageProps {
  onLogout: () => void;
  onTabChange?: (tab: string) => void;
  activeTab?: string;
  userRole?: string;
}

export function SupportPage({ onLogout, onTabChange, activeTab = 'support', userRole }: SupportPageProps) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const data = await supportApi.getTickets();
      setTickets(data);
      if (data.length > 0 && selectedTicketId === null) {
        setSelectedTicketId(data[0].id);
      }
    } catch (e) {
      console.error('Failed to load tickets', e);
    }
  };

  useEffect(() => {
    const ws = new WebSocket(WS_URL);
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_message') {
        const msg = data.message as TicketMessage;
        setTickets(prevTickets => {
          return prevTickets.map(t => {
            if (t.id === msg.ticket_id) {
              if (!t.messages.find(m => m.id === msg.id)) {
                if (msg.is_support === 0) {
                  // User sent a message, play sound
                  new Audio('/notification.mp3').play().catch(() => {});
                }
                return { ...t, messages: [...t.messages, msg] };
              }
            }
            return t;
          });
        });
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  const handleSend = async () => {
    if (!message.trim() || !selectedTicketId) return;
    setIsLoading(true);
    try {
      const newMsg = await supportApi.sendMessage(selectedTicketId, message);
      setTickets(tickets.map(t => {
        if (t.id === selectedTicketId) {
          return { ...t, messages: [...t.messages, newMsg] };
        }
        return t;
      }));
      setMessage('');
    } catch (e) {
      console.error('Failed to send message', e);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTickets = tickets.filter(ticket =>
    (ticket.user_name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedTicketData = tickets.find(t => t.id === selectedTicketId);

  return (
    <div className="min-h-screen px-8 py-8">
      <div className="max-w-7xl mx-auto">
        <Navigation
          onLogout={onLogout}
          onTabChange={onTabChange}
          activeTab={activeTab}
          userRole={userRole}
        />

        {/* Filters */}
        <GlassCard className="p-6 mb-8">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Группа</label>
              <select className="w-full px-4 py-2 rounded-full bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-[#F2F2F2] focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)]">
                <option value="">Все группы</option>
                {/* Dynamically extract unique groups if desired, for now just static placeholder structure */}
              </select>
            </div>
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Поиск</label>
              <Input
                placeholder="Поиск по имени"
                icon={<Search size={18} />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </GlassCard>

        {/* Main content */}
        <div className="grid grid-cols-5 gap-8">
          {/* Tickets list */}
          <div className="col-span-2">
            <GlassCard className="p-6 h-full max-h-[800px] flex flex-col">
              <h3 className="text-[#F2F2F2] mb-4 text-xl">Активные обращения</h3>
              <div className="space-y-2 overflow-y-auto pr-2 flex-1">
                {filteredTickets.map((ticket) => (
                  <button
                    key={ticket.id}
                    onClick={() => setSelectedTicketId(ticket.id)}
                    className={`
                      w-full p-4 rounded-2xl transition-all duration-200 text-left
                      ${selectedTicketId === ticket.id
                        ? 'bg-[rgba(255,59,0,0.1)] border border-[rgba(255,59,0,0.3)] shadow-[0_0_20px_rgba(255,59,0,0.2)]'
                        : 'bg-[rgba(255,255,255,0.03)] border border-transparent hover:bg-[rgba(255,255,255,0.06)]'
                      }
                    `}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-2 ${!ticket.is_closed ? 'bg-[#FF3B00]' : 'bg-[rgba(242,242,242,0.3)]'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[#F2F2F2] mb-1 truncate">{ticket.user_name || `Пользователь #${ticket.user_id}`}</p>
                        <p className="text-sm text-[rgba(242,242,242,0.5)] truncate">{ticket.user_group || 'Без группы'}</p>
                      </div>
                    </div>
                  </button>
                ))}
                {filteredTickets.length === 0 && (
                  <p className="text-[rgba(242,242,242,0.5)] text-center mt-8">Нет обращений</p>
                )}
              </div>
            </GlassCard>
          </div>

          {/* Chat */}
          <div className="col-span-3">
            <GlassCard className="p-6 h-[800px] flex flex-col">
              {selectedTicketData ? (
                <>
                  <div className="mb-6 pb-4 border-b border-[rgba(255,255,255,0.1)]">
                    <h3 className="text-2xl text-[#F2F2F2] mb-2">{selectedTicketData.user_name || `Пользователь #${selectedTicketData.user_id}`}</h3>
                    <p className="text-[rgba(242,242,242,0.72)]">Группа: {selectedTicketData.user_group || 'Неизвестно'}</p>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2 flex flex-col">
                    {selectedTicketData.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${!msg.is_support ? 'justify-start' : 'justify-end'}`}
                      >
                        <div
                          className={`
                            max-w-[70%] p-4 rounded-2xl
                            ${msg.is_support
                              ? 'bg-[#FF3B00]/20 border border-[#FF3B00]/30'
                              : 'bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.1)]'
                            }
                          `}
                        >
                          <p className="text-[#F2F2F2] mb-1 whitespace-pre-wrap">{msg.text}</p>
                          <p className="text-xs text-[rgba(242,242,242,0.5)] text-right">
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))}
                    {selectedTicketData.messages.length === 0 && (
                      <p className="text-[rgba(242,242,242,0.5)] text-center my-auto">
                        История сообщений пуста.
                      </p>
                    )}
                  </div>

                  {/* Input */}
                  <div className="flex gap-3 pt-4 border-t border-[rgba(255,255,255,0.1)]">
                    <Input
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Введите сообщение..."
                      className="flex-1"
                      disabled={isLoading}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleSend();
                        }
                      }}
                    />
                    <button
                      onClick={handleSend}
                      disabled={isLoading || !message.trim()}
                      className="px-6 py-3 rounded-full bg-[#FF3B00] text-white hover:bg-[#FF3B00]/90 transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-[rgba(242,242,242,0.5)] text-center">
                    Выберите тикет для просмотра сообщений
                  </p>
                </div>
              )}
            </GlassCard>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}


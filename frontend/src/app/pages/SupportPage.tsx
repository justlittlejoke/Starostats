import { useState } from 'react';
import { Search, Calendar, Send } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { Input } from '../components/Input';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';

interface SupportPageProps {
  onLogout: () => void;
  onTabChange?: (tab: string) => void;
  activeTab?: string;
}

export function SupportPage({ onLogout, onTabChange, activeTab = 'support' }: SupportPageProps) {
  const [selectedTicket, setSelectedTicket] = useState<number | null>(0);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const tickets = [
    { id: 0, name: 'Иванов Иван Иванович', group: 'НКНбд-01-22', date: '28.04.2026', important: true },
    { id: 1, name: 'Петров Петр Петрович', group: 'НКНбд-02-22', date: '27.04.2026', important: false },
    { id: 2, name: 'Сидоров Сидор Сидорович', group: 'НКНбд-01-22', date: '26.04.2026', important: false },
    { id: 3, name: 'Алексеева Мария Ивановна', group: 'НКНбд-03-22', date: '25.04.2026', important: true },
  ];

  const filteredTickets = tickets.filter(ticket =>
    ticket.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedTicketData = selectedTicket !== null ? tickets[selectedTicket] : null;

  const chatMessages = [
    { id: 1, text: 'Здравствуйте! Не могу войти в систему', isUser: true, time: '10:30' },
    { id: 2, text: 'Здравствуйте! Какая ошибка появляется?', isUser: false, time: '10:32' },
    { id: 3, text: 'Пишет "Неверный логин или пароль"', isUser: true, time: '10:33' },
    { id: 4, text: 'Попробуйте восстановить пароль через форму входа', isUser: false, time: '10:35' },
  ];

  return (
    <div className="min-h-screen px-8 py-8">
      <div className="max-w-7xl mx-auto">
        <Navigation
          onLogout={onLogout}
          onTabChange={onTabChange}
          activeTab={activeTab}
        />

        {/* Filters */}
        <GlassCard className="p-6 mb-8">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Группа</label>
              <select className="w-full px-4 py-2 rounded-full bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-[#F2F2F2] focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)]">
                <option>Все группы</option>
                <option>НКНбд-01-22</option>
                <option>НКНбд-02-22</option>
              </select>
            </div>
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Дата</label>
              <Input type="date" defaultValue="2026-04-28" icon={<Calendar size={18} />} />
            </div>
          </div>
        </GlassCard>

        {/* Main content */}
        <div className="grid grid-cols-5 gap-8">
          {/* Tickets list */}
          <div className="col-span-2">
            <GlassCard className="p-6">
              <Input
                placeholder="Поиск обращения"
                icon={<Search size={18} />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="mb-4"
              />
              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
                {filteredTickets.map((ticket) => (
                  <button
                    key={ticket.id}
                    onClick={() => setSelectedTicket(ticket.id)}
                    className={`
                      w-full p-4 rounded-2xl transition-all duration-200 text-left
                      ${selectedTicket === ticket.id
                        ? 'bg-[rgba(255,59,0,0.1)] border border-[rgba(255,59,0,0.3)] shadow-[0_0_20px_rgba(255,59,0,0.2)]'
                        : 'bg-[rgba(255,255,255,0.03)] border border-transparent hover:bg-[rgba(255,255,255,0.06)]'
                      }
                    `}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-2 ${ticket.important ? 'bg-[#FF3B00]' : 'bg-[rgba(242,242,242,0.3)]'}`} />
                      <div className="flex-1">
                        <p className="text-[#F2F2F2] mb-1">{ticket.name}</p>
                        <p className="text-sm text-[rgba(242,242,242,0.5)]">{ticket.date}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Chat */}
          <div className="col-span-3">
            <GlassCard className="p-6 h-full flex flex-col">
              {selectedTicketData && (
                <>
                  <div className="mb-6 pb-4 border-b border-[rgba(255,255,255,0.1)]">
                    <h3 className="text-2xl text-[#F2F2F2] mb-2">{selectedTicketData.name}</h3>
                    <p className="text-[rgba(242,242,242,0.72)]">Группа: {selectedTicketData.group}</p>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2 max-h-[400px]">
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`
                            max-w-[70%] p-4 rounded-2xl
                            ${msg.isUser
                              ? 'bg-[#FF3B00]/20 border border-[#FF3B00]/30'
                              : 'bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.1)]'
                            }
                          `}
                        >
                          <p className="text-[#F2F2F2] mb-1">{msg.text}</p>
                          <p className="text-xs text-[rgba(242,242,242,0.5)] text-right">{msg.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Input */}
                  <div className="flex gap-3 pt-4 border-t border-[rgba(255,255,255,0.1)]">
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
                      className="px-6 py-3 rounded-full bg-[#FF3B00] text-white hover:bg-[#FF3B00]/90 transition-colors flex items-center gap-2"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </>
              )}
            </GlassCard>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}

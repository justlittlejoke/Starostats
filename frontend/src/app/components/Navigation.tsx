import { Settings, LogOut } from 'lucide-react';
import { Button } from './Button';

interface NavigationProps {
  onLogout: () => void;
  onSettings?: () => void;
  showSettings?: boolean;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  userRole?: string;
}

export function Navigation({
  onLogout,
  onSettings,
  showSettings = false,
  activeTab = 'attendance',
  onTabChange,
  userRole = 'guest'
}: NavigationProps) {
  const allTabs = [
    { id: 'attendance', label: 'Посещаемость', roles: ['superadmin', 'starosta'] },
    { id: 'statistics', label: 'Статистика', roles: ['superadmin', 'starosta'] },
    { id: 'support', label: 'Support', roles: ['superadmin', 'support'] }
  ];

  const tabs = allTabs.filter(tab => tab.roles.includes(userRole));

  return (
    <nav className="mb-12">
      <div className="flex items-center justify-between mb-8">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <span className="text-[#FF3B00]">•</span>
          <span className="text-[#F2F2F2] text-lg">RUDN · StarStat</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {showSettings && onSettings && (
            <button
              onClick={onSettings}
              className="p-2 rounded-full hover:bg-[rgba(255,255,255,0.1)] transition-colors text-[rgba(242,242,242,0.72)] hover:text-[#F2F2F2]"
            >
              <Settings size={20} />
            </button>
          )}
          <Button onClick={onLogout} variant="primary" className="text-sm px-6 py-2">
            Выйти
          </Button>
        </div>
      </div>

      {/* Tabs */}
      {onTabChange && (
        <div className="flex gap-6 border-b border-[rgba(255,255,255,0.10)]">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                pb-3 px-2 transition-all duration-200 relative
                ${activeTab === tab.id
                  ? 'text-[#FF3B00]'
                  : 'text-[rgba(242,242,242,0.72)] hover:text-[#F2F2F2]'
                }
              `}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF3B00]" />
              )}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}

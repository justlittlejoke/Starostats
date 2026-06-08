import { useState, useEffect } from 'react';
import { Background } from './components/Background';
import { SupportWidget } from './components/SupportWidget';
import { WelcomePage } from './pages/WelcomePage';
import { LoginModal } from './pages/LoginModal';
import { AttendancePage } from './pages/AttendancePage';
import { StatisticsPage } from './pages/StatisticsPage';
import { StudentPage } from './pages/StudentPage';
import { SupportPage } from './pages/SupportPage';
import { SuperAdminModal } from './pages/SuperAdminModal';
import { authApi } from '../api/auth';
import { getSavedUser } from '../api/client';

type UserRole = 'guest' | 'superadmin' | 'starosta' | 'student' | 'support';
type Page = 'welcome' | 'attendance' | 'statistics' | 'student' | 'support';

export default function App() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSuperAdminModalOpen, setIsSuperAdminModalOpen] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('guest');
  const [currentPage, setCurrentPage] = useState<Page>('welcome');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Restore session from localStorage on page load
  useEffect(() => {
    const saved = getSavedUser();
    if (saved?.role) {
      setUserRole(saved.role as UserRole);
      setCurrentPage(roleToPage(saved.role));
    }
  }, []);

  const roleToPage = (role: string): Page => {
    if (role === 'student') return 'student';
    if (role === 'support') return 'support';
    return 'attendance';
  };

  const handleLogin = async (username: string, password: string) => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const result = await authApi.login(username, password);
      setUserRole(result.role as UserRole);
      setCurrentPage(roleToPage(result.role));
      setIsLoginModalOpen(false);
    } catch (err: any) {
      const msg = err?.response?.data?.detail ?? 'Ошибка подключения к серверу';
      setLoginError(msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    authApi.logout();
    setUserRole('guest');
    setCurrentPage('welcome');
  };

  const handleTabChange = (tab: string) => {
    setCurrentPage(tab as Page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'welcome':
        return <WelcomePage onLogin={() => setIsLoginModalOpen(true)} />;
      case 'attendance':
        return (
          <AttendancePage
            onLogout={handleLogout}
            onTabChange={handleTabChange}
            activeTab={currentPage}
            showSettings={userRole === 'superadmin'}
            onSettings={() => setIsSuperAdminModalOpen(true)}
          />
        );
      case 'statistics':
        return (
          <StatisticsPage
            onLogout={handleLogout}
            onTabChange={handleTabChange}
            activeTab={currentPage}
            showSettings={userRole === 'superadmin'}
            onSettings={() => setIsSuperAdminModalOpen(true)}
          />
        );
      case 'student':
        return <StudentPage onLogout={handleLogout} />;
      case 'support':
        return (
          <SupportPage
            onLogout={handleLogout}
            onTabChange={handleTabChange}
            activeTab={currentPage}
          />
        );
      default:
        return <WelcomePage onLogin={() => setIsLoginModalOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen">
      <Background />

      <div className="relative z-10">
        {renderPage()}
      </div>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => { setIsLoginModalOpen(false); setLoginError(null); }}
        onLogin={handleLogin}
        error={loginError}
        isLoading={isLoggingIn}
      />

      <SuperAdminModal
        isOpen={isSuperAdminModalOpen}
        onClose={() => setIsSuperAdminModalOpen(false)}
      />

      {userRole !== 'guest' && <SupportWidget />}
    </div>
  );
}
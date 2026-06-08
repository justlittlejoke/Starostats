import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { authApi } from '../../api/auth';
import { useState } from 'react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (role: any) => void;
}

export function LoginModal({ isOpen, onClose, onSuccess }: LoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const data = await authApi.login(username, password);
      onSuccess(data.role);
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Ошибка авторизации');
      setIsLoading(false);
    }
  };

  const handleTestAccountClick = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Вход в систему">
      <div className="space-y-6">
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[rgba(242,242,242,0.72)] mb-1">
              Логин
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] rounded-xl text-[#F2F2F2] focus:outline-none focus:border-[rgba(255,255,255,0.2)]"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[rgba(242,242,242,0.72)] mb-1">
              Пароль
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] rounded-xl text-[#F2F2F2] focus:outline-none focus:border-[rgba(255,255,255,0.2)]"
              required
            />
          </div>

          {error && (
            <div className="px-4 py-3 rounded-2xl bg-[rgba(255,59,0,0.1)] border border-[rgba(255,59,0,0.3)] text-[#FF3B00] text-sm text-left">
              {error}
            </div>
          )}

          <Button 
            type="submit" 
            variant="primary" 
            className="w-full" 
            disabled={isLoading}
          >
            {isLoading ? 'Загрузка...' : 'Войти'}
          </Button>
        </form>

        <div className="pt-4 border-t border-[rgba(255,255,255,0.1)]">
          <p className="text-sm text-[rgba(242,242,242,0.72)] mb-3">Тестовые аккаунты:</p>
          <ul className="text-xs space-y-2">
            <li>
              <button type="button" onClick={() => handleTestAccountClick('admin', 'admin123')} className="text-left w-full hover:bg-[rgba(255,255,255,0.05)] p-2 rounded">
                <strong>admin / admin123</strong> — Супер-админ
              </button>
            </li>
            <li>
              <button type="button" onClick={() => handleTestAccountClick('starosta1', 'pass123')} className="text-left w-full hover:bg-[rgba(255,255,255,0.05)] p-2 rounded">
                <strong>starosta1 / pass123</strong> — Староста (НКНбд-01-22)
              </button>
            </li>
            <li>
              <button type="button" onClick={() => handleTestAccountClick('starosta2', 'pass123')} className="text-left w-full hover:bg-[rgba(255,255,255,0.05)] p-2 rounded">
                <strong>starosta2 / pass123</strong> — Староста (НКНбд-02-22)
              </button>
            </li>
            <li>
              <button type="button" onClick={() => handleTestAccountClick('student1', 'pass123')} className="text-left w-full hover:bg-[rgba(255,255,255,0.05)] p-2 rounded">
                <strong>student1 / pass123</strong> — Студент
              </button>
            </li>
            <li>
              <button type="button" onClick={() => handleTestAccountClick('support1', 'pass123')} className="text-left w-full hover:bg-[rgba(255,255,255,0.05)] p-2 rounded">
                <strong>support1 / pass123</strong> — Поддержка
              </button>
            </li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}

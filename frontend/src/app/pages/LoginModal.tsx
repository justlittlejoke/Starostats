import { useState } from 'react';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Button } from '../components/Button';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (username: string, password: string) => void;
  error?: string | null;
  isLoading?: boolean;
}

export function LoginModal({ isOpen, onClose, onLogin, error, isLoading }: LoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(username, password);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Вход в систему">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-[#F2F2F2] mb-2">Логин</label>
          <Input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Введите логин"
            required
          />
        </div>

        <div>
          <label className="block text-[#F2F2F2] mb-2">Пароль</label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Введите пароль"
            required
          />
          <div className="mt-2 text-right">
            <a href="#" className="text-sm text-[rgba(242,242,242,0.5)] hover:text-[#FF3B00] transition-colors">
              Забыл пароль
            </a>
          </div>
        </div>

        {/* API error message */}
        {error && (
          <div className="px-4 py-3 rounded-2xl bg-[rgba(255,59,0,0.1)] border border-[rgba(255,59,0,0.3)] text-[#FF3B00] text-sm">
            {error}
          </div>
        )}

        <Button type="submit" variant="primary" className="w-full" disabled={isLoading}>
          {isLoading ? 'Вход...' : 'Войти'}
        </Button>
      </form>
    </Modal>
  );
}

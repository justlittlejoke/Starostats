import { Button } from '../components/Button';

interface WelcomePageProps {
  onLogin: () => void;
}

export function WelcomePage({ onLogin }: WelcomePageProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-4xl">
        <h1 className="text-7xl mb-4 tracking-wider" style={{
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 700,
          letterSpacing: '0.1em'
        }}>
          <span className="text-[#F2F2F2]">Добро пожаловать в</span>
        </h1>
        <h2 className="text-8xl mb-8 tracking-widest" style={{
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 800,
          letterSpacing: '0.15em'
        }}>
          <span className="text-[#F2F2F2]">STARSTAT</span>
        </h2>
        <p className="text-xl text-[rgba(242,242,242,0.72)] mb-12 max-w-2xl mx-auto">
          Сайт предназначенный для ведения посещаемости, домашних заданий и успеваемости
        </p>
        <Button onClick={onLogin} variant="primary" className="text-lg px-12 py-4">
          Войти
        </Button>
      </div>
    </div>
  );
}

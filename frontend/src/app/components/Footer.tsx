import { GlassCard } from './GlassCard';

export function Footer() {
  return (
    <footer className="mt-32 mb-8 -mx-8 px-8">
      <GlassCard className="p-12 bg-gradient-to-b from-[rgba(255,59,0,0.05)] to-[rgba(255,255,255,0.06)] rounded-none">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* RUDN University */}
          <div>
            <h3 className="text-[#F2F2F2] mb-4">RUDN University</h3>
            <p className="text-[rgba(242,242,242,0.72)] text-sm">
              Российский университет дружбы народов
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-[#F2F2F2] mb-4">Навигация</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-[rgba(242,242,242,0.72)] hover:text-[#FF3B00] transition-colors">
                  Посещаемость
                </a>
              </li>
              <li>
                <a href="#" className="text-[rgba(242,242,242,0.72)] hover:text-[#FF3B00] transition-colors">
                  Статистика
                </a>
              </li>
              <li>
                <a href="#" className="text-[rgba(242,242,242,0.72)] hover:text-[#FF3B00] transition-colors">
                  Support
                </a>
              </li>
            </ul>
          </div>

          {/* Documents */}
          <div>
            <h3 className="text-[#F2F2F2] mb-4">Документы</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-[rgba(242,242,242,0.72)] hover:text-[#FF3B00] transition-colors">
                  Политика конфиденциальности
                </a>
              </li>
              <li>
                <a href="#" className="text-[rgba(242,242,242,0.72)] hover:text-[#FF3B00] transition-colors">
                  Условия использования
                </a>
              </li>
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="text-[#F2F2F2] mb-4">Контакты</h3>
            <p className="text-[rgba(242,242,242,0.72)] text-sm">
              support@starstat.rudn.ru
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-[rgba(255,255,255,0.10)]">
          <p className="text-[rgba(242,242,242,0.5)] text-sm text-center">
            © 2026 STARSTAT. Все права защищены.
          </p>
        </div>
      </GlassCard>
    </footer>
  );
}

import { AppSection } from '../types/app';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

export function TopBar({ activeSection, onNavigate }: TopBarProps) {
  const navItems: { id: AppSection; label: string }[] = [
    { id: 'memory', label: 'Xotira' },
    { id: 'math', label: 'Matematika' },
    { id: 'words', label: 'So‘zlar' },
    { id: 'music', label: 'Musiqa' },
    { id: 'progress', label: 'Yutuqlarim' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors cursor-pointer"
        >
          Zukko
        </button>

        <nav aria-label="Asosiy menyu" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-sky-600 text-sky-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="px-4 py-2.5 min-h-[40px] rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
          >
            Rasm chizish
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation bar */}
      <nav
        aria-label="Mobil menyu"
        className="md:hidden border-t border-slate-100 px-3 py-1.5 flex items-center justify-between gap-2 overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeSection === 'home'
              ? 'bg-sky-50 text-sky-700'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Bosh sahifa
        </button>
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

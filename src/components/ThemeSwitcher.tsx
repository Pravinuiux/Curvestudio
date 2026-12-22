import { Monitor, Moon, Sun } from 'lucide-react';
import { type ThemeMode, useTheme } from '../lib/theme.tsx';

const options: Array<{ value: ThemeMode; label: string; Icon: typeof Sun }> = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

interface ThemeSwitcherProps {
  showLabels?: boolean;
  className?: string;
}

export function ThemeSwitcher({ showLabels = false, className = '' }: ThemeSwitcherProps) {
  const { mode, setMode } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Appearance theme"
      className={`theme-switcher ${showLabels ? 'w-full justify-between' : ''} ${className}`}
    >
      {options.map(({ value, label, Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            onClick={() => setMode(value)}
            className={`theme-switcher-btn ${active ? 'theme-switcher-btn-active' : ''} ${
              showLabels ? 'flex-1 px-3 py-2 text-xs font-medium' : ''
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {showLabels && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}

    
import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useT } from "../i18n.jsx";

const devs = [
  {
    id:1,
    name: 'Moouhida',
    role: "frontendDeveloper",
    avatar: '/imgs/moouhida.png',
    color: 'yellow',
  },
  {
    id: 2,
    name: 'H-el-ahr',
    role: "backendDeveloper",
    avatar: '/imgs/h-el-ahr.png',
    color: 'sky',
  },
  {
    id: 3,
    name: 'Lasoubai',
    role: "backendDeveloper",
    avatar: '/imgs/lasoubai.png',
    color: 'green',
  },
  {
    id: 4,
    name: 'Sel-ghai',
    role: "backendDeveloper",
    avatar: '/imgs/sel-ghai.png',
    color: 'yellow',
  },
]

export default function Footer({ onOpenLegal, themeMode, onThemeChange }) {
  const t = useT();
  const [activeId, setActiveId] = useState(null);

  const toggleDev = (id) => {
    setActiveId((prev) => (prev === id ? null : id));
  };

  return (
    <footer dir="ltr" className="relative w-full h-10 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-t border-zinc-800/80 flex items-center justify-between pr-6 overflow-hidden select-none">
      <div className="h-full flex items-stretch">
        {devs.map((dev, index) => {
          const isFirst = index === 0;
          const isActive = activeId === dev.id;

          const clipPath = isFirst
            ? 'polygon(0 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 0 100%)'
            : 'polygon(0 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 0 100%, 18px 50%)';

          return (
            <button
              key={dev.id}
              type="button"
              onClick={() => toggleDev(dev.id)}
              style={{
                clipPath,
                zIndex: isActive ? 20 : 10 - index,
              }}
              className={`relative h-full flex items-center text-left bg-zinc-900 transition-all duration-300 ease-out cursor-pointer focus:outline-none group ${
                !isFirst ? '-ml-3.5' : ''
              } ${isActive ? 'w-40 sm:w-48 bg-zinc-900' : 'w-16 hover:brightness-110'}`}
            >
              <div
                className="relative h-10 w-16 shrink-0 overflow-hidden"
              >
                <img
                  src={dev.avatar}
                  alt={dev.name}
                  className="h-10 w-16 object-cover object-center transition-transform duration-300 group-hover:scale-105"
                />
                {isActive && (
                  <div className="absolute inset-y-0 right-0 w-6 bg-gradient-to-r from-transparent to-zinc-900" />
                )}
              </div>
              <div
                className={`flex flex-col justify-center pr-7 pl-3 overflow-hidden whitespace-nowrap transition-all duration-300 ${
                  isActive ? 'opacity-100 max-w-[180px]' : 'opacity-0 max-w-0 p-0'
                }`}
              >
                <span className="text-sm font-semibold text-zinc-100 tracking-tight">
                  {dev.name}
                </span>
                <span className="text-xs font-medium text-emerald-400">
                  {t(dev.role)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mx-auto flex max-w-6xl flex-wrap items-around justify-end  mr-12 gap-2 px-6 py-5">
        <button
          type="button"
          onClick={() => onOpenLegal("privacy")}
          className="cursor-pointer  text-gray-400 hover:gray-500"
        >
          {t("privacy")}
        </button>
        <button
          type="button"
          onClick={() => onOpenLegal("terms")}
          className="cursor-pointer  text-gray-400 hover:gray-500"
        >
          {t("terms")}
        </button>
        <div
          role="group"
          aria-label={t("colorTheme")}
          className="ml-4 inline-flex items-center gap-0.5 rounded-full border border-zinc-700 bg-zinc-950 p-1"
        >
          {[
            ["light", "lightMode", Sun],
            ["dark", "darkMode", Moon],
          ].map(([mode, label, Icon]) => (
            <button
              key={mode}
              type="button"
              onClick={() => onThemeChange(mode)}
              aria-label={t(label)}
              aria-pressed={themeMode === mode}
              title={t(label)}
              className={`grid size-6 cursor-pointer place-items-center rounded-full transition-colors ${
                themeMode === mode
                  ? "bg-accent text-zinc-100"
                  : "text-accent-500 hover:text-zinc-200"
              }`}
            >
              <Icon size={14} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}


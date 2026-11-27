    
import React, { useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

const devs = [
  {
    id:1,
    name: 'Moouhida',
    role: 'Frontend dev',
    avatar: './src/public/imgs/moouhida.jpg',
    color: 'yellow',
  },
  {
    id: 2,
    name: 'H-el-ahr',
    role: 'Backend dev',
    avatar: './src/public/imgs/h-el-ahr.jpg',
    color: 'sky',
  },
  {
    id: 3,
    name: 'Lasoubai',
    role: 'Backend dev',
    avatar: './src/public/imgs/lasoubai.jpg',
    color: 'green',
  },
  {
    id: 4,
    name: 'Sel-ghai',
    role: 'Backend dev',
    avatar: './src/public/imgs/sel-ghai.jpg',
    color: 'yellow',
  },
]

export default function Footer({ onOpenLegal, themeMode, onThemeChange }) {
  const l = " LatinSquares"
  const [activeId, setActiveId] = useState(null);

  const toggleDev = (id) => {
    setActiveId((prev) => (prev === id ? null : id));
  };

  return (
    <footer className="w-full h-10 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-t border-zinc-800/80 flex items-center justify-between pr-6 overflow-hidden select-none">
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
                  {dev.role}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mx-auto flex max-w-6xl flex-wrap items-around justify-end  mr-12 gap-2 px-6 py-5">
        {/* <span className="ml-10 flex justify-begin"> ©2026-2026{l}</span> */}
        <button
          type="button"
          onClick={() => (onOpenLegal("privacy"))}
          className="cursor-pointer  text-gray-400 hover:gray-500"
        >
          Privacy policy
        </button>
        <button
          type="button"
          onClick={() => onOpenLegal("terms")}
          className="cursor-pointer  text-gray-400 hover:gray-500"
        >
          Terms of service
        </button>
        <div
          role="group"
          aria-label="Color theme"
          className="ml-4 inline-flex items-center gap-0.5 rounded-full border border-zinc-700 bg-zinc-950 p-1"
        >
          {[
            ["system", "System theme", Monitor],
            ["light", "Light mode", Sun],
            ["dark", "Dark mode", Moon],
          ].map(([mode, label, Icon]) => (
            <button
              key={mode}
              type="button"
              onClick={() => onThemeChange(mode)}
              aria-label={label}
              aria-pressed={themeMode === mode}
              title={label}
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


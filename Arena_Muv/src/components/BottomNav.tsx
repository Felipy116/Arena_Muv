import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Home, Trophy, ShoppingBag, User as UserIcon } from 'lucide-react';
import { cn } from '../lib/utils';

export const BottomNav = () => {
  const location = useLocation();
  const navItems = [
    { path: '/home', icon: Home, label: 'Início' },
    { path: '/ranking', icon: Trophy, label: 'Arena' },
    { path: '/store', icon: ShoppingBag, label: 'Loja' },
    { path: '/profile', icon: UserIcon, label: 'Perfil' },
  ];

  if (['/', '/login', '/register', '/teacher-dashboard', '/teacher-register', '/admin-dashboard'].includes(location.pathname)) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background-dark/95 backdrop-blur-xl border-t border-primary/10 px-4 py-3 pb-8 z-50">
      <div className="flex items-center justify-around max-w-2xl mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1.5 transition-all relative",
                isActive ? "text-primary" : "text-slate-500 hover:text-slate-300"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="nav-glow"
                  className="absolute -top-3 size-8 bg-primary/20 blur-xl rounded-full"
                />
              )}
              <item.icon className={cn("size-6 transition-transform", isActive && "scale-110 fill-current")} />
              <span className="text-[9px] font-black uppercase tracking-widest">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

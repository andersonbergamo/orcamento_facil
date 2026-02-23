
import React from 'react';
import { useApp } from '../context/AppContext';
import { View } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
  fullWidth?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, showNav = true, fullWidth = false }) => {
  const { currentView, navigate } = useApp();

  const navItems: { view: View; icon: string; label: string }[] = [
    { view: 'dashboard', icon: 'dashboard', label: 'Início' },
    { view: 'clients', icon: 'group', label: 'Clientes' },
    { view: 'budgets-list', icon: 'description', label: 'Orçamentos' },
    { view: 'settings', icon: 'settings', label: 'Ajustes' },
  ];

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      {/* Sidebar for Desktop */}
      {showNav && (
        <aside className="hidden md:flex w-64 flex-col fixed inset-y-0 bg-white border-r border-slate-200 z-50">
          <div className="flex items-center gap-3 px-6 h-20 border-b border-slate-100">
            <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-primary font-bold">description</span>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent italic">Orça<span className="text-slate-900 not-italic">Fácil</span></h1>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.view}
                onClick={() => navigate(item.view)}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all ${currentView === item.view
                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <span className={`material-symbols-outlined ${currentView === item.view ? 'font-variation-settings-filled' : ''}`}>
                  {item.icon}
                </span>
                <span className="font-semibold">{item.label}</span>
                {currentView === item.view && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60"></div>
                )}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-xs font-medium text-slate-400 mb-1 leading-none uppercase tracking-wider">Versão Pro</p>
              <p className="text-sm font-bold text-slate-900">Gerenciador de Atividades</p>
            </div>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className={`flex flex-col flex-1 ${showNav ? 'md:ml-64' : ''}`}>
        <main className={`flex-1 ${!fullWidth ? 'max-w-6xl mx-auto w-full' : 'w-full'} ${showNav ? 'pb-24 md:pb-8' : ''}`}>
          <div className={`${!fullWidth ? 'p-0 md:p-8' : 'p-0'}`}>
            <div className={`bg-white ${!fullWidth ? 'md:rounded-3xl md:shadow-xl md:shadow-slate-200/50 md:border md:border-slate-100 overflow-hidden min-h-[calc(100vh-4rem)]' : 'min-h-screen'}`}>
              {children}
            </div>
          </div>
        </main>

        {/* Bottom Nav for Mobile */}
        {showNav && (
          <nav className="fixed bottom-0 z-50 bg-white/80 backdrop-blur-lg border-t border-slate-100 pb-safe w-full md:hidden">
            <div className="flex justify-around items-center h-16 px-2">
              {navItems.map((item) => (
                <button
                  key={item.view}
                  onClick={() => navigate(item.view)}
                  className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-all ${currentView === item.view ? 'text-primary scale-110' : 'text-slate-400'
                    }`}
                >
                  <span className={`material-symbols-outlined text-[24px] ${currentView === item.view ? 'font-variation-settings-filled' : ''}`}>
                    {item.icon}
                  </span>
                  <span className="text-[10px] font-bold">{item.label}</span>
                </button>
              ))}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};

export default Layout;

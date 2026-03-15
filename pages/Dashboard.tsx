
import React from 'react';
import { useApp } from '../context/AppContext';
import { BudgetStatus } from '../types';
import Layout from '../components/Layout';
import { formatCurrency, formatDate } from '../utils/formatters';

const Dashboard: React.FC = () => {
  const { budgets, navigate, viewBudget, settings, user } = useApp();
  const [period, setPeriod] = React.useState('all');
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');

  const filteredBudgets = budgets.filter(b => {
    const [year, month, day] = b.date.split('-').map(Number);
    const bDate = new Date(year, month - 1, day);
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    if (period === 'all') return true;

    if (period === 'today') {
      return bDate.toDateString() === now.toDateString();
    }

    if (period === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(now.getDate() - 7);
      weekAgo.setHours(0, 0, 0, 0);
      return bDate >= weekAgo;
    }

    if (period === 'month') {
      const monthAgo = new Date();
      monthAgo.setDate(now.getDate() - 30);
      monthAgo.setHours(0, 0, 0, 0);
      return bDate >= monthAgo;
    }

    if (period === 'current_month') {
      return bDate.getMonth() === now.getMonth() && bDate.getFullYear() === now.getFullYear();
    }

    if (period === 'last_month') {
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return bDate.getMonth() === lastMonth.getMonth() && bDate.getFullYear() === lastMonth.getFullYear();
    }

    if (period === 'custom') {
      if (!startDate || !endDate) return true;
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      return bDate >= start && bDate <= end;
    }
    return true;
  });

  const stats = {
    pending: {
      count: filteredBudgets.filter(b => b.status === BudgetStatus.EM_ANDAMENTO).length,
      total: filteredBudgets.filter(b => b.status === BudgetStatus.EM_ANDAMENTO).reduce((acc, b) => acc + b.total, 0)
    },
    approved: {
      count: filteredBudgets.filter(b => b.status === BudgetStatus.APROVADO).length,
      total: filteredBudgets.filter(b => b.status === BudgetStatus.APROVADO).reduce((acc, b) => acc + b.total, 0)
    },
    canceled: {
      count: filteredBudgets.filter(b => b.status === BudgetStatus.CANCELADO).length,
      total: filteredBudgets.filter(b => b.status === BudgetStatus.CANCELADO).reduce((acc, b) => acc + b.total, 0)
    },
  };



  const getStatusStyle = (status: BudgetStatus) => {
    switch (status) {
      case BudgetStatus.APROVADO: return 'bg-green-50 text-green-700 ring-green-600/20';
      case BudgetStatus.CANCELADO: return 'bg-red-50 text-red-700 ring-red-600/10';
      default: return 'bg-blue-50 text-blue-700 ring-blue-700/10';
    }
  };

  return (
    <Layout>
      <header className="sticky top-0 z-50 flex items-center bg-white px-4 md:px-8 py-4 md:py-6 justify-between border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20 text-white overflow-hidden">
            {settings.faviconUrl ? (
              <img src={settings.faviconUrl} className="size-full object-cover" alt="User" />
            ) : (
              <span className="material-symbols-outlined text-[28px] font-variation-settings-filled">person</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider leading-none mb-1">Bem-vindo</span>
            <h2 className="text-slate-900 text-lg font-bold leading-tight">
              {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuário'}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Notification icon removed as requested */}
        </div>
      </header>

      <div className="px-4 md:px-8 pt-8 pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-slate-900 text-3xl md:text-4xl font-black leading-tight tracking-tight">Painel Geral</h1>
            <p className="text-slate-500 text-base mt-2 font-medium opacity-80">Resumo dos seus orçamentos e atividades recentes.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative group min-w-[180px]">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl font-variation-settings-filled pointer-events-none group-focus-within:text-primary transition-colors">calendar_today</span>
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full appearance-none bg-white border border-slate-200 rounded-xl py-3 pl-10 pr-10 text-sm font-black text-slate-700 focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all cursor-pointer hover:border-slate-300"
                >
                  <option value="all">Todo o Período</option>
                  <option value="today">Hoje</option>
                  <option value="week">Últimos 7 dias</option>
                  <option value="current_month">Mês Atual</option>
                  <option value="last_month">Mês Anterior</option>
                  <option value="month">Últimos 30 dias</option>
                  <option value="custom">Período Personalizado</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl pointer-events-none">expand_more</span>
              </div>

              {period === 'custom' && (
                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="relative group">
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl py-2.5 px-4 text-xs font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all hover:border-slate-300"
                      title="Data Inicial"
                    />
                  </div>
                  <span className="text-slate-300 font-bold">à</span>
                  <div className="relative group">
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl py-2.5 px-4 text-xs font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all hover:border-slate-300"
                      title="Data Final"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => navigate('new-budget')}
              className="bg-primary hover:bg-primary-dark text-white rounded-xl px-6 py-3.5 text-sm font-black shadow-2xl shadow-primary/30 flex items-center justify-center gap-2 transition-all active:scale-95 group shrink-0 uppercase tracking-widest"
            >
              <span className="material-symbols-outlined text-[20px] group-hover:rotate-90 transition-transform">add_circle</span>
              Novo Orçamento
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 p-4 md:px-8">
        <div className="group flex flex-col gap-4 rounded-[32px] border border-slate-100 bg-white p-6 md:p-8 shadow-sm hover:shadow-2xl hover:shadow-blue-900/10 transition-all cursor-pointer border-b-[6px] border-b-blue-500">
          <div className="flex items-center gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all transform group-hover:rotate-6 shadow-sm">
              <span className="material-symbols-outlined text-3xl font-variation-settings-filled">schedule</span>
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-1">Status</p>
              <p className="text-slate-500 text-xs font-black uppercase tracking-wider">Em Andamento</p>
            </div>
          </div>
          <div className="mt-2 text-left">
            <h2 className="text-slate-900 text-4xl font-black leading-none mb-2 tracking-tighter">{stats.pending.count}</h2>
            <p className="text-blue-600 text-lg font-black tracking-tight">{formatCurrency(stats.pending.total)}</p>
          </div>
        </div>

        <div className="group flex flex-col gap-4 rounded-[32px] border border-slate-100 bg-white p-6 md:p-8 shadow-sm hover:shadow-2xl hover:shadow-green-900/10 transition-all cursor-pointer border-b-[6px] border-b-green-500">
          <div className="flex items-center gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-all transform group-hover:rotate-6 shadow-sm">
              <span className="material-symbols-outlined text-3xl font-variation-settings-filled">check_circle</span>
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-1">Status</p>
              <p className="text-slate-500 text-xs font-black uppercase tracking-wider">Aprovados</p>
            </div>
          </div>
          <div className="mt-2 text-left">
            <h2 className="text-slate-900 text-4xl font-black leading-none mb-2 tracking-tighter">{stats.approved.count}</h2>
            <p className="text-green-600 text-lg font-black tracking-tight">{formatCurrency(stats.approved.total)}</p>
          </div>
        </div>

        <div className="group flex flex-col gap-4 rounded-[32px] border border-slate-100 bg-white p-6 md:p-8 shadow-sm hover:shadow-2xl hover:shadow-red-900/10 transition-all cursor-pointer border-b-[6px] border-b-red-500">
          <div className="flex items-center gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all transform group-hover:rotate-6 shadow-sm">
              <span className="material-symbols-outlined text-3xl font-variation-settings-filled">cancel</span>
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-1">Status</p>
              <p className="text-slate-500 text-xs font-black uppercase tracking-wider">Cancelados</p>
            </div>
          </div>
          <div className="mt-2 text-left">
            <h2 className="text-slate-900 text-4xl font-black leading-none mb-2 tracking-tighter">{stats.canceled.count}</h2>
            <p className="text-red-600 text-lg font-black tracking-tight">{formatCurrency(stats.canceled.total)}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-4 md:px-8 pb-4 pt-12">
        <h3 className="text-slate-900 text-2xl font-black tracking-tighter leading-tight flex items-center gap-2">
          <span className="size-2 rounded-full bg-primary animate-pulse"></span>
          Atividade Recente
        </h3>
        <button onClick={() => navigate('budgets-list')} className="text-primary text-xs font-black uppercase tracking-widest hover:text-primary-dark py-2 px-4 rounded-xl hover:bg-primary/5 transition-all">Ver todos</button>
      </div>

      <div className="flex flex-col px-4 md:px-8 gap-5 pb-16">
        {filteredBudgets.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[40px] border border-slate-100 shadow-sm text-slate-400 flex flex-col items-center justify-center">
            <div className="size-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-4xl opacity-30">history</span>
            </div>
            <p className="font-bold text-slate-800">Sem atividade no período selecionado.</p>
            <p className="text-sm mt-1">Experimente mudar o filtro ou crie um novo orçamento.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {filteredBudgets.slice(0, 6).map(budget => (
              <div
                key={budget.id}
                onClick={() => viewBudget(budget.id)}
                className="flex items-center gap-5 bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm cursor-pointer hover:shadow-xl hover:shadow-slate-200/50 hover:border-primary/20 transition-all active:scale-[0.99] group overflow-hidden relative"
              >
                <div className={`flex items-center justify-center rounded-2xl shrink-0 size-16 transition-all transform group-hover:scale-105 ${budget.status === BudgetStatus.APROVADO ? 'bg-green-50 text-green-600 group-hover:bg-green-600 group-hover:text-white' :
                  budget.status === BudgetStatus.CANCELADO ? 'bg-red-50 text-red-500 group-hover:bg-red-600 group-hover:text-white' :
                    'bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white'
                  }`}>
                  <span className="material-symbols-outlined text-3xl font-variation-settings-filled">
                    {budget.status === BudgetStatus.APROVADO ? 'check_circle' : budget.status === BudgetStatus.CANCELADO ? 'cancel' : 'description'}
                  </span>
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <p className="text-slate-900 text-xl font-black leading-none truncate pr-3 tracking-tight">{budget.clientName}</p>
                    <p className="text-slate-900 text-xl font-black tracking-tighter">{formatCurrency(budget.total)}</p>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                      <span className="bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-500">#{budget.number}</span>
                      {formatDate(budget.date)}
                    </p>
                    <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(budget.status)}`}>
                      {budget.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;

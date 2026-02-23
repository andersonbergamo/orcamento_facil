
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BudgetStatus } from '../types';
import Layout from '../components/Layout';
import { Header } from '../components/Header';
import { formatCurrency } from '../utils/formatters';

const BudgetList: React.FC = () => {
    const { budgets, navigate, viewBudget } = useApp();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredBudgets = budgets.filter(b =>
        b.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.number.toLowerCase().includes(searchTerm.toLowerCase())
    );



    const getStatusStyle = (status: BudgetStatus) => {
        switch (status) {
            case BudgetStatus.APROVADO: return 'bg-green-50 text-green-700 ring-green-600/20';
            case BudgetStatus.CANCELADO: return 'bg-red-50 text-red-700 ring-red-600/10';
            default: return 'bg-blue-50 text-blue-700 ring-blue-700/10';
        }
    };

    return (
        <Layout>
            <Header
                title="Lista de Orçamentos"
                onBack={() => navigate('dashboard')}
            />

            <div className="sticky top-0 md:top-0 z-10 flex flex-col md:flex-row md:items-center gap-4 bg-white/80 backdrop-blur-md px-4 md:px-8 py-4 border-b border-slate-100">
                <label className="flex flex-col h-12 flex-1 shadow-sm">
                    <div className="flex w-full flex-1 items-stretch rounded-xl bg-slate-50 border border-slate-200 focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary transition-all">
                        <div className="flex items-center justify-center pl-4 text-slate-400">
                            <span className="material-symbols-outlined text-[24px]">search</span>
                        </div>
                        <input
                            className="flex w-full min-w-0 flex-1 bg-transparent px-4 text-base font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none"
                            placeholder="Buscar cliente ou número..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </label>
                <button
                    onClick={() => navigate('new-budget')}
                    className="flex shrink-0 items-center justify-center rounded-xl h-12 px-6 bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/20 transition-all gap-2 group active:scale-95"
                >
                    <span className="material-symbols-outlined text-[20px] group-hover:rotate-90 transition-transform">add</span>
                    <span className="text-sm font-bold tracking-wide">Novo Orçamento</span>
                </button>
            </div>

            <div className="flex flex-col pb-12">
                <div className="px-4 md:px-8 py-6">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-2 pl-2">
                        Todos os Orçamentos ({filteredBudgets.length})
                    </h3>
                </div>

                <div className="flex flex-col border-t border-slate-100">
                    {filteredBudgets.length === 0 ? (
                        <div className="px-4 py-10 text-center text-slate-400 text-sm">Nenhum orçamento encontrado.</div>
                    ) : (
                        filteredBudgets.map((budget, index) => (
                            <div
                                key={budget.id}
                                onClick={() => viewBudget(budget.id)}
                                className={`group flex items-center gap-4 px-4 md:px-8 py-5 justify-between transition-all hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0 ${index % 2 !== 0 ? 'bg-slate-50/30' : 'bg-white'}`}
                            >
                                <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
                                    <div className={`flex items-center justify-center rounded-2xl shrink-0 size-12 md:size-14 transition-colors ${budget.status === BudgetStatus.APROVADO ? 'bg-green-100 text-green-600' :
                                        budget.status === BudgetStatus.CANCELADO ? 'bg-red-100 text-red-500' :
                                            'bg-primary/10 text-primary'
                                        }`}>
                                        <span className="material-symbols-outlined text-2xl md:text-3xl">
                                            {budget.status === BudgetStatus.APROVADO ? 'check_circle' : budget.status === BudgetStatus.CANCELADO ? 'cancel' : 'description'}
                                        </span>
                                    </div>
                                    <div className="flex flex-col flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-1">
                                            <p className="text-slate-900 text-base md:text-lg font-bold leading-none truncate group-hover:text-primary transition-colors">{budget.clientName}</p>
                                            <p className="text-slate-900 text-base md:text-lg font-black">{formatCurrency(budget.total)}</p>
                                        </div>
                                        <div className="flex justify-between items-center mt-1">
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">#{budget.number}</span>
                                                <p className="text-slate-500 text-xs font-medium">{new Date(budget.date).toLocaleDateString('pt-BR')}</p>
                                            </div>
                                            <span className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] md:text-xs font-bold ring-1 ring-inset ${getStatusStyle(budget.status)} uppercase tracking-wider`}>
                                                {budget.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="shrink-0 pl-4">
                                    <span className="material-symbols-outlined text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all">arrow_forward</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default BudgetList;

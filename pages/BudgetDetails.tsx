
import React from 'react';
import { useApp } from '../context/AppContext';
import { Budget, BudgetStatus, ServiceItem, BudgetType, BudgetGroup } from '../types';
import Layout from '../components/Layout';
import { Header } from '../components/Header';
import AutoResizeTextarea from '../components/AutoResizeTextarea';
import { formatCurrency, formatNumber, formatDate } from '../utils/formatters';

const BudgetDetails: React.FC = () => {
    const { budgets, selectedBudgetId, navigate, settings, viewClient, updateBudget, deleteBudget } = useApp();
    const [isEditing, setIsEditing] = React.useState(false);
    const [formData, setFormData] = React.useState<Budget | null>(null);
    const [showDeleteModal, setShowDeleteModal] = React.useState(false);

    const budget = budgets.find(b => b.id === selectedBudgetId);

    React.useEffect(() => {
        if (budget) {
            setFormData({ ...budget });
        }
    }, [budget]);

    if (!formData) {
        return (
            <Layout>
                <Header title="Orçamento" onBack={() => navigate('dashboard')} />
                <div className="flex flex-col items-center justify-center h-full p-6 text-center text-slate-500">
                    <span className="material-symbols-outlined text-4xl mb-2">error</span>
                    <p>Carregando orçamento...</p>
                    <button onClick={() => navigate('dashboard')} className="mt-4 text-primary font-bold">Voltar ao Início</button>
                </div>
            </Layout>
        );
    }



    const handleShare = () => {
        navigate('budget-preview');
    };

    const handleSave = () => {
        if (!formData) return;
        const total = formData.type === BudgetType.DETAILED
            ? formData.services.reduce((acc, curr) => acc + curr.price, 0)
            : (formData.groups || []).reduce((acc, curr) => acc + curr.total, 0);

        const updatedBudget = { ...formData, total };
        updateBudget(updatedBudget);
        setIsEditing(false);
        alert('Orçamento atualizado com sucesso!');
    };

    const handleDelete = async () => {
        if (formData.id) {
            await deleteBudget(formData.id);
            setShowDeleteModal(false);
        }
    };

    const handleAddService = () => {
        setFormData(prev => {
            if (!prev) return null;
            return {
                ...prev,
                services: [...prev.services, { id: Date.now().toString(), description: '', price: 0 }]
            };
        });
    };

    const handleServiceChange = (id: string, field: keyof ServiceItem, value: any) => {
        setFormData(prev => {
            if (!prev) return null;
            return {
                ...prev,
                services: prev.services.map(s => s.id === id ? { ...s, [field]: value } : s)
            };
        });
    };

    const handleRemoveService = (id: string) => {
        setFormData(prev => {
            if (!prev || prev.services.length === 1) return prev;
            return {
                ...prev,
                services: prev.services.filter(s => s.id !== id)
            };
        });
    };

    const handleAddGroup = () => {
        setFormData(prev => {
            if (!prev) return null;
            const groupId = Date.now().toString();
            return {
                ...prev,
                groups: [...(prev.groups || []), {
                    id: groupId,
                    name: '',
                    items: [{ id: Date.now().toString() + '-1', description: '', price: 0, groupId }],
                    total: 0
                }]
            };
        });
    };

    const handleRemoveGroup = (groupId: string) => {
        setFormData(prev => {
            if (!prev || (prev.groups || []).length === 1) return prev;
            return {
                ...prev,
                groups: (prev.groups || []).filter(g => g.id !== groupId)
            };
        });
    };

    const handleGroupChange = (groupId: string, field: keyof BudgetGroup, value: any) => {
        setFormData(prev => {
            if (!prev) return null;
            return {
                ...prev,
                groups: (prev.groups || []).map(g => g.id === groupId ? { ...g, [field]: value } : g)
            };
        });
    };

    const handleGroupItemAdd = (groupId: string) => {
        setFormData(prev => {
            if (!prev) return null;
            return {
                ...prev,
                groups: (prev.groups || []).map(g => {
                    if (g.id === groupId) {
                        return {
                            ...g,
                            items: [...g.items, { id: Date.now().toString(), description: '', price: 0, groupId }]
                        };
                    }
                    return g;
                })
            };
        });
    };

    const handleGroupItemChange = (groupId: string, itemId: string, value: string) => {
        setFormData(prev => {
            if (!prev) return null;
            return {
                ...prev,
                groups: (prev.groups || []).map(g => {
                    if (g.id === groupId) {
                        return {
                            ...g,
                            items: g.items.map(i => i.id === itemId ? { ...i, description: value } : i)
                        };
                    }
                    return g;
                })
            };
        });
    };

    const handleGroupItemRemove = (groupId: string, itemId: string) => {
        setFormData(prev => {
            if (!prev) return null;
            return {
                ...prev,
                groups: (prev.groups || []).map(g => {
                    if (g.id === groupId) {
                        if (g.items.length === 1) return g;
                        return {
                            ...g,
                            items: g.items.filter(i => i.id !== itemId)
                        };
                    }
                    return g;
                })
            };
        });
    };

    const handleStatusChange = (status: BudgetStatus) => {
        setFormData(prev => prev ? { ...prev, status } : null);
    };

    const subtotal = formData.type === BudgetType.DETAILED
        ? formData.services.reduce((acc, curr) => acc + curr.price, 0)
        : (formData.groups || []).reduce((acc, curr) => acc + curr.total, 0);

    return (
        <Layout showNav={!isEditing}>
            <Header
                title={isEditing ? "Editar Orçamento" : "Detalhes do Orçamento"}
                onBack={() => isEditing ? setIsEditing(false) : navigate('dashboard')}
                rightAction={
                    !isEditing && (
                        <div className="flex gap-2">
                            <button onClick={() => setIsEditing(true)} className="text-primary p-2">
                                <span className="material-symbols-outlined">edit</span>
                            </button>
                            <button onClick={handleShare} className="text-primary hover:text-primary-dark transition-colors p-2">
                                <span className="material-symbols-outlined">share</span>
                            </button>
                            <button onClick={() => setShowDeleteModal(true)} className="text-red-400 hover:text-red-600 transition-colors p-2">
                                <span className="material-symbols-outlined">delete</span>
                            </button>
                        </div>
                    )
                }
            />

            <main className="flex-1 overflow-y-auto bg-slate-50 pb-40 print:bg-white print:p-0 max-w-5xl mx-auto w-full">
                <div className="p-4 md:p-8 flex flex-col gap-6 print:p-0">

                    {/* Header Card */}
                    <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-100 flex flex-col gap-6 print:shadow-none print:border-none">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex flex-col">
                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Identificação do Orçamento</span>
                                <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">{formData.number}</h1>
                            </div>
                            <div className="flex items-center gap-3">
                                {isEditing ? (
                                    <div className="relative">
                                        <select
                                            className="bg-slate-50 rounded-xl px-4 py-2 text-sm font-bold uppercase ring-2 ring-slate-100 focus:ring-primary/20 focus:border-primary appearance-none pr-10"
                                            value={formData.status}
                                            onChange={(e) => handleStatusChange(e.target.value as BudgetStatus)}
                                        >
                                            {Object.values(BudgetStatus).map(status => (
                                                <option key={status} value={status}>{status}</option>
                                            ))}
                                        </select>
                                        <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</span>
                                    </div>
                                ) : (
                                    <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-sm
                                        ${formData.status === BudgetStatus.APROVADO ? 'bg-green-100 text-green-700' :
                                            formData.status === BudgetStatus.CANCELADO ? 'bg-red-100 text-red-700' :
                                                'bg-blue-100 text-blue-700'}`}>
                                        {formData.status}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="h-px bg-slate-100 w-full"></div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div className="flex flex-col gap-2">
                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Informações do Cliente</span>
                                <button
                                    onClick={() => viewClient(formData.clientId)}
                                    disabled={isEditing}
                                    className="text-xl font-bold text-slate-900 text-left hover:text-primary transition-colors flex items-center gap-2 group disabled:opacity-100"
                                >
                                    <span className="bg-slate-100 p-2 rounded-xl text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                                        <span className="material-symbols-outlined text-2xl font-variation-settings-filled">account_circle</span>
                                    </span>
                                    {formData.clientName}
                                    {!isEditing && <span className="material-symbols-outlined text-lg opacity-0 group-hover:opacity-100 transition-opacity">open_in_new</span>}
                                </button>
                            </div>

                            <div className="flex flex-col md:items-end gap-1">
                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Data de Emissão</span>
                                {isEditing ? (
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 material-symbols-outlined text-xl">calendar_today</span>
                                        <input
                                            className="bg-slate-50 rounded-xl pl-10 pr-4 py-2 text-sm font-bold border-2 border-transparent focus:border-primary/20 focus:bg-white transition-all outline-none"
                                            type="date"
                                            value={formData.date}
                                            onChange={(e) => setFormData(prev => prev ? { ...prev, date: e.target.value } : null)}
                                        />
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-slate-600 text-lg font-bold">
                                        <span className="material-symbols-outlined text-primary font-variation-settings-filled">calendar_today</span>
                                        {formatDate(formData.date)}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-center px-4">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                {formData.type === BudgetType.DETAILED ? 'Itens e Serviços Detalhados' : 'Blocos de Serviços (Mão de Obra)'}
                            </h3>
                        </div>

                        {formData.type === BudgetType.DETAILED ? (
                            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden divide-y divide-slate-50">
                                {formData.services.map((item, idx) => (
                                    <div key={item.id} className="p-6 transition-all hover:bg-slate-50/50">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                            <div className="flex gap-4 items-start flex-1 w-full">
                                                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-black text-slate-400">
                                                    {idx + 1}
                                                </span>
                                                {isEditing ? (
                                                    <AutoResizeTextarea
                                                        className="flex-1 bg-slate-50 rounded-xl px-4 py-2 text-base font-bold text-slate-900 border-2 border-transparent focus:border-primary/20 focus:bg-white transition-all w-full"
                                                        value={item.description}
                                                        onChange={(e) => handleServiceChange(item.id, 'description', e.target.value)}
                                                        placeholder="Descrição do serviço"
                                                    />
                                                ) : (
                                                    <span className="text-base font-bold text-slate-700 pt-1 leading-tight whitespace-pre-wrap">{item.description}</span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4 w-full md:w-auto md:ml-4">
                                                {isEditing ? (
                                                    <div className="flex items-center gap-3 w-full md:w-auto">
                                                        <div className="relative flex-1 md:flex-none">
                                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-black">R$</span>
                                                            <input
                                                                type="text"
                                                                className="w-full md:w-32 bg-slate-50 rounded-xl px-4 py-2 pl-9 text-base font-black border-2 border-transparent focus:border-primary/20 focus:bg-white transition-all text-right text-primary"
                                                                value={formatNumber(item.price)}
                                                                onChange={(e) => {
                                                                    const raw = e.target.value.replace(/\D/g, '');
                                                                    const val = parseInt(raw || '0', 10) / 100;
                                                                    handleServiceChange(item.id, 'price', val);
                                                                }}
                                                            />
                                                        </div>
                                                        <button onClick={() => handleRemoveService(item.id)} className="size-10 shrink-0 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all flex items-center justify-center shadow-sm">
                                                            <span className="material-symbols-outlined text-xl">delete_forever</span>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-lg font-black text-primary pt-1 w-full md:w-auto text-right">{formatCurrency(item.price)}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {isEditing && (
                                    <div className="p-4 bg-slate-50/30">
                                        <button
                                            onClick={handleAddService}
                                            className="w-full py-4 border-2 border-dashed border-primary/20 rounded-2xl text-primary font-black text-xs uppercase tracking-widest hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                                        >
                                            <span className="material-symbols-outlined">add_circle</span>
                                            Adicionar Novo Item
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col gap-6">
                                {(formData.groups || []).map((group, idx) => (
                                    <div key={group.id} className="bg-white rounded-[32px] border border-slate-100 p-6 md:p-8 flex flex-col gap-6 shadow-sm hover:border-indigo-100 transition-all">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                            <div className="flex-1 w-full">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Identificação do Bloco</label>
                                                {isEditing ? (
                                                    <input
                                                        className="w-full bg-slate-50 rounded-xl px-4 py-2 text-xl font-black text-slate-900 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white transition-all"
                                                        value={group.name}
                                                        onChange={(e) => handleGroupChange(group.id, 'name', e.target.value)}
                                                        placeholder="Nome do Bloco"
                                                    />
                                                ) : (
                                                    <h4 className="text-xl font-black text-slate-900">{group.name}</h4>
                                                )}
                                            </div>
                                            {isEditing && (
                                                <button
                                                    onClick={() => handleRemoveGroup(group.id)}
                                                    className="size-10 shrink-0 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all flex items-center justify-center"
                                                >
                                                    <span className="material-symbols-outlined">delete</span>
                                                </button>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Lista de Serviços do Bloco</label>
                                            {group.items.map((item, iIdx) => (
                                                <div key={item.id} className="flex gap-3">
                                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[10px] font-black text-slate-500">
                                                        {iIdx + 1}
                                                    </span>
                                                    {isEditing ? (
                                                        <>
                                                            <AutoResizeTextarea
                                                                className="flex-1 bg-slate-50/50 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white transition-all"
                                                                value={item.description}
                                                                onChange={(e) => handleGroupItemChange(group.id, item.id, e.target.value)}
                                                                placeholder="Descreva o serviço..."
                                                            />
                                                            <button
                                                                onClick={() => handleGroupItemRemove(group.id, item.id)}
                                                                className="size-10 shrink-0 text-slate-300 hover:text-red-500 transition-colors flex items-center justify-center"
                                                            >
                                                                <span className="material-symbols-outlined text-xl">remove_circle_outline</span>
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <span className="flex-1 text-sm font-medium text-slate-700 whitespace-pre-wrap pt-2">{item.description}</span>
                                                    )}
                                                </div>
                                            ))}
                                            {isEditing && (
                                                <button
                                                    onClick={() => handleGroupItemAdd(group.id)}
                                                    className="flex items-center gap-2 text-xs font-black text-indigo-500 bg-indigo-50 w-fit px-4 py-2 rounded-xl hover:bg-indigo-100 transition-all mt-1"
                                                >
                                                    <span className="material-symbols-outlined text-lg">add</span>
                                                    Adicionar Item ao Bloco
                                                </button>
                                            )}
                                        </div>

                                        <div className="h-px bg-slate-100 w-full"></div>

                                        <div className="flex flex-col items-end">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Valor do Bloco (R$)</label>
                                            {isEditing ? (
                                                <div className="relative w-full md:w-64">
                                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-black text-base">R$</span>
                                                    <input
                                                        className="w-full rounded-xl border-2 border-indigo-100 bg-white py-4 pl-12 pr-4 text-right text-2xl font-black text-indigo-600 focus:border-indigo-500 focus:ring-0 transition-all"
                                                        type="text"
                                                        value={formatNumber(group.total)}
                                                        onChange={(e) => {
                                                            const raw = e.target.value.replace(/\D/g, '');
                                                            const val = parseInt(raw || '0', 10) / 100;
                                                            handleGroupChange(group.id, 'total', val);
                                                        }}
                                                        placeholder="0,00"
                                                    />
                                                </div>
                                            ) : (
                                                <span className="text-2xl font-black text-indigo-600">{formatCurrency(group.total)}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {isEditing && (
                                    <button
                                        onClick={handleAddGroup}
                                        className="w-full py-8 border-2 border-dashed border-indigo-200 bg-indigo-50/30 rounded-[32px] text-indigo-500 font-black text-lg uppercase tracking-widest hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 group"
                                    >
                                        <span className="material-symbols-outlined text-3xl group-hover:rotate-180 transition-transform">add_circle</span>
                                        Incluir Novo Bloco de Serviços
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Budget Specific Observations */}
                        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col gap-4">
                            <div className="flex items-center gap-3">
                                <span className="bg-slate-100 text-slate-500 p-2 rounded-xl">
                                    <span className="material-symbols-outlined text-2xl">sticky_note_2</span>
                                </span>
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Observações do Orçamento</h3>
                            </div>
                            {isEditing ? (
                                <AutoResizeTextarea
                                    className="w-full bg-slate-50 rounded-xl px-4 py-3 text-base font-medium text-slate-700 border-2 border-transparent focus:border-primary/20 focus:bg-white transition-all min-h-[100px]"
                                    value={formData.notes || ''}
                                    onChange={(e) => setFormData(prev => prev ? { ...prev, notes: e.target.value } : null)}
                                    placeholder="Adicione observações específicas para este orçamento..."
                                />
                            ) : (
                                <p className={`text-base leading-relaxed whitespace-pre-line font-medium ${formData.notes ? 'text-slate-600' : 'text-slate-400 italic'}`}>
                                    {formData.notes || 'Nenhuma observação específica para este orçamento.'}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Totals and Notes */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start pb-12">
                        {settings.defaultNotes && !isEditing ? (
                            <div className="bg-slate-100/50 rounded-3xl p-6 border border-slate-200 border-dashed">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Observações Importantes</span>
                                <p className="text-sm font-medium text-slate-500 italic leading-relaxed whitespace-pre-line">{settings.defaultNotes}</p>
                            </div>
                        ) : <div className="hidden md:block"></div>}

                        <div className="bg-slate-900 rounded-3xl p-8 shadow-xl shadow-slate-900/20 text-white">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Valor Total do Orçamento</span>
                            </div>
                            <div className="flex justify-between items-end">
                                <span className="text-slate-500 font-bold text-sm">Investimento Estimado</span>
                                <span className="font-black text-3xl text-white">{formatCurrency(subtotal)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {!isEditing ? (
                <div className="fixed bottom-0 left-0 right-0 md:left-auto md:right-8 md:bottom-8 z-40 bg-white/80 md:bg-white md:rounded-3xl md:shadow-2xl md:shadow-primary/20 md:border border-slate-100 p-4 md:p-6 w-full md:w-96 print:hidden backdrop-blur-lg border-t pb-10 md:pb-6 transition-all">
                    <button
                        onClick={handleShare}
                        className="group w-full bg-primary hover:bg-primary-dark text-white font-black py-4 md:py-5 rounded-2xl shadow-xl shadow-primary/30 flex items-center justify-center gap-3 transition-all active:scale-[0.98] uppercase tracking-widest text-sm"
                    >
                        <span className="material-symbols-outlined font-variation-settings-filled group-hover:scale-110 transition-transform">share</span>
                        Compartilhar Orçamento
                    </button>
                    <p className="text-[10px] text-slate-400 font-bold text-center mt-3 uppercase tracking-widest">Gere o PDF para enviar ao cliente</p>
                </div>
            ) : (
                <div className="fixed bottom-0 left-0 right-0 md:left-auto md:right-0 md:w-[calc(100%-16rem)] bg-white/80 backdrop-blur-md border-t border-slate-100 p-4 z-50 shadow-2xl pb-10 md:pb-12 md:px-8 flex justify-center">
                    <div className="flex gap-4 w-full max-w-2xl">
                        <button
                            onClick={() => setIsEditing(false)}
                            className="flex-1 py-4 border-2 border-slate-200 text-slate-600 font-black rounded-2xl hover:bg-slate-50 hover:border-slate-300 transition-all uppercase tracking-widest text-xs"
                        >
                            Sair da Edição
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex-[2] bg-primary hover:bg-primary-dark text-white font-black py-4 rounded-2xl shadow-xl shadow-primary/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98] uppercase tracking-widest text-sm group"
                        >
                            <span className="material-symbols-outlined text-2xl font-variation-settings-filled group-hover:scale-110 transition-transform">check_circle</span>
                            Salvar Alterações
                        </button>
                    </div>
                </div>
            )}

            {/* Modal de Exclusão */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowDeleteModal(false)}></div>
                    <div className="relative w-full max-w-xs bg-white rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="flex flex-col items-center text-center gap-4">
                            <div className="size-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                                <span className="material-symbols-outlined text-3xl">delete_forever</span>
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold text-slate-900">Excluir Orçamento?</h3>
                                <p className="text-sm font-medium text-slate-500">
                                    Esta ação não pode ser desfeita. O orçamento <span className="font-bold text-slate-700">{formData.number}</span> será removido permanentemente.
                                </p>
                            </div>
                            <div className="flex flex-col w-full gap-2 mt-2">
                                <button
                                    onClick={handleDelete}
                                    className="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-2xl transition-all active:scale-[0.98]"
                                >
                                    Confirmar Exclusão
                                </button>
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    className="w-full py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold rounded-2xl transition-all"
                                >
                                    Voltar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Print Styles Injection */}
            <style>{`
        @media print {
          @page { margin: 0; }
          body { -webkit-print-color-adjust: exact; }
          .no-print { display: none !important; }
        }
      `}</style>
        </Layout>
    );
};

export default BudgetDetails;

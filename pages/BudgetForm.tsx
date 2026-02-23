
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Budget, BudgetStatus, ServiceItem, BudgetType, BudgetGroup } from '../types';
import Layout from '../components/Layout';
import { Header } from '../components/Header';
import AutoResizeTextarea from '../components/AutoResizeTextarea';
import { formatCurrency, formatNumber } from '../utils/formatters';

const BudgetForm: React.FC = () => {
  const { clients, addBudget, navigate } = useApp();
  const [selectedClientId, setSelectedClientId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [services, setServices] = useState<ServiceItem[]>([
    { id: '1', description: '', price: 0 }
  ]);
  const [budgetType, setBudgetType] = useState<BudgetType | null>(null);
  const [groups, setGroups] = useState<BudgetGroup[]>([
    { id: 'g1', name: 'Grupo de Mão de Obra', items: [{ id: 's1', description: '', price: 0, groupId: 'g1' }], total: 0 }
  ]);
  const [notes, setNotes] = useState('');

  const subtotal = useMemo(() => {
    if (budgetType === BudgetType.DETAILED) {
      return services.reduce((acc, curr) => acc + curr.price, 0);
    } else {
      return groups.reduce((acc, curr) => acc + curr.total, 0);
    }
  }, [services, groups, budgetType]);

  const handleAddService = () => {
    setServices(prev => [...prev, { id: Date.now().toString(), description: '', price: 0 }]);
  };

  const handleServiceChange = (id: string, field: keyof ServiceItem, value: any) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleRemoveService = (id: string) => {
    if (services.length === 1) return;
    setServices(prev => prev.filter(s => s.id !== id));
  };

  const handleAddGroup = () => {
    const groupId = Date.now().toString();
    setGroups(prev => [...prev, {
      id: groupId,
      name: '',
      items: [{ id: Date.now().toString() + '-1', description: '', price: 0, groupId }],
      total: 0
    }]);
  };

  const handleRemoveGroup = (groupId: string) => {
    if (groups.length === 1) return;
    setGroups(prev => prev.filter(g => g.id !== groupId));
  };

  const handleGroupChange = (groupId: string, field: keyof BudgetGroup, value: any) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, [field]: value } : g));
  };

  const handleGroupItemAdd = (groupId: string) => {
    setGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        return {
          ...g,
          items: [...g.items, { id: Date.now().toString(), description: '', price: 0, groupId }]
        };
      }
      return g;
    }));
  };

  const handleGroupItemChange = (groupId: string, itemId: string, value: string) => {
    setGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        return {
          ...g,
          items: g.items.map(i => i.id === itemId ? { ...i, description: value } : i)
        };
      }
      return g;
    }));
  };

  const handleGroupItemRemove = (groupId: string, itemId: string) => {
    setGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        if (g.items.length === 1) return g;
        return {
          ...g,
          items: g.items.filter(i => i.id !== itemId)
        };
      }
      return g;
    }));
  };

  const handleSave = async (shouldNavigateToPreview: boolean = true) => {
    if (!selectedClientId) return alert('Selecione um cliente');
    const client = clients.find(c => c.id === selectedClientId);

    const newBudget: Partial<Budget> = {
      // id será gerado pelo Supabase
      number: `ORC-2023-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      clientId: selectedClientId,
      clientName: client?.name || 'Cliente Desconhecido',
      date,
      services: budgetType === BudgetType.DETAILED ? services : groups.flatMap(g => g.items),
      groups: budgetType === BudgetType.GROUPED ? groups : [],
      total: subtotal,
      status: BudgetStatus.EM_ANDAMENTO,
      type: budgetType as BudgetType,
      notes
    };

    try {
      await addBudget(newBudget as Budget);
      if (shouldNavigateToPreview) {
        navigate('budget-preview');
      } else {
        navigate('dashboard');
      }
    } catch (error) {
      console.error(error);
    }
  };



  return (
    <Layout showNav={false}>
      <Header
        title="Novo Orçamento"
        onBack={() => navigate('dashboard')}
        rightAction={
          <button onClick={() => navigate('dashboard')} className="text-sm font-semibold text-slate-500 hover:text-red-500">
            Cancelar
          </button>
        }
      />

      {!budgetType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-white rounded-[40px] p-8 md:p-12 shadow-2xl animate-in zoom-in duration-300">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-3">Tipo de Orçamento</h2>
              <p className="text-slate-500 font-medium">Selecione o modelo que melhor se adapta a este serviço</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                onClick={() => setBudgetType(BudgetType.DETAILED)}
                className="group flex flex-col items-center gap-6 p-8 rounded-[32px] border-2 border-slate-100 hover:border-primary hover:bg-primary/5 transition-all text-center"
              >
                <div className="size-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-4xl">list_alt</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Lista Detalhada</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">Modelo padrão com descrição, quantidade e valores individuais por item.</p>
                </div>
              </button>

              <button
                onClick={() => setBudgetType(BudgetType.GROUPED)}
                className="group flex flex-col items-center gap-6 p-8 rounded-[32px] border-2 border-slate-100 hover:border-primary hover:bg-primary/5 transition-all text-center"
              >
                <div className="size-20 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-4xl">inventory_2</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Agrupado por Blocos</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">Modelo de Mão de Obra. Liste vários itens em grupos com um único valor total.</p>
                </div>
              </button>
            </div>

            <div className="mt-10 flex justify-center">
              <button onClick={() => navigate('dashboard')} className="text-slate-400 font-bold hover:text-slate-600 transition-colors uppercase tracking-widest text-xs">Voltar ao Início</button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col px-4 md:px-8 pt-8 md:pt-12 gap-8 pb-40 max-w-5xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 flex-1">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Nº Orçamento</label>
            <div className="relative flex items-center justify-between overflow-hidden rounded-2xl border-2 border-primary/20 bg-primary/5 py-4 pl-6 pr-4 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-3xl font-variation-settings-filled">description</span>
                <div>
                  <span className="block text-[10px] font-black text-primary/60 uppercase tracking-tighter leading-none mb-0.5">Identificador</span>
                  <span className="font-display text-2xl font-black text-primary leading-none tracking-tight">AUTOMÁTICO</span>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white py-2 px-4 shadow-md border border-primary/10">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                </span>
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-700">Sistema Ativo</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 w-full md:w-64">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Data de Emissão</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 material-symbols-outlined text-2xl font-variation-settings-filled">calendar_today</span>
              <input
                className="w-full rounded-2xl border-2 border-slate-100 bg-white py-4 pl-12 pr-4 text-base text-slate-900 font-bold focus:border-primary focus:ring-0 transition-all"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        <section className="flex flex-col gap-6 bg-slate-50/50 p-6 md:p-8 rounded-3xl border border-slate-100">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-white p-2 rounded-xl shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-2xl font-variation-settings-filled">person</span>
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Seleção de Cliente</h2>
              <p className="text-sm text-slate-500 font-medium tracking-tight">Escolha para quem este orçamento se destina</p>
            </div>
          </div>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 material-symbols-outlined text-2xl font-variation-settings-filled">group</span>
            <select
              className="w-full rounded-2xl border-2 border-slate-100 bg-white py-4 pl-14 pr-4 text-lg font-bold text-slate-900 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all appearance-none cursor-pointer"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
            >
              <option value="">Buscar ou Selecionar um Cliente</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 material-symbols-outlined pointer-events-none text-2xl">expand_more</span>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="bg-primary text-white p-2 rounded-xl shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-2xl font-variation-settings-filled">receipt_long</span>
              </span>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Itens e Serviços</h2>
                <p className="text-sm text-slate-500 font-medium tracking-tight">
                  {budgetType === BudgetType.DETAILED ? 'Liste os serviços com valores individuais' : 'Agrupe os serviços por blocos de mão de obra'}
                </p>
              </div>
            </div>
            <span className="bg-slate-100 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500">
              {budgetType === BudgetType.DETAILED ? `${services.length} ${services.length === 1 ? 'Item' : 'Itens'}` : `${groups.length} ${groups.length === 1 ? 'Bloco' : 'Blocos'}`}
            </span>
          </div>

          {budgetType === BudgetType.DETAILED ? (
            <div className="flex flex-col gap-4">
              {services.map((service, index) => (
                <div key={service.id} className="group relative flex flex-col md:flex-row gap-4 rounded-3xl bg-white p-6 shadow-sm border border-slate-100 transition-all hover:shadow-xl hover:shadow-slate-200/50 hover:border-primary/20">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 font-bold text-xl group-hover:bg-primary group-hover:text-white transition-colors">
                    {index + 1}
                  </div>

                  <div className="flex-1 flex flex-col md:flex-row gap-4 items-start md:items-center">
                    <div className="flex-1 w-full">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Descrição</label>
                      <AutoResizeTextarea
                        className="w-full border-2 border-transparent bg-slate-50 rounded-xl px-4 py-3 text-lg font-bold text-slate-900 focus:border-primary/20 focus:bg-white focus:outline-none transition-all placeholder:text-slate-300 placeholder:font-normal"
                        placeholder="O que será feito?"
                        value={service.description}
                        onChange={(e) => handleServiceChange(service.id, 'description', e.target.value)}
                      />
                    </div>

                    <div className="w-full md:w-56 shrink-0">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Preço (R$)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-black text-base">R$</span>
                        <input
                          className="w-full rounded-xl border-2 border-transparent bg-slate-50 py-3 pl-12 pr-4 text-right text-xl font-black text-primary focus:border-primary/20 focus:bg-white focus:outline-none transition-all"
                          type="text"
                          value={formatNumber(service.price)}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/\D/g, '');
                            const val = parseInt(raw || '0', 10) / 100;
                            handleServiceChange(service.id, 'price', val);
                          }}
                          placeholder="0,00"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex md:items-center justify-end md:pl-2">
                    <button
                      onClick={() => handleRemoveService(service.id)}
                      className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white hover:rotate-12 transition-all shadow-sm"
                      title="Remover Item"
                    >
                      <span className="material-symbols-outlined text-2xl font-variation-settings-filled">delete_forever</span>
                    </button>
                  </div>
                </div>
              ))}
              <button
                onClick={handleAddService}
                className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-primary/20 bg-primary/5 py-6 text-base font-black text-primary transition-all hover:bg-primary/10 active:scale-[0.99] group shadow-inner"
              >
                <span className="material-symbols-outlined text-3xl group-hover:rotate-180 transition-transform">add_circle</span>
                Adicionar Novo Item ao Orçamento
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {groups.map((group, gIdx) => (
                <div key={group.id} className="bg-white rounded-[32px] border-2 border-slate-100 p-6 md:p-8 flex flex-col gap-6 shadow-sm hover:border-indigo-200 transition-all">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex-1 w-full">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Identificação do Bloco (Ex: Elétrica, Mão de Obra)</label>
                      <input
                        className="w-full bg-slate-50 rounded-xl px-4 py-2 text-xl font-black text-slate-900 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white transition-all"
                        value={group.name}
                        onChange={(e) => handleGroupChange(group.id, 'name', e.target.value)}
                        placeholder="Nome do Grupo"
                      />
                    </div>
                    <button
                      onClick={() => handleRemoveGroup(group.id)}
                      className="size-10 shrink-0 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Lista de Serviços do Bloco</label>
                    {group.items.map((item, iIdx) => (
                      <div key={item.id} className="flex gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[10px] font-black text-slate-500">
                          {iIdx + 1}
                        </span>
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
                      </div>
                    ))}
                    <button
                      onClick={() => handleGroupItemAdd(group.id)}
                      className="flex items-center gap-2 text-xs font-black text-indigo-500 bg-indigo-50 w-fit px-4 py-2 rounded-xl hove:bg-indigo-100 transition-all mt-1"
                    >
                      <span className="material-symbols-outlined text-lg">add</span>
                      Adicionar Item ao Bloco
                    </button>
                  </div>

                  <div className="h-px bg-slate-100 w-full"></div>

                  <div className="flex flex-col items-end">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Valor Unitário do Bloco (R$)</label>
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
                  </div>
                </div>
              ))}

              <button
                onClick={handleAddGroup}
                className="flex w-full items-center justify-center gap-3 rounded-[32px] border-2 border-dashed border-indigo-200 bg-indigo-50/30 py-8 text-lg font-black text-indigo-500 transition-all hover:bg-indigo-50 active:scale-[0.99] group"
              >
                <span className="material-symbols-outlined text-4xl group-hover:rotate-180 transition-transform">add_circle</span>
                Incluir Novo Bloco de Serviços
              </button>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-6 bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-white p-2 rounded-xl shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-2xl font-variation-settings-filled">sticky_note_2</span>
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Observações do Orçamento</h2>
              <p className="text-sm text-slate-500 font-medium tracking-tight">Adicione detalhes específicos, prazos ou condições para este projeto.</p>
            </div>
          </div>

          <AutoResizeTextarea
            className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl px-5 py-4 text-base font-medium text-slate-700 focus:border-primary/20 focus:bg-white focus:outline-none transition-all placeholder:text-slate-300 min-h-[120px]"
            placeholder="Ex: Prazo de entrega de 10 dias úteis, condições de pagamento facilitadas, validade da proposta..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </section>

        <section className="bg-slate-900 rounded-3xl p-8 md:p-10 shadow-2xl shadow-slate-900/30 text-white flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex flex-col gap-1">
            <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">Valor do Investimento</span>
            <div className="flex items-baseline gap-2">
              <span className="text-indigo-400 text-2xl font-black">Subtotal:</span>
              <span className="text-3xl font-bold text-white/50">{formatCurrency(subtotal)}</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-10">
            <h3 className="text-indigo-400 text-sm font-black uppercase tracking-[0.2em]">Total Final</h3>
            <span className="text-5xl font-black text-white tracking-tight">{formatCurrency(subtotal)}</span>
          </div>
        </section>

        <div className="h-20"></div>
      </main>

      {budgetType && (
        <div className="fixed bottom-0 left-0 right-0 md:left-auto md:right-0 md:w-[calc(100%-16rem)] z-50 bg-white/80 backdrop-blur-lg border-t border-slate-100 p-4 pb-12 md:pb-6 flex justify-center">
          <div className="flex w-full max-w-2xl px-4 gap-4">
            <button
              onClick={() => handleSave(false)}
              className="group flex-1 rounded-3xl border-2 border-slate-200 bg-white py-5 text-sm font-black text-slate-600 shadow-sm transition-all hover:bg-slate-50 active:scale-[0.98] uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-xl group-hover:rotate-12 transition-transform">save</span>
              Apenas Salvar
            </button>
            <button
              onClick={() => handleSave(true)}
              className="group flex-[2] flex items-center justify-center gap-4 rounded-3xl bg-primary py-5 text-lg font-black text-white shadow-2xl shadow-primary/40 transition-all hover:bg-primary-dark active:scale-[0.98]"
            >
              <span>Gerar e Ver PDF</span>
              <span className="material-symbols-outlined text-3xl font-variation-settings-filled group-hover:translate-x-2 transition-transform">arrow_forward</span>
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default BudgetForm;

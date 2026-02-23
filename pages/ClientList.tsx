
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Layout from '../components/Layout';
import { Header } from '../components/Header';

const ClientList: React.FC = () => {
  const { clients, navigate, viewClient } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  return (
    <Layout>
      <Header
        title="Lista de Clientes"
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
              placeholder="Buscar nome, e-mail ou telefone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </label>
        <button
          onClick={() => navigate('new-client')}
          className="flex shrink-0 items-center justify-center rounded-xl h-12 px-6 bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/20 transition-all gap-2 group active:scale-95"
        >
          <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">person_add</span>
          <span className="text-sm font-bold tracking-wide">Novo Cliente</span>
        </button>
      </div>

      <div className="flex flex-col pb-12">
        <div className="px-4 md:px-8 py-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-2 pl-2">
            Todos os Clientes ({filteredClients.length})
          </h3>
        </div>

        <div className="flex flex-col border-t border-slate-100">
          {filteredClients.map((client, index) => (
            <div
              key={client.id}
              onClick={() => viewClient(client.id)}
              className={`group flex items-center gap-4 px-4 md:px-8 py-5 justify-between transition-all hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0 ${index % 2 !== 0 ? 'bg-slate-50/30' : 'bg-white'}`}
            >
              <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                  <span className="material-symbols-outlined text-3xl font-variation-settings-filled">account_circle</span>
                </div>
                <div className="flex flex-col justify-center flex-1 min-w-0">
                  <p className="text-slate-900 text-lg font-bold leading-tight truncate group-hover:text-primary transition-colors">{client.name}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="material-symbols-outlined text-[16px] text-slate-400">call</span>
                      <p className="text-slate-500 text-sm font-medium leading-normal truncate">{client.phone}</p>
                    </div>
                    {client.email && (
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="material-symbols-outlined text-[16px] text-slate-400">mail</span>
                        <p className="text-slate-500 text-sm font-medium leading-normal truncate">{client.email}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="shrink-0 pl-4">
                <span className="material-symbols-outlined text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all">arrow_forward</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default ClientList;

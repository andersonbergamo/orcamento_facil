
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Client } from '../types';
import Layout from '../components/Layout';
import { Header } from '../components/Header';

const ClientForm: React.FC = () => {
  const { addClient, navigate } = useApp();
  const [formData, setFormData] = useState<Partial<Client>>({
    id: '#' + Math.floor(100000 + Math.random() * 900000).toString(),
    name: '',
    phone: '',
    email: '',
    address: {
      cep: '',
      logradouro: '',
      number: '',
      complement: '',
      bairro: '',
      city: '',
      state: ''
    },
    status: 'active'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    if (id.includes('.')) {
      const [parent, child] = id.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...(prev as any)[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [id]: value }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return alert('Nome e Telefone são obrigatórios');

    try {
      await addClient(formData as Client);
      // O alert agora está dentro do addClient em caso de erro, 
      // mas podemos adicionar um feedback positivo aqui se não houver erro.
      navigate('clients');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Layout showNav={false}>
      <Header
        title="Novo Cliente"
        onBack={() => navigate('clients')}
        variant="transparent"
      />

      <main className="pb-32">
        <form className="flex flex-col gap-8 p-6 md:p-12 max-w-4xl mx-auto" onSubmit={handleSave}>
          <section className="bg-slate-50/50 p-6 md:p-8 rounded-3xl border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <span className="bg-primary text-white p-2.5 rounded-xl shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-2xl font-variation-settings-filled">person</span>
              </span>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Dados Pessoais</h2>
                <p className="text-sm text-slate-500 font-medium">Informações básicas de identificação</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Nome Completo <span className="text-primary">*</span></label>
                <input id="name" required className="w-full border border-slate-200 rounded-xl py-4 px-5 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-lg font-medium" placeholder="Ex: João da Silva" value={formData.name} onChange={handleInputChange} />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide" htmlFor="phone">Telefone <span className="text-primary">*</span></label>
                <input id="phone" required className="w-full border border-slate-200 rounded-xl py-4 px-5 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-lg font-medium" placeholder="(00) 00000-0000" value={formData.phone} onChange={handleInputChange} />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide" htmlFor="email">E-mail</label>
                <input id="email" className="w-full border border-slate-200 rounded-xl py-4 px-5 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-lg font-medium" placeholder="cliente@email.com" type="email" value={formData.email} onChange={handleInputChange} />
              </div>
            </div>
          </section>

          <section className="bg-slate-50/50 p-6 md:p-8 rounded-3xl border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <span className="bg-primary text-white p-2.5 rounded-xl shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-2xl font-variation-settings-filled">location_on</span>
              </span>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Endereço</h2>
                <p className="text-sm text-slate-500 font-medium">Onde o cliente está localizado</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide" htmlFor="address.cep">CEP</label>
                <div className="relative">
                  <input id="address.cep" className="w-full border border-slate-200 rounded-xl py-4 px-5 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-lg font-medium" placeholder="00000-000" value={formData.address?.cep} onChange={handleInputChange} />
                  <span className="material-symbols-outlined absolute right-4 top-4 text-slate-400 cursor-pointer hover:text-primary transition-colors">search</span>
                </div>
              </div>

              <div className="md:col-span-4">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide" htmlFor="address.logradouro">Logradouro</label>
                <input id="address.logradouro" className="w-full border border-slate-200 rounded-xl py-4 px-5 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-lg font-medium" placeholder="Rua, Avenida..." value={formData.address?.logradouro} onChange={handleInputChange} />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide" htmlFor="address.number">Número</label>
                <input id="address.number" className="w-full border border-slate-200 rounded-xl py-4 px-5 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-lg font-medium" placeholder="123" value={formData.address?.number} onChange={handleInputChange} />
              </div>

              <div className="md:col-span-4">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide" htmlFor="address.complement">Complemento</label>
                <input id="address.complement" className="w-full border border-slate-200 rounded-xl py-4 px-5 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-lg font-medium" placeholder="Apto 101, Bloco B" value={formData.address?.complement} onChange={handleInputChange} />
              </div>

              <div className="md:col-span-4">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide" htmlFor="address.city">Cidade</label>
                <input id="address.city" className="w-full border border-slate-200 rounded-xl py-4 px-5 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-lg font-medium" value={formData.address?.city} onChange={handleInputChange} />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide" htmlFor="address.state">Estado</label>
                <div className="relative">
                  <select id="address.state" className="w-full border border-slate-200 rounded-xl py-4 px-5 focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all text-lg font-medium appearance-none" value={formData.address?.state} onChange={handleInputChange}>
                    <option value="">UF</option>
                    <option value="SP">SP</option>
                    <option value="RJ">RJ</option>
                    <option value="MG">MG</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-4 top-4 text-slate-400 pointer-events-none">expand_more</span>
                </div>
              </div>
            </div>
          </section>

          {/* Spacer to avoid content being covered by fixed footer */}
          <div className="h-20"></div>
        </form>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 md:left-auto md:right-0 md:w-[calc(100%-16rem)] z-50 bg-white/80 backdrop-blur-lg border-t border-slate-100 p-4 pb-10 md:pb-4 flex justify-center">
        <div className="flex gap-4 w-full max-w-2xl px-4">
          <button onClick={() => navigate('clients')} className="flex-1 py-4 px-6 border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-50 transition-all active:scale-95">Sair sem salvar</button>
          <button onClick={handleSave} className="flex-[2] py-4 px-6 bg-primary hover:bg-primary-dark text-white font-black rounded-2xl shadow-xl shadow-primary/20 flex justify-center items-center gap-3 transition-all active:scale-95 group">
            <span className="material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform font-variation-settings-filled">check_circle</span>
            Finalizar Cadastro
          </button>
        </div>
      </footer>
    </Layout>
  );
};

export default ClientForm;

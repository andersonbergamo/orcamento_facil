
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Client } from '../types';
import Layout from '../components/Layout';
import { Header } from '../components/Header';

const ClientDetails: React.FC = () => {
    const { clients, selectedClientId, updateClient, deleteClient, navigate } = useApp();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<Client | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const client = clients.find(c => c.id === selectedClientId);

    useEffect(() => {
        if (client) {
            setFormData(client);
        }
    }, [client]);

    if (!formData) {
        return (
            <Layout>
                <Header title="Detalhes do Cliente" onBack={() => navigate('clients')} />
                <div className="flex flex-col items-center justify-center h-full p-6 text-center text-slate-500">
                    <span className="material-symbols-outlined text-4xl mb-2">error</span>
                    <p>Cliente não encontrado.</p>
                    <button onClick={() => navigate('clients')} className="mt-4 text-primary font-bold">Voltar à Lista</button>
                </div>
            </Layout>
        );
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id.includes('.')) {
            const [parent, child] = id.split('.');
            setFormData(prev => {
                if (!prev) return null;
                return {
                    ...prev,
                    [parent]: { ...(prev as any)[parent], [child]: value }
                };
            });
        } else {
            setFormData(prev => {
                if (!prev) return null;
                return { ...prev, [id]: value };
            });
        }
    };

    const handleSave = () => {
        if (!formData.name || !formData.phone) return alert('Nome e Telefone são obrigatórios');
        updateClient(formData);
        setIsEditing(false);
        alert('Dados do cliente atualizados com sucesso!');
    };

    const handleDelete = async () => {
        if (formData.id) {
            await deleteClient(formData.id);
            setShowDeleteModal(false);
        }
    };

    return (
        <Layout showNav={!isEditing}>
            <Header
                title={isEditing ? "Editar Cliente" : "Dados do Cliente"}
                onBack={() => isEditing ? setIsEditing(false) : navigate('clients')}
                rightAction={
                    !isEditing && (
                        <div className="flex gap-2">
                            <button onClick={() => setIsEditing(true)} className="text-primary p-2">
                                <span className="material-symbols-outlined">edit</span>
                            </button>
                            <button onClick={() => setShowDeleteModal(true)} className="text-red-400 hover:text-red-600 transition-colors p-2">
                                <span className="material-symbols-outlined">delete</span>
                            </button>
                        </div>
                    )
                }
            />

            <main className={`flex-1 overflow-y-auto bg-slate-50 ${isEditing ? 'pb-32' : 'pb-24'} max-w-5xl mx-auto w-full`}>
                <div className="flex flex-col gap-8 p-6 md:p-10">
                    {/* Foto e Header rápido */}
                    <div className="flex flex-col md:flex-row items-center md:items-end gap-6 mb-4 bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
                        <div className="relative flex h-32 w-32 md:h-40 md:w-40 items-center justify-center rounded-[32px] bg-primary text-white shadow-2xl shadow-primary/20 transform md:-rotate-3 transition-transform hover:rotate-0">
                            <span className="material-symbols-outlined text-[64px] md:text-[80px] font-variation-settings-filled">account_circle</span>
                        </div>
                        <div className="text-center md:text-left flex-1">
                            <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full mb-2">Ficha do Cliente</span>
                            <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none mb-2">{formData.name}</h2>
                            <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-slate-400 font-bold text-sm">
                                <span className="flex items-center gap-1">
                                    <span className="material-symbols-outlined text-base">fingerprint</span>
                                    {formData.id}
                                </span>
                                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] uppercase tracking-tighter ${formData.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                    <span className="material-symbols-outlined text-[12px]">fiber_manual_record</span>
                                    {formData.status === 'active' ? 'Ativo' : 'Inativo'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <section className="bg-white rounded-[32px] p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col gap-6">
                            <div className="flex items-center gap-3">
                                <span className="bg-primary/10 text-primary p-2 rounded-xl">
                                    <span className="material-symbols-outlined text-2xl font-variation-settings-filled">person</span>
                                </span>
                                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Informações de Contato</h3>
                            </div>

                            <div className="space-y-6">
                                <div className="group">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1" htmlFor="name">Nome Completo</label>
                                    <div className="relative">
                                        <input
                                            id="name"
                                            disabled={!isEditing}
                                            className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                                            value={formData.name}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>

                                <div className="group text-left">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1" htmlFor="phone">Telefone / WhatsApp</label>
                                    <div className="relative">
                                        <input
                                            id="phone"
                                            disabled={!isEditing}
                                            className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                        />
                                        {!isEditing && (
                                            <a href={`https://wa.me/55${formData.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="absolute right-4 top-1/2 -translate-y-1/2 text-[#25D366] hover:scale-110 transition-transform">
                                                <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                            </a>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1" htmlFor="email">E-mail</label>
                                    <input
                                        id="email"
                                        disabled={!isEditing}
                                        className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                                        type="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1" htmlFor="status">Status da Conta</label>
                                    <div className="relative">
                                        <select
                                            id="status"
                                            disabled={!isEditing}
                                            className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold appearance-none ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                                            value={formData.status}
                                            onChange={handleInputChange}
                                        >
                                            <option value="active">Ativo no Sistema</option>
                                            <option value="inactive">Inativo / Bloqueado</option>
                                        </select>
                                        <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="bg-white rounded-[32px] p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col gap-6">
                            <div className="flex items-center gap-3">
                                <span className="bg-primary/10 text-primary p-2 rounded-xl">
                                    <span className="material-symbols-outlined text-2xl font-variation-settings-filled">location_on</span>
                                </span>
                                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Localização</h3>
                            </div>

                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1" htmlFor="address.cep">CEP</label>
                                        <input
                                            id="address.cep"
                                            disabled={!isEditing}
                                            className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700 font-bold'}`}
                                            value={formData.address.cep}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1" htmlFor="address.state">Estado (UF)</label>
                                        <input
                                            id="address.state"
                                            disabled={!isEditing}
                                            className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                                            value={formData.address.state}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1" htmlFor="address.logradouro">Logradouro / Rua</label>
                                    <input
                                        id="address.logradouro"
                                        disabled={!isEditing}
                                        className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                                        value={formData.address.logradouro}
                                        onChange={handleInputChange}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1" htmlFor="address.number">Número</label>
                                        <input
                                            id="address.number"
                                            disabled={!isEditing}
                                            className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                                            value={formData.address.number}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1" htmlFor="address.city">Cidade</label>
                                        <input
                                            id="address.city"
                                            disabled={!isEditing}
                                            className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                                            value={formData.address.city}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </main>

            {isEditing && (
                <footer className="fixed bottom-0 left-0 right-0 md:left-auto md:right-0 md:w-[calc(100%-16rem)] z-50 bg-white/80 backdrop-blur-lg border-t border-slate-100 p-4 pb-12 md:pb-6 flex justify-center">
                    <div className="flex gap-4 w-full max-w-2xl px-4">
                        <button
                            onClick={() => setIsEditing(false)}
                            className="flex-1 py-4 border-2 border-slate-200 text-slate-600 font-black rounded-2xl hover:bg-slate-50 transition-all uppercase tracking-widest text-xs shadow-sm hover:shadow-slate-900/5 active:scale-95"
                        >
                            Sair sem salvar
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex-[2] py-4 bg-primary hover:bg-primary-dark text-white font-black rounded-2xl shadow-xl shadow-primary/30 flex justify-center items-center gap-3 transition-all active:scale-[0.98] uppercase tracking-widest text-sm"
                        >
                            <span className="material-symbols-outlined text-2xl font-variation-settings-filled">check_circle</span>
                            Confirmar Alterações
                        </button>
                    </div>
                </footer>
            )}

            {/* Modal de Exclusão */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowDeleteModal(false)}></div>
                    <div className="relative w-full max-w-xs bg-white rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="flex flex-col items-center text-center gap-4">
                            <div className="size-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                                <span className="material-symbols-outlined text-3xl">person_remove</span>
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold text-slate-900">Excluir Cliente?</h3>
                                <p className="text-sm font-medium text-slate-500">
                                    Esta ação não pode ser desfeita. O cliente <span className="font-bold text-slate-700">{formData.name}</span> será removido permanentemente.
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
        </Layout>
    );
};

export default ClientDetails;

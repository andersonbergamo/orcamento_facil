
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const Login: React.FC = () => {
  const { login, navigate } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await login(email, password);
    if (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen w-full bg-white font-display overflow-hidden">
      {/* Brand Section - Visible on Desktop */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-slate-900/90 z-10"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1590400368582-0df16d1d7eca?auto=format&fit=crop&q=80')] bg-cover bg-center mix-blend-overlay opacity-40"></div>

        <div className="relative z-20 max-w-lg text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white/90 text-xs font-black uppercase tracking-widest mb-8 border border-white/10">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
            Gestão Inteligente de Orçamentos
          </div>
          <h1 className="text-6xl font-black text-white leading-[1.1] tracking-tighter mb-6">
            Transforme sua <span className="text-primary italic">Oficina</span> em um Negócio Digital.
          </h1>
          <p className="text-xl text-slate-300 font-medium leading-relaxed mb-10">
            A plataforma mais completa para gerenciar seus clientes, orçamentos e serviços de forma profissional e escalável.
          </p>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-2xl">
              <span className="material-symbols-outlined text-primary text-3xl mb-2">speed</span>
              <h4 className="text-white font-black text-sm uppercase">Agilidade</h4>
              <p className="text-slate-400 text-xs mt-1">Orçamentos prontos em segundos.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-2xl">
              <span className="material-symbols-outlined text-primary text-3xl mb-2">verified</span>
              <h4 className="text-white font-black text-sm uppercase">Credibilidade</h4>
              <p className="text-slate-400 text-xs mt-1">Design profissional para sua marca.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="flex-1 flex flex-col justify-center items-center px-8 sm:px-12 lg:px-24 py-12 bg-white relative">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center lg:items-start mb-10">
            <div className="size-16 lg:size-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 shadow-2xl shadow-primary/10 ring-1 ring-primary/20 rotate-3 hover:rotate-0 transition-transform cursor-pointer">
              <span className="material-symbols-outlined text-primary text-[40px] lg:text-[48px] font-variation-settings-filled">receipt_long</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tighter">
              Orça<span className="text-primary">Fácil</span>
              <span className="text-slate-300 ml-1">v2.4</span>
            </h1>
            <p className="text-slate-500 mt-2 text-center lg:text-left font-bold text-sm lg:text-base opacity-70">
              Faça login para gerenciar sua oficina com facilidade.
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Seu E-mail Corporativo</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors text-[22px]">mail</span>
                <input
                  required
                  type="email"
                  placeholder="exemplo@empresa.com"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-14 pr-4 text-slate-900 font-bold focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all placeholder:text-slate-300"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Senha de Acesso</label>
                <button type="button" className="text-[10px] font-black text-primary hover:text-primary-dark uppercase tracking-widest">Recuperar Senha</button>
              </div>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors text-[22px]">lock</span>
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-14 pr-14 text-slate-900 font-bold focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all placeholder:text-slate-300"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-[22px]">
                    {showPassword ? 'visibility' : 'visibility_off'}
                  </span>
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark disabled:bg-slate-200 disabled:shadow-none disabled:transform-none text-white font-black py-5 rounded-2xl shadow-2xl shadow-primary/30 transition-all transform active:scale-[0.98] flex items-center justify-center gap-3 mt-4 uppercase tracking-widest text-sm"
            >
              {loading ? (
                <>
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Verificando...</span>
                </>
              ) : (
                <>
                  <span>Entrar no Sistema</span>
                  <span className="material-symbols-outlined text-[20px] font-variation-settings-filled">chevron_right</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-slate-50 flex flex-col items-center lg:items-start gap-3">
            <p className="text-slate-400 text-sm font-bold">Ainda não tem acesso?</p>
            <button
              onClick={() => navigate('register')}
              className="group flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs hover:text-primary-dark transition-all"
            >
              Começar teste grátis agora
              <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* Desktop Version Badge */}
        <div className="absolute bottom-8 right-8 hidden lg:flex items-center gap-2 opacity-30">
          <span className="h-px w-6 bg-slate-300"></span>
          <span className="text-[10px] uppercase tracking-widest font-black text-slate-400">Powered by OrçaFácil Cloud</span>
        </div>
      </div>
    </div>
  );
};

export default Login;

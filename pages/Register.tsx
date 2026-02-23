
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { supabase } from '../supabaseClient';

const Register: React.FC = () => {
  const { login, navigate } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('As senhas não coincidem!');
      return;
    }
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        }
      }
    });

    if (error) {
      alert(error.message);
    } else {
      alert('Cadastro realizado com sucesso! Verifique seu e-mail para confirmar a conta.');
      navigate('login');
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen w-full bg-white font-display overflow-hidden">
      {/* Brand Section - Visible on Desktop */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-slate-900/90 z-10"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1632733711679-5292d6963efc?auto=format&fit=crop&q=80')] bg-cover bg-center mix-blend-overlay opacity-40"></div>

        <div className="relative z-20 max-w-lg">
          <button
            onClick={() => navigate('login')}
            className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-12 group"
          >
            <span className="material-symbols-outlined text-xl group-hover:-translate-x-1 transition-transform">arrow_back</span>
            <span className="text-xs font-black uppercase tracking-widest">Voltar ao Acesso</span>
          </button>

          <h1 className="text-5xl font-black text-white leading-tight tracking-tighter mb-6">
            O primeiro passo para o <span className="text-primary italic">Sucesso</span> da sua Oficina.
          </h1>
          <p className="text-lg text-slate-300 font-medium leading-relaxed mb-10">
            Cadastre-se hoje e tenha controle total sobre seus orçamentos, clientes e histórico de serviços em um só lugar.
          </p>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="size-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary text-xl">cloud_done</span>
              </div>
              <div>
                <h4 className="text-white font-bold text-sm">Armazenamento em Nuvem</h4>
                <p className="text-slate-400 text-xs mt-1">Acesse seus dados de qualquer lugar, a qualquer hora.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="size-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary text-xl">security</span>
              </div>
              <div>
                <h4 className="text-white font-bold text-sm">Segurança de Dados</h4>
                <p className="text-slate-400 text-xs mt-1">Seus dados e de seus clientes protegidos com criptografia.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="flex-1 flex flex-col justify-center items-center px-8 sm:px-12 lg:px-24 py-12 bg-white relative overflow-y-auto">
        <div className="w-full max-w-md py-8">
          <div className="flex flex-col items-center lg:items-start mb-8">
            <div className="size-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-primary/5">
              <span className="material-symbols-outlined text-primary text-[36px] font-variation-settings-filled">person_add</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tighter">Criar sua conta</h1>
            <p className="text-slate-500 mt-1 text-center lg:text-left font-bold text-sm opacity-70">Comece a usar o OrçaFácil gratuitamente.</p>
          </div>

          <form onSubmit={handleRegister} className="flex flex-col gap-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nome Completo</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors text-[20px]">person</span>
                <input
                  required
                  type="text"
                  placeholder="Seu nome ou Razão Social"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 font-bold focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all placeholder:text-slate-300"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">E-mail Corporativo</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors text-[20px]">mail</span>
                <input
                  required
                  type="email"
                  placeholder="seu@contato.com"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 font-bold focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all placeholder:text-slate-300"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Senha</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors text-[20px]">lock</span>
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    placeholder="Mín. 8 caracteres"
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3.5 pl-12 pr-12 text-slate-900 font-bold focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all placeholder:text-slate-300"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility' : 'visibility_off'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirmar Senha</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors text-[20px]">lock_reset</span>
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    placeholder="Repita a senha"
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 font-bold focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all placeholder:text-slate-300"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="mt-2 flex items-start gap-3">
              <input type="checkbox" required className="mt-1 size-4 rounded border-2 border-slate-200 text-primary focus:ring-primary/20 transition-all cursor-pointer" />
              <p className="text-[10px] text-slate-500 leading-relaxed font-bold uppercase tracking-tight">
                Eu aceito os <span className="text-primary">Termos de Uso</span> e a <span className="text-primary">Política de Privacidade</span>.
              </p>
            </div>

            <button
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark disabled:bg-slate-200 text-white font-black py-4 rounded-2xl shadow-2xl shadow-primary/30 transition-all transform active:scale-[0.98] flex items-center justify-center gap-3 mt-4 uppercase tracking-widest text-sm"
            >
              {loading ? (
                <>
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Criando Conta...</span>
                </>
              ) : (
                <>
                  <span>Cadastrar e Entrar</span>
                  <span className="material-symbols-outlined text-[20px] font-variation-settings-filled">verified_user</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 flex flex-col items-center gap-2">
            <p className="text-slate-400 text-sm font-bold">Já possui uma conta?</p>
            <button
              onClick={() => navigate('login')}
              className="text-primary font-black uppercase tracking-widest text-xs hover:text-primary-dark transition-all border-b border-primary/20 pb-0.5"
            >
              Fazer Login agora
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

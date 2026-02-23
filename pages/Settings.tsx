
import React from 'react';
import { useApp } from '../context/AppContext';
import Layout from '../components/Layout';
import { Header } from '../components/Header';

const SettingsPage: React.FC = () => {
  const { settings, updateSettings, saveSettings, navigate, logout } = useApp();
  const [isEditing, setIsEditing] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const logoInputRef = React.useRef<HTMLInputElement>(null);
  const faviconInputRef = React.useRef<HTMLInputElement>(null);

  const handleUpdate = (field: string, value: any) => {
    updateSettings({ ...settings, [field]: value });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'logoUrl' | 'faviconUrl', resize?: { w: number, h: number }) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (resize) {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = resize.w;
          canvas.height = resize.h;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, resize.w, resize.h);
          handleUpdate(field, canvas.toDataURL('image/png'));
        };
        img.src = result;
      } else {
        handleUpdate(field, result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await saveSettings(settings);
      setIsEditing(false);
      alert('Configurações salvas com sucesso!');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Layout>
      <Header
        title="Configurações"
        onBack={() => isEditing ? setIsEditing(false) : navigate('dashboard')}
        rightAction={
          !isEditing && (
            <button onClick={() => setIsEditing(true)} className="text-primary p-2">
              <span className="material-symbols-outlined">edit</span>
            </button>
          )
        }
      />

      <main className="max-w-6xl mx-auto w-full pb-40 px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Seção: Dados da Empresa */}
          <section className="flex flex-col gap-6 bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="bg-primary text-white p-2.5 rounded-2xl shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-2xl font-variation-settings-filled">business</span>
              </span>
              <div>
                <h3 className="text-slate-900 text-xl font-black tracking-tight">Dados da Empresa</h3>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest leading-none mt-1">Informações Cadastrais</p>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Nome Fantasia / Razão Social</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl group-focus-within:text-primary transition-colors">apartment</span>
                  <input
                    type="text"
                    disabled={!isEditing}
                    className={`w-full rounded-2xl py-4 pl-12 pr-4 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                    placeholder="Ex: Minha Oficina LTDA"
                    value={settings.companyName}
                    onChange={(e) => handleUpdate('companyName', e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Endereço Comercial</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl group-focus-within:text-primary transition-colors">location_on</span>
                  <input
                    type="text"
                    disabled={!isEditing}
                    className={`w-full rounded-2xl py-4 pl-12 pr-4 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                    placeholder="Rua, Número, Bairro, Cidade/UF"
                    value={settings.companyAddress}
                    onChange={(e) => handleUpdate('companyAddress', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">CNPJ</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                    placeholder="00.000.000/0001-00"
                    value={settings.cnpj}
                    onChange={(e) => handleUpdate('cnpj', e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Inscrição Estadual</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                    placeholder="ISENTO ou 000.000..."
                    value={settings.ie}
                    onChange={(e) => handleUpdate('ie', e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Validade (Dias)</label>
                  <input
                    type="number"
                    disabled={!isEditing}
                    className={`w-full rounded-2xl py-4 px-5 text-base transition-all font-bold ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700'}`}
                    placeholder="15"
                    value={settings.validityDays}
                    onChange={(e) => handleUpdate('validityDays', parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Seção: Identidade Visual */}
          <section className="flex flex-col gap-6 bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="bg-primary text-white p-2.5 rounded-2xl shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-2xl font-variation-settings-filled">palette</span>
              </span>
              <div>
                <h3 className="text-slate-900 text-xl font-black tracking-tight">Identidade Visual</h3>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest leading-none mt-1">Branding e Imagens</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex flex-col gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Logo Principal</span>
                <div className="relative w-full aspect-video bg-slate-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-slate-200 overflow-hidden group hover:border-primary/50 transition-colors">
                  <img src={settings.logoUrl} className="object-contain w-full h-full p-4" alt="Logo" />
                  {isEditing && (
                    <div className="absolute inset-0 bg-primary/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => logoInputRef.current?.click()}
                        className="bg-white text-primary font-black px-4 py-2 rounded-xl shadow-lg flex items-center gap-2 transform scale-90 group-hover:scale-100 transition-transform"
                      >
                        <span className="material-symbols-outlined text-xl">file_upload</span>
                        Trocar Logo
                      </button>
                    </div>
                  )}
                </div>
                <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'logoUrl')} />
              </div>

              <div className="flex flex-col gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Ícone (Favicon)</span>
                <div className="relative h-[calc(100%-1.75rem)] w-full bg-slate-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-slate-200 overflow-hidden group hover:border-primary/50 transition-colors py-6">
                  <div className="size-20 rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
                    <img src={settings.faviconUrl} className="object-cover size-full" alt="Favicon" />
                  </div>
                  {isEditing && (
                    <div className="absolute inset-0 bg-primary/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => faviconInputRef.current?.click()}
                        className="bg-white text-primary font-black p-3 rounded-2xl shadow-lg transform scale-90 group-hover:scale-100 transition-transform"
                      >
                        <span className="material-symbols-outlined text-2xl">upload_file</span>
                      </button>
                    </div>
                  )}
                </div>
                <input type="file" ref={faviconInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'faviconUrl', { w: 32, h: 32 })} />
              </div>
            </div>

            <div className="flex flex-col gap-6 pt-4 border-t border-slate-50">
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Opacidade da Marca d'água</label>
                  <span className="text-sm font-black text-primary bg-primary/10 px-2 py-0.5 rounded-lg">{settings.watermarkOpacity}%</span>
                </div>
                <input
                  type="range" min="0" max="100" className="accent-primary w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                  disabled={!isEditing}
                  value={settings.watermarkOpacity}
                  onChange={(e) => handleUpdate('watermarkOpacity', parseInt(e.target.value))}
                />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Escala da Marca d'água</label>
                  <span className="text-sm font-black text-primary bg-primary/10 px-2 py-0.5 rounded-lg">{settings.watermarkScale}%</span>
                </div>
                <input
                  type="range" min="10" max="200" className="accent-primary w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                  disabled={!isEditing}
                  value={settings.watermarkScale}
                  onChange={(e) => handleUpdate('watermarkScale', parseInt(e.target.value))}
                />
              </div>
            </div>
          </section>

          {/* Seção: Conteúdo */}
          <section className="flex flex-col gap-6 bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm lg:col-span-2">
            <div className="flex items-center gap-3">
              <span className="bg-primary text-white p-2.5 rounded-2xl shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-2xl font-variation-settings-filled">sticky_note_2</span>
              </span>
              <div>
                <h3 className="text-slate-900 text-xl font-black tracking-tight">Conteúdo Padrão</h3>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest leading-none mt-1">Textos automáticos nos orçamentos</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Observações Padrão (Ex: Validade, Termos, Pagamento)</label>
              <textarea
                disabled={!isEditing}
                className={`w-full min-h-[160px] rounded-2xl p-5 text-base font-medium transition-all leading-relaxed ${isEditing ? 'bg-white border-2 border-slate-100 focus:ring-4 focus:ring-primary/5 focus:border-primary' : 'bg-slate-50 border-2 border-transparent text-slate-700 italic'}`}
                placeholder="Ex:\nValidade do orçamento: 7 dias\nForma de pagamento: À vista ou 3x no cartão"
                value={settings.defaultNotes}
                onChange={(e) => handleUpdate('defaultNotes', e.target.value)}
              />
            </div>
          </section>

          {/* Logout */}
          <section className="lg:col-span-2 flex justify-center pt-4">
            <button
              onClick={logout}
              className="flex items-center gap-3 py-4 px-10 border-2 border-red-100 text-red-500 font-black rounded-2xl hover:bg-red-50 hover:border-red-200 transition-all uppercase tracking-widest text-xs shadow-sm hover:shadow-red-900/5 active:scale-95"
            >
              <span className="material-symbols-outlined text-xl">logout</span>
              Encerrar Sessão
            </button>
          </section>
        </div>
      </main>

      {isEditing && (
        <div className="fixed bottom-0 left-0 right-0 md:left-auto md:right-0 md:w-[calc(100%-16rem)] z-50 bg-white/80 backdrop-blur-lg border-t border-slate-100 p-4 pb-12 md:pb-6 flex justify-center group animate-in slide-in-from-bottom duration-300">
          <div className="flex gap-4 w-full max-w-2xl px-4">
            <button
              onClick={() => setIsEditing(false)}
              className="flex-1 py-4 border-2 border-slate-200 text-slate-600 font-black rounded-2xl hover:bg-slate-50 transition-all uppercase tracking-widest text-xs"
            >
              Descartar
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`flex-[2] bg-primary hover:bg-primary-dark text-white font-black py-4 rounded-2xl shadow-2xl shadow-primary/30 flex items-center justify-center gap-3 transition-all active:scale-[0.98] uppercase tracking-widest text-sm ${isSaving ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              <span className={`material-symbols-outlined text-2xl font-variation-settings-filled ${isSaving ? 'animate-spin' : ''}`}>
                {isSaving ? 'sync' : 'check_circle'}
              </span>
              {isSaving ? 'Salvando...' : 'Confirmar Alterações'}
            </button>
          </div>
        </div>
      )}
    </Layout >
  );
};

export default SettingsPage;

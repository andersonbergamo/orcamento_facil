import React from 'react';
import { useApp, INITIAL_LAYOUT } from '../context/AppContext';
import Layout from '../components/Layout';
import { Header } from '../components/Header';
import { BudgetLayout, LayoutBlock } from '../types';

const BudgetDesign: React.FC = () => {
    const { navigate, layoutSettings, updateLayoutSettings, saveLayoutSettings } = useApp();
    const [localLayout, setLocalLayout] = React.useState<BudgetLayout>(layoutSettings);
    const [isSaving, setIsSaving] = React.useState(false);
    const [draggedBlockId, setDraggedBlockId] = React.useState<string | null>(null);
    const [showToolbar, setShowToolbar] = React.useState(true);
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [scale, setScale] = React.useState(1);

    // Auto-scale logic
    React.useEffect(() => {
        const updateScale = () => {
            if (containerRef.current) {
                const availableWidth = containerRef.current.offsetWidth - 64; // More padding for desktop
                const targetWidth = 210 * 3.7795275591; // 210mm in px
                if (availableWidth < targetWidth) {
                    setScale(availableWidth / targetWidth);
                } else {
                    setScale(1);
                }
            }
        };

        updateScale();
        window.addEventListener('resize', updateScale);
        const timer = setTimeout(updateScale, 150); // More delay for layout stabilization
        return () => {
            window.removeEventListener('resize', updateScale);
            clearTimeout(timer);
        };
    }, [showToolbar]);

    // Sync with global state when needed (e.g. on mount or reset)
    React.useEffect(() => {
        setLocalLayout(layoutSettings);
    }, [layoutSettings]);

    const handleSave = async () => {
        try {
            setIsSaving(true);
            updateLayoutSettings(localLayout);

            // Forçamos a persistência. Como o state do context pode não ter atualizado ainda,
            // poderíamos passar o layout diretamente, mas vamos ajustar o saveLayoutSettings no AppContext depois se necessário.
            // Para agora, vamos assumir que o set do React é rápido o suficiente ou que o saveLayoutSettings pode aceitar parâmetro.

            await saveLayoutSettings(localLayout);
            alert('Layout salvo com sucesso!');
            navigate('settings');
        } catch (error) {
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDragStart = (e: React.DragEvent, id: string) => {
        setDraggedBlockId(id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent, targetIndex: number) => {
        e.preventDefault();
        if (!draggedBlockId) return;

        const sourceIndex = localLayout.blocks.findIndex(b => b.id === draggedBlockId);
        if (sourceIndex === targetIndex) return;

        const newBlocks = [...localLayout.blocks];
        const [movedBlock] = newBlocks.splice(sourceIndex, 1);
        newBlocks.splice(targetIndex, 0, movedBlock);

        setLocalLayout({ ...localLayout, blocks: newBlocks });
        setDraggedBlockId(null);
    };

    const toggleVisibility = (id: string) => {
        setLocalLayout({
            ...localLayout,
            blocks: localLayout.blocks.map(b => b.id === id ? { ...b, isVisible: !b.isVisible } : b)
        });
    };

    const addBlock = (type: any) => {
        const newBlock = {
            id: `${type}-${Date.now()}`,
            type,
            isVisible: true,
            title: type === 'text' ? 'Texto Livre' : type === 'divider' ? 'Linha Divisória' : 'Imagem',
            content: type === 'text' ? 'Novo texto...' : undefined,
            styles: { textAlign: 'center' as const, fontSize: 14 }
        };
        setLocalLayout({ ...localLayout, blocks: [...localLayout.blocks, newBlock] });
    };

    return (
        <Layout fullWidth={true} showNav={false}>
            <Header
                title="Personalizar Layout"
                onBack={() => navigate('settings')}
                rightAction={
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowToolbar(!showToolbar)}
                            className={`p-2 rounded-lg transition-colors lg:hidden ${showToolbar ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600'}`}
                        >
                            <span className="material-symbols-outlined">settings_accessibility</span>
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className={`text-primary font-bold text-sm bg-primary/10 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors ${isSaving ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isSaving ? 'Salvando...' : 'Salvar'}
                        </button>
                    </div>
                }
            />

            <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-slate-50 flex-col lg:flex-row">
                {/* Visual Editor (Center) */}
                <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center custom-scrollbar" ref={containerRef}>

                    {/* Viewport scaling wrapper */}
                    <div
                        className="transition-all duration-300 flex justify-center"
                        style={{
                            width: `${210 * scale}mm`,
                            minHeight: scale < 1 ? 'auto' : '297mm'
                        }}
                    >
                        <div
                            className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex flex-col gap-4 ring-1 ring-black/5 p-12 origin-top"
                            style={{
                                scale: `${scale}`,
                                width: '210mm',
                                minHeight: '297mm'
                            }}
                        >
                            <div className="text-center mb-4">
                                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">Visualização A4</span>
                            </div>

                            {localLayout?.blocks && localLayout.blocks.length > 0 ? (
                                localLayout.blocks.map((block, index) => (
                                    <div
                                        key={block.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, block.id)}
                                        onDragOver={(e) => handleDragOver(e, index)}
                                        onDrop={(e) => handleDrop(e, index)}
                                        className={`
                                            group relative p-4 border-2 rounded-xl transition-all cursor-move flex items-center justify-between
                                            ${draggedBlockId === block.id ? 'opacity-50 border-dashed border-primary/40 bg-primary/5' : 'border-slate-100 hover:border-primary/40 hover:bg-slate-50'}
                                            ${!block.isVisible ? 'opacity-60 grayscale bg-slate-50' : ''}
                                        `}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="flex flex-col items-center justify-center p-1 bg-slate-100 rounded text-slate-400">
                                                <span className="material-symbols-outlined text-sm">drag_indicator</span>
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-700 text-sm leading-tight">{block.title}</p>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">{block.type.replace('_', ' ')}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => toggleVisibility(block.id)}
                                                className={`p-2 rounded-lg transition-colors ${block.isVisible ? 'text-slate-400 hover:text-primary hover:bg-primary/10' : 'text-primary bg-primary/10'}`}
                                                title={block.isVisible ? "Ocultar" : "Mostrar"}
                                            >
                                                <span className="material-symbols-outlined text-lg">
                                                    {block.isVisible ? 'visibility' : 'visibility_off'}
                                                </span>
                                            </button>
                                            <button
                                                onClick={() => {
                                                    const newBlocks = localLayout.blocks.filter(b => b.id !== block.id);
                                                    setLocalLayout({ ...localLayout, blocks: newBlocks });
                                                }}
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Remover"
                                            >
                                                <span className="material-symbols-outlined text-lg">delete</span>
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-20 flex flex-col items-center justify-center text-slate-400 gap-3">
                                    <span className="material-symbols-outlined text-4xl">post_add</span>
                                    <p className="font-medium">Lista de blocos vazia</p>
                                    <p className="text-xs">Adicione elementos pela barra lateral</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Toolbar (Right Sidebar) */}
                <div className={`
                    fixed inset-y-0 right-0 z-50 w-80 bg-white border-l border-slate-200 shadow-2xl overflow-y-auto transition-transform duration-300 lg:static lg:block lg:shadow-none
                    ${showToolbar ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
                    ${!showToolbar && 'lg:hidden'}
                `}>
                    <div className="flex items-center justify-between p-4 border-b border-slate-100">
                        <div>
                            <h3 className="font-bold text-slate-800">Ferramentas</h3>
                            <p className="text-xs text-slate-500 text-nowrap">Personalize seu documento</p>
                        </div>
                        <button onClick={() => setShowToolbar(false)} className="lg:hidden p-2 text-slate-400 hover:text-slate-600">
                            <span className="material-symbols-outlined">close</span>
                        </button>
                    </div>

                    <div className="p-4 flex flex-col gap-4">
                        <section>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Adicionar Elementos</span>
                            <div className="grid grid-cols-1 gap-2">
                                <button onClick={() => addBlock('text')} className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 hover:border-primary hover:text-primary transition-all flex items-center gap-3 text-left hover:shadow-md">
                                    <span className="bg-white p-2 rounded-lg shadow-sm border border-slate-100">
                                        <span className="material-symbols-outlined text-xl text-primary">title</span>
                                    </span>
                                    <div>
                                        <p className="font-bold">Texto Livre</p>
                                        <p className="text-[10px] opacity-60">Notas ou termos</p>
                                    </div>
                                </button>
                                <button onClick={() => addBlock('divider')} className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 hover:border-primary hover:text-primary transition-all flex items-center gap-3 text-left hover:shadow-md">
                                    <span className="bg-white p-2 rounded-lg shadow-sm border border-slate-100">
                                        <span className="material-symbols-outlined text-xl text-primary">horizontal_rule</span>
                                    </span>
                                    <div>
                                        <p className="font-bold">Divisor</p>
                                        <p className="text-[10px] opacity-60">Linha horizontal</p>
                                    </div>
                                </button>
                                <div className="opacity-50 cursor-not-allowed p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 flex items-center gap-3" title="Em breve">
                                    <span className="bg-white p-2 rounded-lg shadow-sm border border-slate-100">
                                        <span className="material-symbols-outlined text-xl">image</span>
                                    </span>
                                    <div>
                                        <p className="font-bold">Imagem</p>
                                        <p className="text-[10px]">Logos ou selos</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="mt-4 pt-6 border-t border-slate-100">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Ações do Editor</span>
                            <button
                                className="w-full flex items-center gap-2 justify-center py-3 px-4 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-colors mb-2"
                                onClick={() => alert('Para visualizar o exemplo, salve e abra qualquer orçamento.')}
                            >
                                <span className="material-symbols-outlined text-lg">visibility</span>
                                Visualizar Exemplo
                            </button>
                            <button
                                className="w-full flex items-center gap-2 justify-center py-3 px-4 text-red-500 bg-red-50 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors"
                                onClick={() => {
                                    if (window.confirm('Tem certeza? Isso apagará todas as personalizações.')) {
                                        setLocalLayout(INITIAL_LAYOUT);
                                    }
                                }}
                            >
                                <span className="material-symbols-outlined text-lg">restart_alt</span>
                                Restaurar Padrão
                            </button>
                        </section>
                    </div>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
            `}</style>
        </Layout>
    );
};

export default BudgetDesign;

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BudgetType } from '../types';
import Layout from '../components/Layout';
import { Header } from '../components/Header';
import { formatCurrency } from '../utils/formatters';
// @ts-ignore - html2pdf doesn't have official types
import html2pdf from 'html2pdf.js';

const BudgetPreview: React.FC = () => {
    const { budgets, selectedBudgetId, navigate, settings, clients, layoutSettings } = useApp();
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [scale, setScale] = React.useState(1);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isCompact, setIsCompact] = useState(false);
    const [contentHeight, setContentHeight] = useState(0);
    const contentRef = React.useRef<HTMLDivElement>(null);

    const budget = budgets.find(b => b.id === selectedBudgetId);
    const client = clients.find(c => c.id === budget?.clientId);

    React.useEffect(() => {
        const updateScale = () => {
            if (containerRef.current) {
                const availableWidth = containerRef.current.offsetWidth - 32; // 16px padding each side
                const targetWidth = 210 * 3.7795275591; // 210mm in pixels at 96dpi
                if (availableWidth < targetWidth) {
                    setScale(availableWidth / targetWidth);
                } else {
                    setScale(1);
                }
            }
        };

        updateScale();
        window.addEventListener('resize', updateScale);
        return () => window.removeEventListener('resize', updateScale);
    }, []);

    React.useEffect(() => {
        if (contentRef.current) {
            setContentHeight(contentRef.current.scrollHeight);
        }
    }, [budget, isCompact]);

    if (!budget) {
        return (
            <Layout>
                <Header title="Visualizar Orçamento" onBack={() => navigate('dashboard')} />
                <div className="flex flex-col items-center justify-center h-full p-6 text-center text-slate-500">
                    <span className="material-symbols-outlined text-4xl mb-2">error</span>
                    <p>Orçamento não encontrado.</p>
                    <button onClick={() => navigate('dashboard')} className="mt-4 text-primary font-bold">Voltar ao Início</button>
                </div>
            </Layout>
        );
    }



    const generatePDF = async (action: 'WhatsApp' | 'Share' | 'Download') => {
        if (!budget) return;
        try {
            setIsGenerating(true);
            // Wait for React to re-render without scale
            await new Promise(resolve => setTimeout(resolve, 100));

            const element = document.getElementById('printable-budget');
            if (!element) return;

            const opt: any = {
                margin: [10, 0, 10, 0],
                filename: `Orcamento_${budget.number}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: {
                    scale: 3,
                    useCORS: true,
                    letterRendering: true,
                    logging: false,
                    windowWidth: element.scrollWidth, // Ensures actual layout width is used
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
                pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
            };

            const pdfBlob = await html2pdf().set(opt).from(element).output('blob');

            if (action === 'WhatsApp') {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(pdfBlob);
                link.download = opt.filename;
                link.click();

                const cleanPhone = client?.phone?.replace(/\D/g, '') || '';
                const message = encodeURIComponent(`Olá! Segue em anexo o orçamento ${budget.number} para ${budget.clientName}.`);
                const formattedPhone = cleanPhone.length >= 10 && !cleanPhone.startsWith('55') ? `55${cleanPhone}` : cleanPhone;
                const waUrl = formattedPhone ? `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${message}` : `https://api.whatsapp.com/send?text=${message}`;
                window.open(waUrl, '_blank');
                alert('O PDF foi baixado! Agora basta anexá-lo na conversa do WhatsApp que abrimos.');
            } else if (action === 'Share') {
                const file = new File([pdfBlob], opt.filename, { type: 'application/pdf' });
                if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share({
                        files: [file],
                        title: `Orçamento ${budget.number}`,
                        text: `Segue o orçamento para ${budget.clientName}`
                    });
                } else {
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(pdfBlob);
                    link.download = opt.filename;
                    link.click();
                }
            } else if (action === 'Download') {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(pdfBlob);
                link.download = opt.filename;
                link.click();
            }

        } catch (error) {
            console.error('Error generating PDF:', error);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <Layout showNav={false}>
            <Header
                title="Visualizar Orçamento"
                onBack={() => navigate('budget-details')}
                rightAction={
                    <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-slate-200 transition-all select-none mr-2">
                            <input
                                type="checkbox"
                                checked={isCompact}
                                onChange={(e) => setIsCompact(e.target.checked)}
                                className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
                            />
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Compactar</span>
                        </label>
                        <button onClick={() => generatePDF('Download')} className="text-primary hover:text-primary-dark transition-colors p-2" disabled={isGenerating}>
                            <span className="material-symbols-outlined">download</span>
                        </button>
                    </div>
                }
            />

            <main className="flex-1 overflow-y-auto bg-slate-200/60 p-4 pb-32 flex flex-col items-center" ref={containerRef}>
                {/* Viewport Container */}
                <div
                    id="printable-budget"
                    className={`relative shadow-2xl transition-all duration-300 bg-white print:m-0 print:p-0 print:shadow-none ${isCompact ? 'compact-layout' : ''}`}
                    style={{
                        width: isGenerating ? '210mm' : `${210 * scale}mm`,
                        minHeight: isGenerating ? 'auto' : `${297 * scale}mm`,
                    }}
                >
                    {/* Responsive Scaling Wrapper */}
                    <div
                        style={{
                            transform: isGenerating ? 'none' : `scale(${scale})`,
                            transformOrigin: 'top left',
                            width: '210mm',
                            minHeight: isGenerating ? 'auto' : '297mm',
                            position: 'relative'
                        }}
                    >
                        {/* 1. Watermark Layer (Independent of content padding) */}
                        {settings.logoUrl && layoutSettings?.showWatermark !== false && Array.from({
                            length: Math.max(1, Math.ceil((contentHeight + 50) / (297 * 3.7795275591)))
                        }).map((_, pageIdx) => (
                            <div
                                key={pageIdx}
                                className="absolute left-0 right-0 flex items-center justify-center pointer-events-none z-0 watermark-container"
                                style={{
                                    top: `${pageIdx * 297}mm`,
                                    width: '210mm',
                                    height: '297mm',
                                    WebkitPrintColorAdjust: 'exact',
                                    overflow: 'hidden'
                                }}
                            >
                                <img
                                    src={settings.logoUrl}
                                    alt=""
                                    className="watermark-img"
                                    style={{
                                        opacity: (settings.watermarkOpacity || 20) / 100,
                                        transform: `rotate(-30deg) scale(${(settings.watermarkScale || 100) / 100})`,
                                        maxWidth: '80%',
                                        maxHeight: '60%',
                                        objectFit: 'contain',
                                        display: 'block'
                                    }}
                                />
                            </div>
                        ))}

                        {/* 2. Content Layer */}
                        <div
                            ref={contentRef}
                            className="relative z-10 flex flex-col gap-6 p-[8mm] print:p-[8mm] printable-content transition-all duration-300"
                            style={{
                                width: '210mm',
                                minHeight: isGenerating ? 'auto' : '297mm',
                                fontFamily: settings.fontFamily || 'Inter' // Global font setting
                            }}
                        >
                            <div className="flex flex-col flex-1 relative">
                                {layoutSettings?.blocks
                                    .filter(block => block.isVisible && !['totals', 'footer'].includes(block.type))
                                    .map(block => {
                                        switch (block.type) {
                                            case 'header':
                                                return (
                                                    <div key={block.id} className="flex justify-between items-start mb-6 header-section break-inside-avoid" style={{ marginTop: block.styles?.marginTop }}>
                                                        <div className="flex flex-col max-w-[65%]">
                                                            <div className="flex items-center gap-4 mb-3">
                                                                {settings.logoUrl && (
                                                                    <img src={settings.logoUrl} alt="Logo" className="h-14 w-auto object-contain shrink-0 logo-img" />
                                                                )}
                                                                <h2 className="text-primary text-2xl font-black leading-tight uppercase tracking-tight company-name">
                                                                    {settings.companyName || 'ORÇAFÁCIL LTDA'}
                                                                </h2>
                                                            </div>
                                                            <p className="text-[11px] text-slate-500 font-medium leading-relaxed company-info">
                                                                {settings.companyAddress || 'Endereço não configurado'}
                                                                <br />
                                                                CNPJ: {settings.cnpj || '00.000.000/0001-00'} {settings.ie && `| I.E.: ${settings.ie}`}
                                                            </p>
                                                        </div>
                                                        <div className="flex flex-col items-end gap-1">
                                                            <h3 className="text-slate-900 text-2xl font-bold uppercase tracking-wide budget-number-title">
                                                                ORÇAMENTO <span className="text-slate-400">#</span>{budget.number.split('-').pop()}
                                                            </h3>
                                                            <div className="text-[12px] text-slate-500 font-semibold text-right leading-tight budget-meta">
                                                                <p>Data: {new Date(budget.date).toLocaleDateString('pt-BR')}</p>
                                                                <p>Validade: {settings.validityDays || 15} dias</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );

                                            case 'divider':
                                                return <div key={block.id} className="h-px bg-slate-200 w-full mb-6"></div>;

                                            case 'client_info':
                                                return (
                                                    <div key={block.id} className="bg-slate-50/50 rounded-2xl p-6 border border-slate-100 mb-6 client-section break-inside-avoid">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Cliente</span>
                                                        <h4 className="text-slate-900 text-xl font-bold leading-tight client-name-text">{budget.clientName}</h4>
                                                        <div className="mt-2 flex flex-col gap-1 client-info-text">
                                                            <p className="text-[12px] text-slate-600 font-medium tracking-tight">CPF/CNPJ: {client?.cnpj || client?.cpf || '---'}</p>
                                                            <p className="text-[12px] text-slate-600 font-medium tracking-tight">Telefone: {client?.phone || '---'}</p>
                                                            <p className="text-[12px] text-slate-600 font-medium tracking-tight truncate">Endereço: {client?.address.logradouro}, {client?.address.number} - {client?.address.city}/{client?.address.state}</p>
                                                        </div>
                                                    </div>
                                                );

                                            case 'services_table':
                                                if (budget.type === BudgetType.GROUPED && budget.groups) {
                                                    return (
                                                        <div key={block.id} className="flex flex-col flex-1 mb-6 gap-6 services-section">
                                                            {budget.groups.map((group) => (
                                                                <div key={group.id} className="flex flex-col border border-slate-200 rounded-xl overflow-hidden shadow-sm break-inside-avoid service-group">
                                                                    <div className="flex bg-slate-50 px-4 py-2 border-b border-slate-200 group-header">
                                                                        <span className="flex-1 text-[11px] font-black text-slate-800 uppercase tracking-wider text-left">{group.name || 'Bloco de Serviços'}</span>
                                                                    </div>
                                                                    <div className="flex flex-col py-3 px-4 gap-2 group-items">
                                                                        {group.items.map((item, iIdx) => (
                                                                            <div key={item.id} className="flex items-start gap-3 service-item">
                                                                                <span className="text-sm font-bold text-slate-400 min-w-[24px] item-idx">{iIdx + 1}-</span>
                                                                                <span className="flex-1 text-sm font-medium text-slate-700 whitespace-pre-wrap item-desc">{item.description}</span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                    <div className="flex justify-end px-4 py-3 bg-slate-50 border-t border-slate-200 group-footer">
                                                                        <div className="flex flex-col items-end">
                                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1 group-total-label">SUBTOTAL</p>
                                                                            <span className="text-lg font-black text-primary border-b-2 border-primary/20 group-total-value whitespace-nowrap">{formatCurrency(group.total)}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <div key={block.id} className="flex flex-col flex-1 mb-6 services-section">
                                                        <div className="flex bg-slate-100 px-4 py-3 border-b border-slate-300 table-header break-inside-avoid">
                                                            <span className="flex-1 text-[11px] font-black text-slate-800 uppercase tracking-wider text-left">Descrição dos Serviços</span>
                                                            <span className="w-28 text-right text-[11px] font-black text-slate-800 uppercase tracking-wider shrink-0">Total</span>
                                                        </div>
                                                        <div className="flex flex-col min-h-[50px] table-body">
                                                            {budget.services.map((item, idx) => (
                                                                <div key={item.id} className={`flex px-4 py-3 items-center ${idx % 2 === 0 ? '' : 'bg-slate-50/40'} border-b border-slate-100 break-inside-avoid service-row`}>
                                                                    <span className="flex-1 text-sm font-semibold text-slate-700 whitespace-pre-wrap service-desc leading-tight">{item.description}</span>
                                                                    <span className="w-28 text-right text-sm font-bold text-slate-900 total-price shrink-0 whitespace-nowrap">{formatCurrency(item.price)}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );

                                            case 'totals':
                                                return (
                                                    <div key={block.id} className="ml-auto mr-4 w-fit mt-6 mb-6 border-t-2 border-slate-900 pt-4 totals-section break-inside-avoid">
                                                        <div className="bg-primary rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-primary/20 print:bg-primary print:text-white total-badge"
                                                            style={{ width: '220px', height: '75px', padding: '8px' }}>
                                                            <span className="text-[10px] font-black text-white/80 uppercase tracking-widest leading-none mb-1.5">Total Final</span>
                                                            <div className="w-full flex-1 flex items-center justify-center overflow-hidden px-2">
                                                                <span className="font-black text-white leading-none whitespace-nowrap transition-all duration-300"
                                                                    style={{
                                                                        fontSize: formatCurrency(budget.total).length > 18 ? '14px' :
                                                                            formatCurrency(budget.total).length > 15 ? '18px' :
                                                                                formatCurrency(budget.total).length > 12 ? '22px' : '28px'
                                                                    }}>
                                                                    {formatCurrency(budget.total)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );

                                            case 'footer':
                                                return (
                                                    <div key={block.id} className="mt-8 pt-6 border-t-2 border-slate-100 footer-section break-inside-avoid">
                                                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 block notes-title">OBSERVAÇÕES</span>
                                                        <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/50 notes-box">
                                                            <p className="text-[12px] text-slate-600 text-left font-medium leading-relaxed whitespace-pre-line notes-content">
                                                                {settings.defaultNotes || 'Condições gerais conforme acordado.'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                );

                                            case 'text':
                                                return (
                                                    <div key={block.id} className="mb-4 text-block break-inside-avoid" style={{ ...block.styles }}>
                                                        {block.content || 'Texto Livre'}
                                                    </div>
                                                );

                                            default:
                                                return null;
                                        }
                                    })}

                                {/* 3. Closure Block (Totals + Footer + Notes) - Kept together for print */}
                                <div className="mt-8 closure-section flex flex-col gap-4 pb-4">
                                    {layoutSettings?.blocks
                                        .filter(block => block.isVisible && block.type === 'totals')
                                        .map(block => (
                                            <div key={block.id} className="ml-auto mr-4 mb-2 border-t-2 border-slate-900 pt-4 totals-section">
                                                <div className="bg-primary rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-primary/20 print:bg-primary print:text-white total-badge"
                                                    style={{ width: '200px', height: '65px', padding: '8px' }}>
                                                    <span className="text-[9px] font-black text-white/80 uppercase tracking-widest leading-none mb-1">Total</span>
                                                    <div className="w-full flex-1 flex items-center justify-center overflow-hidden px-2">
                                                        <span className="font-black text-white leading-none whitespace-nowrap transition-all duration-300"
                                                            style={{
                                                                fontSize: formatCurrency(budget.total).length > 18 ? '12px' :
                                                                    formatCurrency(budget.total).length > 15 ? '15px' :
                                                                        formatCurrency(budget.total).length > 12 ? '18px' : '22px'
                                                            }}>
                                                            {formatCurrency(budget.total)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                    {budget.notes && (
                                        <div className="budget-notes-section">
                                            <span className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-2 block notes-title">Observações do Orçamento</span>
                                            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/50 notes-box">
                                                <p className="text-[12px] text-slate-600 text-left font-medium leading-relaxed whitespace-pre-line notes-content">
                                                    {budget.notes}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {layoutSettings?.blocks
                                        .filter(block => block.isVisible && block.type === 'footer')
                                        .map(block => (
                                            <div key={block.id} className="pt-4 border-t-2 border-slate-100 footer-section">
                                                <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 block notes-title">OBSERVAÇÕES E DADOS BANCÁRIOS</span>
                                                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/50 notes-box">
                                                    <p className="text-[12px] text-slate-600 text-left font-medium leading-relaxed whitespace-pre-line notes-content">
                                                        {settings.defaultNotes || 'Condições gerais conforme acordado.'}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Paginação Mock */}
                <div className="mt-8 flex justify-center pb-12 print:hidden">
                    <span className="bg-slate-500 text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                        Página 1 de 1
                    </span>
                </div>
            </main>

            <div className="fixed bottom-0 left-0 right-0 md:left-auto md:right-8 md:bottom-8 bg-white/90 md:bg-white md:rounded-3xl backdrop-blur-lg border-t md:border border-slate-200 p-4 md:p-6 pb-12 md:pb-6 z-40 w-full md:w-96 md:shadow-2xl md:shadow-primary/20 print:hidden transition-all">
                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between px-2 mb-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ações do Orçamento</span>
                        {isCompact && <span className="text-[10px] font-bold text-primary">Modo Compacto</span>}
                    </div>

                    <button
                        onClick={() => generatePDF('WhatsApp')}
                        disabled={isGenerating}
                        className={`w-full ${isGenerating ? 'bg-slate-400' : 'bg-[#25D366] hover:bg-[#128C7E]'} text-white font-black py-4 rounded-2xl shadow-lg flex items-center justify-center gap-3 transition-all active:scale-[0.98] text-base uppercase tracking-wider disabled:cursor-not-allowed group`}
                    >
                        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current group-hover:rotate-12 transition-transform">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                        {isGenerating ? 'Gerando...' : 'Enviar por WhatsApp'}
                    </button>

                    <div className="flex gap-3">
                        <button
                            onClick={() => generatePDF('Share')}
                            disabled={isGenerating}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-sm"
                        >
                            <span className="material-symbols-outlined text-lg">share</span>
                            Compartilhar
                        </button>
                        <button
                            onClick={() => generatePDF('Download')}
                            disabled={isGenerating}
                            className="flex-1 bg-primary/10 hover:bg-primary/20 text-primary font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-sm"
                        >
                            <span className="material-symbols-outlined text-lg">download</span>
                            PDF
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                /* Estilos base do orçamentos */
                .break-inside-avoid {
                    break-inside: avoid !important;
                    page-break-inside: avoid !important;
                }

                .watermark-container {
                    z-index: 0 !important;
                }

                /* Lógica do Modo Compacto */
                .compact-layout .closure-section { margin-top: 5mm !important; gap: 3mm !important; }
                .compact-layout .budget-notes-section { margin-bottom: 2mm !important; }
                .compact-layout .budget-notes-section .notes-title { font-size: 9px !important; margin-bottom: 1mm !important; }
                .compact-layout .budget-notes-section .notes-content { font-size: 10px !important; line-height: 1.3 !important; }
                .compact-layout .totals-section { margin-top: 2mm !important; width: auto !important; margin-right: 5mm !important; }
                .compact-layout .printable-content { padding: 5mm !important; gap: 3mm !important; }
                .compact-layout .mb-6 { margin-bottom: 0.25rem !important; }
                .compact-layout .p-6 { padding: 0.5rem !important; }
                .compact-layout .py-4 { padding-top: 0.25rem !important; padding-bottom: 0.3rem !important; }
                .compact-layout .py-3 { padding-top: 0.2rem !important; padding-bottom: 0.2rem !important; }
                .compact-layout .mt-8 { margin-top: 0.25rem !important; }
                .compact-layout .mt-6 { margin-top: 0.25rem !important; }
                .compact-layout .mt-2 { margin-top: 0.15rem !important; }
                
                .compact-layout .company-name { font-size: 1.1rem !important; }
                .compact-layout .budget-number-title { font-size: 1.1rem !important; }
                .compact-layout .client-name-text { font-size: 0.9rem !important; }
                .compact-layout .logo-img { height: 2rem !important; margin-bottom: 0px !important; }
                
                .compact-layout .service-desc, 
                .compact-layout .item-desc,
                .compact-layout .notes-content,
                .compact-layout .client-info-text p { 
                    font-size: 10px !important; 
                    line-height: 1.2 !important;
                    white-space: normal !important;
                    text-overflow: clip !important;
                    overflow: visible !important;
                }
                
                .compact-layout .group-total-value { font-size: 0.9rem !important; }
                .compact-layout .total-badge { padding: 0.4rem 0.8rem !important; min-height: 48px !important; }
                .compact-layout .w-72 { width: 12rem !important; }

                /* Esconder coluna Unitário no modo compacto */
                .compact-layout .unit-price { display: none !important; }
                .compact-layout .unit-price-header { display: none !important; }

                /* HTML2PDF Page Break Hints */
                .html2pdf__page-break {
                    display: block;
                    height: 0;
                    page-break-before: always;
                    break-before: page;
                }

                @media print {
                    @page { 
                        margin: 10mm; 
                        size: A4; 
                    }
                    html, body {
                        width: 210mm !important;
                        height: auto !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        overflow: visible !important;
                        background: white !important;
                    }
                    
                    #root, main {
                        background: white !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        width: 210mm !important;
                        display: block !important;
                        overflow: visible !important;
                    }

                    #printable-budget {
                        display: block !important;
                        width: 210mm !important;
                        height: auto !important;
                        min-height: 297mm !important;
                        box-shadow: none !important;
                        transform: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }

                    #printable-budget > div {
                        transform: none !important;
                        width: 210mm !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        box-sizing: border-box !important;
                    }

                    .printable-content {
                        padding: 10mm !important;
                    }

                    .compact-layout .printable-content {
                        padding: 10mm 10mm !important;
                    }

                    nav, header, .print\\:hidden, .material-symbols-outlined, .mt-8.flex {
                        display: none !important;
                    }

                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    
                    .watermark-container {
                        position: absolute !important;
                        width: 210mm !important;
                        pointer-events: none !important;
                    }
                }
            `}</style>
        </Layout>
    );
};

export default BudgetPreview;

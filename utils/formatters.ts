
export const formatCurrency = (val: number): string => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(val);
};

export const formatNumber = (val: number): string => {
    return new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(val);
};

export const parsePTBRFloat = (val: string): number => {
    if (!val) return 0;
    // Remove thousands separator (dot) and replace decimal separator (comma) with dot
    const normalized = val.replace(/\./g, '').replace(',', '.');
    return parseFloat(normalized) || 0;
};

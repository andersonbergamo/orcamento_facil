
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

export const formatDate = (dateStr: string): string => {
    if (!dateStr) return '';
    // Se a data vier no formato YYYY-MM-DD (comum em inputs de data e colunas DATE do SQL)
    if (dateStr.includes('-') && !dateStr.includes('T')) {
        const [year, month, day] = dateStr.split('-');
        return `${day}/${month}/${year}`;
    }
    // Caso contrário, tenta o parse normal (mas pode sofrer com fuso horário)
    return new Date(dateStr).toLocaleDateString('pt-BR');
};

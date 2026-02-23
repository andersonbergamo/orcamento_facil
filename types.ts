
export interface Address {
  cep: string;
  logradouro: string;
  number: string;
  complement: string;
  bairro: string;
  city: string;
  state: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: Address;
  status: 'active' | 'inactive';
}

export interface ServiceItem {
  id: string;
  description: string;
  price: number;
  groupId?: string;
}

export enum BudgetStatus {
  EM_ANDAMENTO = 'Em andamento',
  APROVADO = 'Aprovado',
  CANCELADO = 'Cancelado'
}

export enum BudgetType {
  DETAILED = 'detailed',
  GROUPED = 'grouped'
}

export interface BudgetGroup {
  id: string;
  name: string;
  items: ServiceItem[];
  total: number;
}

export interface Budget {
  id: string;
  number: string;
  clientId: string;
  clientName: string;
  date: string;
  services: ServiceItem[];
  groups?: BudgetGroup[];
  total: number;
  status: BudgetStatus;
  type: BudgetType;
  notes?: string;
}

export interface Settings {
  logoUrl: string;
  faviconUrl: string;
  watermarkOpacity: number;
  watermarkScale: number;
  defaultNotes: string;
  companyName: string;
  companyAddress: string;
  cnpj: string;
  ie: string;
  validityDays: number;
}

export type BlockType = 'header' | 'client_info' | 'services_table' | 'totals' | 'footer' | 'text' | 'divider' | 'image' | 'spacer';

export interface LayoutBlockStyles {
  marginTop?: number;
  marginBottom?: number;
  textAlign?: 'left' | 'center' | 'right';
  fontSize?: number;
  color?: string;
  bold?: boolean;
}

export interface LayoutBlock {
  id: string;
  type: BlockType;
  isVisible: boolean;
  title?: string; // Nome exibido na UI de edição
  content?: string; // Para blocos de texto livre
  styles?: LayoutBlockStyles;
}

export interface BudgetLayout {
  pageMargins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  showWatermark: boolean;
  blocks: LayoutBlock[];
}

export type View = 'login' | 'register' | 'dashboard' | 'clients' | 'new-client' | 'new-budget' | 'settings' | 'budget-details' | 'client-details' | 'budget-preview' | 'budgets-list' | 'budget-design';

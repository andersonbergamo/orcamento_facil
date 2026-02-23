
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Client, Budget, Settings, View, BudgetStatus, BudgetLayout, BudgetType } from '../types';
import { supabase } from '../supabaseClient';
import { User } from '@supabase/supabase-js';

interface AppContextType {
  clients: Client[];
  budgets: Budget[];
  settings: Settings;
  currentView: View;
  isAuthenticated: boolean;
  user: User | null;
  navigate: (view: View) => void;
  login: (email: string, password: string) => Promise<{ error: any }>;
  logout: () => Promise<void>;
  addClient: (client: Client) => void;
  addBudget: (budget: Budget) => void;
  updateBudgetStatus: (id: string, status: BudgetStatus) => void;
  updateSettings: (settings: Settings) => void;
  selectedBudgetId: string | null;
  viewBudget: (id: string) => void;
  selectedClientId: string | null;
  viewClient: (id: string) => void;
  updateClient: (client: Client) => void;
  updateBudget: (budget: Budget) => void;
  deleteBudget: (id: string) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  layoutSettings: BudgetLayout;
  updateLayoutSettings: (layout: BudgetLayout) => void;
  saveSettings: (newData?: Settings) => Promise<void>;
  saveLayoutSettings: (newData?: BudgetLayout) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_CLIENTS: Client[] = [
  { id: '1', name: 'Ana Souza', phone: '(11) 98765-4321', email: 'ana.souza@email.com', address: { cep: '01001-000', logradouro: 'Rua Direita', number: '100', complement: '', bairro: 'Centro', city: 'São Paulo', state: 'SP' }, status: 'active' },
  { id: '2', name: 'Carlos Ferreira', phone: '(21) 91234-5678', email: 'carlos.ferreira@const.com', address: { cep: '20040-000', logradouro: 'Av. Rio Branco', number: '50', complement: 'Sala 302', bairro: 'Centro', city: 'Rio de Janeiro', state: 'RJ' }, status: 'active' },
  { id: '3', name: 'Mariana Silva', phone: '(31) 99887-1122', email: 'mari.silva@design.io', address: { cep: '30110-001', logradouro: 'Rua da Bahia', number: '12', complement: '', bairro: 'Lourdes', city: 'Belo Horizonte', state: 'MG' }, status: 'active' }
];

const INITIAL_BUDGETS: Budget[] = [
  { id: '1', number: 'ORC-2023-001', clientId: '1', clientName: 'Ana Souza', date: '2023-10-14', services: [{ id: 's1', description: 'Instalação Elétrica', price: 1200 }], total: 1200, status: BudgetStatus.EM_ANDAMENTO, type: BudgetType.DETAILED },
  { id: '2', number: 'ORC-2023-002', clientId: '2', clientName: 'Carlos Ferreira', date: '2023-10-12', services: [{ id: 's2', description: 'Reforma Banheiro', price: 4500 }], total: 4500, status: BudgetStatus.APROVADO, type: BudgetType.DETAILED },
  { id: '3', number: 'ORC-2023-003', clientId: '3', clientName: 'Mariana Silva', date: '2023-10-10', services: [{ id: 's3', description: 'Projeto Design', price: 12850 }], total: 12850, status: BudgetStatus.EM_ANDAMENTO, type: BudgetType.DETAILED }
];

export const INITIAL_LAYOUT: BudgetLayout = {
  pageMargins: { top: 20, bottom: 20, left: 20, right: 20 },
  primaryColor: '#3b82f6',
  secondaryColor: '#64748b',
  fontFamily: 'Inter',
  showWatermark: true,
  blocks: [
    { id: 'header', type: 'header', isVisible: true, title: 'Cabeçalho' },
    { id: 'divider-1', type: 'divider', isVisible: true, title: 'Linha Divisória' },
    { id: 'client_info', type: 'client_info', isVisible: true, title: 'Dados do Cliente' },
    { id: 'services_table', type: 'services_table', isVisible: true, title: 'Tabela de Serviços' },
    { id: 'totals', type: 'totals', isVisible: true, title: 'Totais' },
    { id: 'footer', type: 'footer', isVisible: true, title: 'Rodapé (Dados Bancários)' }
  ]
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState(true);

  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);

  const [budgets, setBudgets] = useState<Budget[]>(INITIAL_BUDGETS);

  const [settings, setSettings] = useState<Settings>({
    logoUrl: 'https://picsum.photos/500/200',
    faviconUrl: 'https://picsum.photos/100/100',
    watermarkOpacity: 15,
    watermarkScale: 80,
    defaultNotes: 'Validade do orçamento: 15 dias.',
    companyName: '',
    companyAddress: '',
    cnpj: '',
    ie: '',
    validityDays: 15
  });

  const [currentView, setCurrentView] = useState<View>(isAuthenticated ? 'dashboard' : 'login');
  const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  const [layoutSettings, setLayoutSettings] = useState<BudgetLayout>(INITIAL_LAYOUT);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchClients();
      fetchBudgets();
      fetchSettings();
      fetchLayoutSettings();
    }
  }, [isAuthenticated, user]);

  const fetchSettings = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching settings:', error);
    } else if (data) {
      setSettings({
        logoUrl: data.logo_url || '',
        faviconUrl: data.favicon_url || '',
        watermarkOpacity: data.watermark_opacity || 15,
        watermarkScale: data.watermark_scale || 80,
        defaultNotes: data.default_notes || '',
        companyName: data.company_name || '',
        companyAddress: data.company_address || '',
        cnpj: data.cnpj || '',
        ie: data.ie || '',
        validityDays: data.validity_days || 15
      });
    }
  };

  const fetchLayoutSettings = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('budget_layouts')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching layout:', error);
    } else if (data) {
      setLayoutSettings({
        pageMargins: data.page_margins,
        primaryColor: data.primary_color,
        secondaryColor: data.secondary_color,
        fontFamily: data.font_family,
        showWatermark: data.show_watermark,
        blocks: data.blocks
      });
    }
  };

  const fetchClients = async () => {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching clients:', error);
    } else if (data) {
      const formattedClients: Client[] = data.map(c => ({
        id: c.id,
        name: c.name,
        phone: c.phone || '',
        email: c.email || '',
        status: c.status as 'active' | 'inactive',
        address: {
          cep: c.cep || '',
          logradouro: c.logradouro || '',
          number: c.number || '',
          complement: c.complement || '',
          bairro: c.bairro || '',
          city: c.city || '',
          state: c.state || ''
        }
      }));
      setClients(formattedClients);
    }
  };

  const fetchBudgets = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('budgets')
      .select('*, budget_services(*)')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching budgets:', error);
    } else if (data) {
      const formattedBudgets: Budget[] = data.map(b => ({
        id: b.id,
        number: b.number,
        clientId: b.client_id,
        clientName: b.client_name,
        date: b.date,
        total: Number(b.total) || 0,
        status: b.status as BudgetStatus,
        type: (b.type as BudgetType) || BudgetType.DETAILED,
        groups: b.groups || [],
        notes: b.notes || '',
        services: (b.budget_services || []).map((s: any) => ({
          id: s.id,
          description: s.description,
          price: Number(s.price) || 0,
          groupId: s.group_id
        }))
      }));
      setBudgets(formattedBudgets);
    }
  };



  useEffect(() => {
    // Check current session
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setUser(session?.user ?? null);
        setIsAuthenticated(!!session);
        if (session) {
          setCurrentView('dashboard');
        }
      })
      .catch(err => {
        console.error('Error fetching session:', err);
      })
      .finally(() => {
        setAuthLoading(false);
      });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsAuthenticated(!!session);

      if (session) {
        setCurrentView('dashboard');
      } else {
        setCurrentView('login');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const navigate = (view: View) => setCurrentView(view);

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const addClient = async (client: Client) => {
    if (!user) return;

    // Preparar dados para o Supabase (achatar endereço)
    const { id, address, ...rest } = client;
    const clientData = {
      ...rest,
      ...address,
      user_id: user.id
    };

    const { data, error } = await supabase
      .from('clients')
      .insert([clientData])
      .select();

    if (error) {
      console.error('Error adding client:', error);
      alert('Erro ao salvar no banco de dados: ' + error.message);
    } else {
      fetchClients();
    }
  };

  const updateClient = async (updatedClient: Client) => {
    if (!user) return;

    const { id, address, ...rest } = updatedClient;
    const clientData = {
      ...rest,
      ...address
    };

    const { error } = await supabase
      .from('clients')
      .update(clientData)
      .eq('id', id);

    if (error) {
      console.error('Error updating client:', error);
    } else {
      fetchClients();
    }
  };

  const deleteClient = async (id: string) => {
    // Primeiro deletar orçamentos vinculados (ou confiar no Cascade se houver, mas por segurança...)
    // Nota: É importante perguntar se o usuário quer deletar os orçamentos também.
    // Para simplificar agora, deletamos o cliente. Se houver erro de FK, avisamos.

    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting client:', error);
      if (error.code === '23503') {
        alert('Não é possível excluir este cliente pois existem orçamentos vinculados a ele.');
      } else {
        alert('Erro ao excluir cliente: ' + error.message);
      }
    } else {
      fetchClients();
      navigate('clients');
    }
  };

  const addBudget = async (budget: Budget) => {
    if (!user) return;

    const { id, services, ...rest } = budget;
    const budgetData = {
      number: rest.number,
      client_id: rest.clientId,
      client_name: rest.clientName,
      date: rest.date,
      total: rest.total,
      status: rest.status,
      type: rest.type,
      groups: rest.groups || [],
      notes: rest.notes || '',
      user_id: user.id
    };

    const { data, error } = await supabase
      .from('budgets')
      .insert([budgetData])
      .select();

    if (error) {
      console.error('Error adding budget:', error);
      alert('Erro ao salvar orçamento: ' + error.message);
      throw error;
    } else if (data && data[0]) {
      const budgetId = data[0].id;

      // Inserir serviços
      const servicesData = services.map(s => ({
        budget_id: budgetId,
        description: s.description,
        price: s.price,
        group_id: s.groupId
      }));

      const { error: sError } = await supabase
        .from('budget_services')
        .insert(servicesData);

      if (sError) {
        console.error('Error adding budget services:', sError);
      }

      setSelectedBudgetId(budgetId);
      await fetchBudgets();
    }
  };

  const updateBudgetStatus = async (id: string, status: BudgetStatus) => {
    const { error } = await supabase
      .from('budgets')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.error('Error updating budget status:', error);
    } else {
      fetchBudgets();
    }
  };

  const updateBudget = async (budget: Budget) => {
    if (!user) return;

    const { id, services, ...rest } = budget;
    const budgetData = {
      number: rest.number,
      client_id: rest.clientId,
      client_name: rest.clientName,
      date: rest.date,
      total: rest.total,
      status: rest.status,
      type: rest.type,
      groups: rest.groups || [],
      notes: rest.notes || ''
    };

    const { error } = await supabase
      .from('budgets')
      .update(budgetData)
      .eq('id', id);

    if (error) {
      console.error('Error updating budget:', error);
      alert('Erro ao atualizar orçamento: ' + error.message);
    } else {
      // Deletar serviços antigos e inserir novos
      await supabase.from('budget_services').delete().eq('budget_id', id);

      const servicesData = services.map(s => ({
        budget_id: id,
        description: s.description,
        price: s.price,
        group_id: s.groupId
      }));

      await supabase.from('budget_services').insert(servicesData);

      fetchBudgets();
    }
  };

  const deleteBudget = async (id: string) => {
    // Primeiro deletar serviços (embora o Supabase possa ter ON DELETE CASCADE, fazemos manual por segurança se não configurado)
    await supabase.from('budget_services').delete().eq('budget_id', id);

    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting budget:', error);
      alert('Erro ao excluir orçamento: ' + error.message);
    } else {
      fetchBudgets();
      navigate('dashboard');
    }
  };

  const updateSettings = (newSettings: Settings) => {
    setSettings(newSettings);
  };

  const saveSettings = async (newData?: Settings) => {
    if (!user) return;
    const s = newData || settings;

    const dbData = {
      user_id: user.id,
      logo_url: s.logoUrl,
      favicon_url: s.faviconUrl,
      watermark_opacity: s.watermarkOpacity,
      watermark_scale: s.watermarkScale,
      default_notes: s.defaultNotes,
      company_name: s.companyName,
      company_address: s.companyAddress,
      cnpj: s.cnpj,
      ie: s.ie,
      validity_days: s.validityDays,
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from('settings')
      .upsert(dbData, { onConflict: 'user_id' });

    if (error) {
      console.error('Error saving settings:', error);
      alert('Erro ao salvar configurações no banco: ' + error.message);
      throw error;
    }
  };

  const updateLayoutSettings = (layout: BudgetLayout) => {
    setLayoutSettings(layout);
  };

  const saveLayoutSettings = async (newData?: BudgetLayout) => {
    if (!user) return;
    const l = newData || layoutSettings;

    const dbData = {
      user_id: user.id,
      page_margins: l.pageMargins,
      primary_color: l.primaryColor,
      secondary_color: l.secondaryColor,
      font_family: l.fontFamily,
      show_watermark: l.showWatermark,
      blocks: l.blocks,
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from('budget_layouts')
      .upsert(dbData, { onConflict: 'user_id' });

    if (error) {
      console.error('Error saving layout:', error);
      alert('Erro ao salvar layout no banco: ' + error.message);
      throw error;
    }
  };

  const viewBudget = (id: string) => {
    setSelectedBudgetId(id);
    navigate('budget-details');
  };

  const viewClient = (id: string) => {
    setSelectedClientId(id);
    navigate('client-details');
  };

  return (
    <AppContext.Provider value={{
      clients, budgets, settings, currentView, isAuthenticated, user,
      navigate, login, logout, addClient, addBudget, updateBudgetStatus, updateSettings,
      selectedBudgetId, viewBudget, selectedClientId, viewClient, updateClient, updateBudget,
      deleteBudget, deleteClient,
      layoutSettings, updateLayoutSettings,
      saveSettings, saveLayoutSettings
    }}>
      {!authLoading && children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

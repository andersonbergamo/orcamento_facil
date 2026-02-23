
import React from 'react';
import { useApp, AppProvider } from './context/AppContext';
import Dashboard from './pages/Dashboard';
import ClientList from './pages/ClientList';
import ClientForm from './pages/ClientForm';
import BudgetForm from './pages/BudgetForm';
import SettingsPage from './pages/Settings';
import BudgetDetails from './pages/BudgetDetails';
import BudgetPreview from './pages/BudgetPreview';
import BudgetList from './pages/BudgetList';
import ClientDetails from './pages/ClientDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import BudgetDesign from './pages/BudgetDesign';

const Router: React.FC = () => {
  const { currentView, isAuthenticated } = useApp();

  // Permitir login ou registro se não estiver autenticado
  if (!isAuthenticated) {
    if (currentView === 'register') return <Register />;
    return <Login />;
  }

  switch (currentView) {
    case 'login': return <Login />;
    case 'register': return <Register />;
    case 'dashboard': return <Dashboard />;
    case 'clients': return <ClientList />;
    case 'new-client': return <ClientForm />;
    case 'new-budget': return <BudgetForm />;
    case 'settings': return <SettingsPage />;
    case 'budget-details': return <BudgetDetails />;
    case 'budget-preview': return <BudgetPreview />;
    case 'budgets-list': return <BudgetList />;
    case 'client-details': return <ClientDetails />;
    case 'budget-design': return <BudgetDesign />;
    default: return <Dashboard />;
  }
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  );
};

export default App;

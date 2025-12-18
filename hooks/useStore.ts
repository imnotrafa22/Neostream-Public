
import { useState, useEffect } from 'react';
import { Account, Client, Subscription, ServiceDef, Reminder } from '../types';
import { DEFAULT_SERVICES } from '../components/ServiceBadge';

// Mock Data
const MOCK_ACCOUNTS: Account[] = [
  { id: 'acc1', service: 'Netflix', email: 'netflix1@gmail.com', password: 'pass', cost: 15, providerRenewalDate: new Date(Date.now() + 5 * 86400000).toISOString(), maxProfiles: 5, active: true },
];

const MOCK_CLIENTS: Client[] = [
  { id: 'cli1', name: 'Juan Perez', email: 'juan@gmail.com', phone: '5551234567', createdAt: new Date().toISOString() },
];

const MOCK_SUBS: Subscription[] = [
  { id: 'sub1', accountId: 'acc1', clientId: 'cli1', profileName: 'Perfil 1', startDate: new Date(Date.now() - 25 * 86400000).toISOString(), endDate: new Date(Date.now() + 5 * 86400000).toISOString(), durationMonths: 1, price: 4, isActive: true, paymentStatus: 'paid' },
];

const DEFAULT_LOGO = "https://i.ibb.co/309088y/b1633535-3738-4e35-9856-42284c4a307c.jpg";

export const useStore = () => {
  // Services
  const [services, setServices] = useState<ServiceDef[]>(() => {
    const saved = localStorage.getItem('sc_services');
    return saved ? JSON.parse(saved) : DEFAULT_SERVICES;
  });

  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('sc_accounts');
    return saved ? JSON.parse(saved) : MOCK_ACCOUNTS;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('sc_clients');
    return saved ? JSON.parse(saved) : MOCK_CLIENTS;
  });

  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    const saved = localStorage.getItem('sc_subscriptions');
    return saved ? JSON.parse(saved) : MOCK_SUBS;
  });

  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('sc_reminders');
    return saved ? JSON.parse(saved) : [];
  });

  // App Configuration
  const [logoUrl, setLogoUrl] = useState<string>(() => {
    return localStorage.getItem('neo_app_logo') || DEFAULT_LOGO;
  });

  useEffect(() => { localStorage.setItem('sc_services', JSON.stringify(services)); }, [services]);
  useEffect(() => { localStorage.setItem('sc_accounts', JSON.stringify(accounts)); }, [accounts]);
  useEffect(() => { localStorage.setItem('sc_clients', JSON.stringify(clients)); }, [clients]);
  useEffect(() => { localStorage.setItem('sc_subscriptions', JSON.stringify(subscriptions)); }, [subscriptions]);
  useEffect(() => { localStorage.setItem('sc_reminders', JSON.stringify(reminders)); }, [reminders]);
  useEffect(() => { localStorage.setItem('neo_app_logo', logoUrl); }, [logoUrl]);

  // Service Actions
  const addService = (service: ServiceDef) => {
    setServices(prev => [...prev, service]);
  };

  const updateService = (service: ServiceDef) => {
    setServices(prev => prev.map(s => s.id === service.id ? service : s));
  };

  const deleteService = (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
  };

  // Account Actions
  const addAccount = (acc: Omit<Account, 'id'>) => {
    setAccounts(prev => [{ ...acc, id: Date.now().toString() }, ...prev]);
  };

  const updateAccount = (acc: Account) => {
    setAccounts(prev => prev.map(a => a.id === acc.id ? acc : a));
  };

  const renewAccount = (accountId: string, months: number = 1) => {
    setAccounts(prev => prev.map(acc => {
      if (acc.id !== accountId) return acc;
      
      const current = new Date(acc.providerRenewalDate);
      const nextDate = new Date(current);
      nextDate.setMonth(nextDate.getMonth() + months);

      return {
        ...acc,
        providerRenewalDate: nextDate.toISOString().split('T')[0]
      };
    }));
  };

  // Client Actions
  const addClient = (client: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
      ...client,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    setClients(prev => [newClient, ...prev]);
  };

  const updateClient = (client: Client) => {
    setClients(prev => prev.map(c => c.id === client.id ? client : c));
  };

  // Subscription Actions
  const addSubscription = (subData: Omit<Subscription, 'id'>, clientData: Omit<Client, 'id'|'createdAt'> | null) => {
    let clientId = subData.clientId;
    
    // Create client if new
    if (clientData) {
      clientId = Date.now().toString();
      const newClient: Client = { ...clientData, id: clientId, createdAt: new Date().toISOString() };
      setClients(prev => [newClient, ...prev]);
    }

    const newSub: Subscription = {
      ...subData,
      clientId,
      id: Date.now().toString() + 's'
    };
    setSubscriptions(prev => [newSub, ...prev]);
  };

  const renewSubscription = (subId: string, months: number) => {
    setSubscriptions(prev => prev.map(s => {
      if (s.id !== subId) return s;
      const start = new Date();
      const end = new Date(start);
      end.setMonth(end.getMonth() + months);
      
      return {
        ...s,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        durationMonths: months,
        paymentStatus: 'paid',
        isActive: true
      };
    }));
  };

  const cancelSubscription = (subId: string) => {
    setSubscriptions(prev => prev.map(s => 
      s.id === subId 
        ? { ...s, isActive: false, endDate: new Date().toISOString() } 
        : s
    ));
  };

  const deleteSubscription = (subId: string) => {
      setSubscriptions(prev => prev.filter(s => s.id !== subId));
  }

  // Reminder Actions
  const addReminder = (reminder: Omit<Reminder, 'id'>) => {
    setReminders(prev => [{ ...reminder, id: Date.now().toString() }, ...prev]);
  };

  // System Actions
  const resetSystem = () => {
    localStorage.removeItem('sc_services');
    localStorage.removeItem('sc_accounts');
    localStorage.removeItem('sc_clients');
    localStorage.removeItem('sc_subscriptions');
    localStorage.removeItem('sc_reminders');
    // We do NOT clear 'neo_app_logo' to persist branding preference
    setServices(DEFAULT_SERVICES);
    setAccounts([]);
    setClients([]);
    setSubscriptions([]);
    setReminders([]);
  };

  const updateSystemLogo = (url: string) => {
    setLogoUrl(url);
  };

  return {
    services,
    addService,
    updateService,
    deleteService,
    accounts,
    clients,
    addClient,
    updateClient,
    subscriptions,
    reminders,
    addReminder,
    addAccount,
    updateAccount,
    renewAccount,
    addSubscription,
    renewSubscription,
    cancelSubscription,
    deleteSubscription,
    resetSystem,
    logoUrl,
    updateSystemLogo
  };
};

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

export const useBypass = () => {
  const [bypassEnabled, setBypassEnabled] = useState(false);
  const [whitelist, setWhitelist] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (typeof window !== 'undefined' && window.electron) {
      try {
        const enabled = await window.electron.getBypass();
        const list = await window.electron.getWhitelist();
        setBypassEnabled(enabled || false);
        setWhitelist(list || []);
      } catch (error) {
        console.error('Failed to load bypass data:', error);
      }
    }
  };

  const toggleBypass = async () => {
    const newState = !bypassEnabled;
    if (typeof window !== 'undefined' && window.electron) {
      await window.electron.setBypass(newState);
    }
    setBypassEnabled(newState);
    toast.info(newState ? '🛡️ Обход блокировок активирован' : '🔓 Обход блокировок отключен');
  };

  const addToWhitelist = async (domain: string) => {
    if (whitelist.includes(domain)) {
      toast.warning('Домен уже в белом списке');
      return;
    }
    const newList = [...whitelist, domain];
    if (typeof window !== 'undefined' && window.electron) {
      await window.electron.setWhitelist(newList);
    }
    setWhitelist(newList);
    toast.success(`✅ ${domain} добавлен в белый список`);
  };

  const removeFromWhitelist = async (domain: string) => {
    const newList = whitelist.filter(d => d !== domain);
    if (typeof window !== 'undefined' && window.electron) {
      await window.electron.setWhitelist(newList);
    }
    setWhitelist(newList);
    toast.info(`❌ ${domain} удален из белого списка`);
  };

  return {
    bypassEnabled,
    whitelist,
    toggleBypass,
    addToWhitelist,
    removeFromWhitelist,
  };
};
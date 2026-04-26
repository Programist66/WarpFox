import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';

interface Subscription {
  active: boolean;
  plan: string;
  expiryDate: string;
  features: string[];
}

interface SubscriptionContextType {
  subscription: Subscription | null;
  isLoading: boolean;
  checkFeature: (feature: string) => boolean;
  upgradePlan: (plan: string) => Promise<void>;
  cancelSubscription: () => Promise<void>;
}

export const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadSubscription();
    }
  }, [user]);

  const loadSubscription = async () => {
    if (!user) return;
    
    try {
      const sub = await window.electron.checkSubscription(user.id);
      setSubscription(sub);
    } catch (error) {
      console.error('Failed to load subscription:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkFeature = (feature: string): boolean => {
    if (!subscription) return false;
    
    // Бесплатные функции доступны всем
    const freeFeatures = ['browsing', 'history', 'bookmarks'];
    if (freeFeatures.includes(feature)) return true;
    
    // Премиум функции требуют активной подписки
    return subscription.active && subscription.features.includes(feature);
  };

  const upgradePlan = async (plan: string) => {
    if (!user) return;
    
    // Здесь будет интеграция с платежной системой
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + 1);
    
    const features = plan === 'Pro' 
      ? ['vpn', 'bypass', 'whitelist', 'priority-support']
      : ['vpn', 'bypass', 'whitelist', 'priority-support', 'corporate', 'audit'];
    
    const newSubscription = {
      active: true,
      plan,
      expiryDate: expiryDate.toISOString(),
      features,
    };
    
    await window.electron.setSubscription({
      userId: user.id,
      ...newSubscription,
    });
    
    setSubscription(newSubscription);
  };

  const cancelSubscription = async () => {
    if (!user || !subscription) return;
    
    await window.electron.setSubscription({
      userId: user.id,
      active: false,
      plan: 'Free',
      expiryDate: new Date().toISOString(),
      features: ['browsing', 'history', 'bookmarks'],
    });
    
    setSubscription({
      active: false,
      plan: 'Free',
      expiryDate: new Date().toISOString(),
      features: ['browsing', 'history', 'bookmarks'],
    });
  };

  const value = {
    subscription,
    isLoading,
    checkFeature,
    upgradePlan,
    cancelSubscription,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};
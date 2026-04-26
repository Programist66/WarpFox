import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

export interface VPNServer {
  id: string;
  name: string;
  location: string;
  url: string;
  host: string;
  port: number;
}

export const useVPN = () => {
  const [vpnEnabled, setVpnEnabled] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [servers, setServers] = useState<VPNServer[]>([]);
  const [currentServer, setCurrentServer] = useState<VPNServer | null>(null);

  useEffect(() => {
    loadServers();
    loadStatus();
  }, []);

  const loadServers = async () => {
    if (typeof window !== 'undefined' && window.electron) {
      try {
        const serverList = await window.electron.getVPNServers();
        setServers(serverList || []);
      } catch (error) {
        console.error('Failed to load VPN servers:', error);
      }
    }
  };

  const loadStatus = async () => {
    if (typeof window !== 'undefined' && window.electron) {
      try {
        const status = await window.electron.getVPNStatus();
        setVpnEnabled(status?.connected || false);
        setCurrentServer(status?.server || null);
      } catch (error) {
        console.error('Failed to load VPN status:', error);
      }
    }
  };

  const connectVPN = async (serverId?: string) => {
    setIsConnecting(true);
    try {
      if (typeof window !== 'undefined' && window.electron) {
        const result = await window.electron.connectVPN(serverId || servers[0]?.id);
        if (result.success) {
          setVpnEnabled(true);
          setCurrentServer(result.server);
          toast.success(`✅ VPN подключен: ${result.server.name}`);
        } else {
          toast.error('Ошибка подключения VPN');
        }
      }
    } catch (error) {
      toast.error('Ошибка подключения VPN');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectVPN = async () => {
    try {
      if (typeof window !== 'undefined' && window.electron) {
        await window.electron.disconnectVPN();
        setVpnEnabled(false);
        setCurrentServer(null);
        toast.info('VPN отключен');
      }
    } catch (error) {
      toast.error('Ошибка отключения VPN');
    }
  };

  const toggleVPN = async () => {
    if (vpnEnabled) {
      await disconnectVPN();
    } else {
      await connectVPN();
    }
  };

  return {
    vpnEnabled,
    isConnecting,
    servers,
    currentServer,
    connectVPN,
    disconnectVPN,
    toggleVPN,
    loadServers,
    loadStatus,
  };
};
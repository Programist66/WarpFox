import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, List, ListItem, ListItemIcon,
  ListItemText, Chip, Box, Typography, Button, CircularProgress,
  IconButton, Divider, Badge,
} from '@mui/material';
import {
  CheckCircle as ConnectedIcon,
  VpnKey as VPNIcon,
  Close as CloseIcon,
  SignalWifi4Bar as SignalIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useVPN, VPNServer } from '@/hooks/useVPN';
import { toast } from 'react-toastify';

interface VPNSelectorProps {
  open: boolean;
  onClose: () => void;
}

export default function VPNSelector({ open, onClose }: VPNSelectorProps) {
  const { vpnEnabled, isConnecting, servers, currentServer, connectVPN, disconnectVPN, loadServers } = useVPN();
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const handleConnect = async (server: VPNServer) => {
    setConnectingId(server.id);
    try {
      if (vpnEnabled && currentServer?.id === server.id) {
        await disconnectVPN();
      } else {
        await connectVPN(server.id);
      }
    } finally {
      setConnectingId(null);
    }
  };

  const handleRefresh = async () => {
    await loadServers();
    toast.info('Список серверов обновлен');
  };

  const getFlag = (server: VPNServer) => {
    // Извлекаем флаг из названия сервера
    const flagMap: Record<string, string> = {
      '🇷🇺': '🇷🇺',
      '🇫🇮': '🇫🇮',
      '🇹🇷': '🇹🇷',
      '🇵🇱': '🇵🇱',
      '🇺🇸': '🇺🇸',
    };
    
    for (const flag of Object.keys(flagMap)) {
      if (server.name.includes(flag)) {
        return flag;
      }
    }
    return '🌍';
  };

  const getServerIcon = (server: VPNServer) => {
    const countryIcons: Record<string, string> = {
      'Россия': '🇷🇺',
      'Финляндия': '🇫🇮',
      'Турция': '🇹🇷',
      'Польша': '🇵🇱',
      'США': '🇺🇸',
    };
    
    for (const [country, icon] of Object.entries(countryIcons)) {
      if (server.location.includes(country)) {
        return icon;
      }
    }
    return '🌍';
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="sm" 
      fullWidth 
      PaperProps={{ 
        sx: { 
          bgcolor: '#1a1a2e', 
          borderRadius: 3,
          border: '1px solid rgba(255,255,255,0.1)',
        } 
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        px: 2,
        py: 1.5,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <VPNIcon sx={{ color: vpnEnabled ? '#2ed573' : '#ff6b6b' }} />
          <Typography variant="h6" fontSize="1.1rem">VPN Сервера</Typography>
          {vpnEnabled && currentServer && (
            <Chip 
              size="small" 
              label={currentServer.name.split(' ')[0]} 
              color="success" 
              icon={<ConnectedIcon />}
              sx={{ ml: 1 }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <IconButton size="small" onClick={handleRefresh} disabled={isConnecting}>
            <RefreshIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ p: 0, maxHeight: 450 }}>
        {vpnEnabled && currentServer && (
          <Box sx={{ 
            p: 2, 
            bgcolor: 'rgba(46, 213, 115, 0.08)', 
            borderBottom: '1px solid rgba(255,255,255,0.05)',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ConnectedIcon fontSize="small" sx={{ color: '#2ed573' }} />
              <Typography variant="body2" color="success.main" fontWeight={500}>
                Подключено: {currentServer.name}
              </Typography>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              {currentServer.location} • {currentServer.host}:{currentServer.port}
            </Typography>
          </Box>
        )}
        
        <List sx={{ p: 1 }}>
          {servers.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <CircularProgress size={32} sx={{ color: '#ff6b6b' }} />
              <Typography color="text.secondary" sx={{ mt: 2 }}>Загрузка серверов...</Typography>
            </Box>
          ) : (
            servers.map((server) => {
              const isConnected = vpnEnabled && currentServer?.id === server.id;
              const isConnectingToThis = connectingId === server.id || (isConnecting && !connectingId);
              
              return (
                <ListItem
                  key={server.id}
                  onClick={() => !isConnectingToThis && handleConnect(server)}
                  sx={{
                    borderRadius: 2,
                    mb: 1,
                    bgcolor: isConnected ? 'rgba(46, 213, 115, 0.08)' : 'rgba(255,255,255,0.03)',
                    border: isConnected ? '1px solid rgba(46, 213, 115, 0.3)' : '1px solid transparent',
                    cursor: isConnectingToThis ? 'wait' : 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': { 
                      bgcolor: isConnected ? 'rgba(46, 213, 115, 0.12)' : 'rgba(255,255,255,0.06)',
                    },
                  }}
                  secondaryAction={
                    isConnectingToThis ? (
                      <CircularProgress size={20} sx={{ color: '#ff6b6b' }} />
                    ) : (
                      <Button
                        size="small"
                        variant={isConnected ? 'outlined' : 'contained'}
                        color={isConnected ? 'error' : 'primary'}
                        onClick={(e) => { e.stopPropagation(); handleConnect(server); }}
                        sx={{ 
                          minWidth: 90,
                          fontSize: '0.75rem',
                          ...(isConnected ? {} : { bgcolor: '#ff6b6b', '&:hover': { bgcolor: '#ff4757' } })
                        }}
                      >
                        {isConnected ? 'Отключить' : 'Подключить'}
                      </Button>
                    )
                  }
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <Badge
                      invisible={!isConnected}
                      variant="dot"
                      sx={{ '& .MuiBadge-badge': { bgcolor: '#2ed573' } }}
                    >
                      <Typography fontSize={28}>
                        {getServerIcon(server)}
                      </Typography>
                    </Badge>
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {server.name}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                        <Chip 
                          size="small" 
                          label={server.location} 
                          sx={{ fontSize: '0.65rem', height: 20 }} 
                        />
                        <Chip 
                          size="small" 
                          label={`${server.host}:${server.port}`} 
                          variant="outlined" 
                          sx={{ fontSize: '0.65rem', height: 20 }} 
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto' }}>
                          <SignalIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
              );
            })
          )}
        </List>
      </DialogContent>
      
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
      <Box sx={{ 
        p: 2, 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        bgcolor: 'rgba(0,0,0,0.2)',
      }}>
        <Typography variant="caption" color="text.secondary">
          🔒 VLESS Reality • Защита от DPI
        </Typography>
        {vpnEnabled && (
          <Button 
            size="small" 
            color="error" 
            variant="outlined" 
            onClick={disconnectVPN}
            sx={{ fontSize: '0.75rem' }}
          >
            Отключить VPN
          </Button>
        )}
      </Box>
    </Dialog>
  );
}
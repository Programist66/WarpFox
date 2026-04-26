import React from 'react';
import {
  Box,
  IconButton,
  Typography,
  useTheme,
  alpha,
  Tooltip,
} from '@mui/material';
import {
  Close as CloseIcon,
  Minimize as MinimizeIcon,
  CropSquare as MaximizeIcon,
  FilterNone as UnmaximizeIcon,
  ArrowBack as BackIcon,
  ArrowForward as ForwardIcon,
  Refresh as RefreshIcon,
  Home as HomeIcon,
  Lock as LockIcon,
  Shield as ShieldIcon,
  VpnKey as VpnIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/router';

interface TitleBarProps {
  onNavigate?: (direction: 'back' | 'forward' | 'refresh' | 'home') => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
  isLoading?: boolean;
  url?: string;
}

export default function TitleBar({ 
  onNavigate, 
  canGoBack = false, 
  canGoForward = false,
  isLoading = false,
  url = '',
}: TitleBarProps) {
  const router = useRouter();
  const theme = useTheme();
  const [isMaximized, setIsMaximized] = React.useState(false);
  
  const isMac = typeof window !== 'undefined' && 
    window.navigator.platform?.toUpperCase().indexOf('MAC') >= 0;
  const isBrowserPage = router.pathname === '/browser';

  const handleMinimize = () => {
    if (typeof window !== 'undefined' && window.electron) {
      window.electron.minimize();
    }
  };

  const handleMaximize = async () => {
    if (typeof window !== 'undefined' && window.electron) {
      await window.electron.maximize();
      setIsMaximized(!isMaximized);
    }
  };

  const handleClose = () => {
    if (typeof window !== 'undefined' && window.electron) {
      window.electron.close();
    }
  };

  const handleHomeClick = () => {
    if (isBrowserPage && onNavigate) {
      onNavigate('home');
    } else {
      router.push('/');
    }
  };

  const getDomain = (url: string) => {
    try {
      const hostname = new URL(url).hostname;
      return hostname.replace('www.', '');
    } catch {
      return url;
    }
  };

  return (
    <Box
      sx={{
        height: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        bgcolor: alpha(theme.palette.background.default, 0.95),
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
        userSelect: 'none',
        px: 1,
      }}
      className="titlebar-drag"
    >
      {/* Left Section - Window Controls on macOS */}
      {isMac && (
        <Box sx={{ display: 'flex', alignItems: 'center', width: 80 }} className="titlebar-no-drag">
          <IconButton
            size="small"
            onClick={handleClose}
            sx={{
              width: 12,
              height: 12,
              m: 0.5,
              bgcolor: '#ff5f56',
              '&:hover': { bgcolor: '#ff5f56' },
            }}
          />
          <IconButton
            size="small"
            onClick={handleMinimize}
            sx={{
              width: 12,
              height: 12,
              m: 0.5,
              bgcolor: '#ffbd2e',
              '&:hover': { bgcolor: '#ffbd2e' },
            }}
          />
          <IconButton
            size="small"
            onClick={handleMaximize}
            sx={{
              width: 12,
              height: 12,
              m: 0.5,
              bgcolor: '#28c940',
              '&:hover': { bgcolor: '#28c940' },
            }}
          />
        </Box>
      )}

      {/* Center Section - Navigation */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          gap: 0.5,
        }}
      >
        {isBrowserPage && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
            className="titlebar-no-drag"
          >
            <Tooltip title="Назад">
              <span>
                <IconButton
                  size="small"
                  onClick={() => onNavigate?.('back')}
                  disabled={!canGoBack}
                  sx={{
                    '&.Mui-disabled': {
                      opacity: 0.3,
                    },
                  }}
                >
                  <BackIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            
            <Tooltip title="Вперед">
              <span>
                <IconButton
                  size="small"
                  onClick={() => onNavigate?.('forward')}
                  disabled={!canGoForward}
                  sx={{
                    '&.Mui-disabled': {
                      opacity: 0.3,
                    },
                  }}
                >
                  <ForwardIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            
            <Tooltip title="Обновить">
              <IconButton
                size="small"
                onClick={() => onNavigate?.('refresh')}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Домой">
              <IconButton size="small" onClick={handleHomeClick}>
                <HomeIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        )}

        {/* URL Bar Display */}
        {isBrowserPage && url && (
          <Box
            sx={{
              flex: 1,
              maxWidth: 600,
              mx: 2,
            }}
            className="titlebar-no-drag"
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: alpha(theme.palette.background.paper, 0.5),
                borderRadius: 30,
                px: 2,
                py: 0.5,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              {url.startsWith('https') ? (
                <LockIcon sx={{ fontSize: 14, color: 'success.main', mr: 1 }} />
              ) : (
                <ShieldIcon sx={{ fontSize: 14, color: 'text.secondary', mr: 1 }} />
              )}
              <Typography
                variant="body2"
                sx={{
                  flex: 1,
                  color: 'text.primary',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {getDomain(url)}
              </Typography>
            </Box>
          </Box>
        )}

        {/* Logo on non-browser pages */}
        {!isBrowserPage && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #ff6b6b 0%, #74b9ff 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                cursor: 'pointer',
              }}
              onClick={handleHomeClick}
            >
              WarpFox
            </Typography>
          </Box>
        )}
      </Box>

      {/* Right Section - Window Controls (Windows/Linux) */}
      {!isMac && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
          }}
          className="titlebar-no-drag"
        >
          <IconButton size="small" onClick={handleMinimize}>
            <MinimizeIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={handleMaximize}>
            {isMaximized ? (
              <UnmaximizeIcon fontSize="small" />
            ) : (
              <MaximizeIcon fontSize="small" />
            )}
          </IconButton>
          <IconButton
            size="small"
            onClick={handleClose}
            sx={{
              '&:hover': {
                bgcolor: 'error.main',
                color: 'white',
              },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}
    </Box>
  );
}
import React, { useState, useEffect, useRef } from 'react';
import {
  Box, Container, TextField, IconButton, Paper, Typography, Grid,
  Card, CardContent, Avatar, Chip, InputAdornment, Tooltip,
  Menu, MenuItem, ListItemIcon, Divider, CircularProgress, alpha,
} from '@mui/material';
import {
  Search as SearchIcon, Mic as MicIcon, CameraAlt as LensIcon,
  History as HistoryIcon, Settings as SettingsIcon, Security as SecurityIcon,
  Speed as SpeedIcon, Shield as ShieldIcon, Language as LanguageIcon,
  TrendingUp as TrendingIcon, Videocam as VideoIcon, Image as ImageIcon,
  MoreVert as MoreVertIcon, Public as PublicIcon, VpnKey as VpnIcon,
  Visibility as VisibilityIcon, VisibilityOff as VisibilityOffIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import dynamic from 'next/dynamic';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useBypass } from '@/hooks/useBypass';
import { useVPN } from '@/hooks/useVPN';

const ParticleBackground = dynamic(() => import('@/components/ParticleBackground'), { ssr: false });

const MotionBox = motion(Box);
const MotionPaper = motion(Paper);
const MotionCard = motion(Card);

interface SearchItem {
  id?: number; title?: string; url?: string; type?: string;
  query?: string; visitCount?: number;
}

interface QuickLink {
  name: string; url: string; icon: JSX.Element; color: string;
}

const quickLinks: QuickLink[] = [
  { name: 'YouTube', url: 'https://youtube.com', icon: <VideoIcon />, color: '#FF0000' },
  { name: 'Google', url: 'https://google.com', icon: <LanguageIcon />, color: '#4285F4' },
  { name: 'GitHub', url: 'https://github.com', icon: <PublicIcon />, color: '#ffffff' },
  { name: 'Wikipedia', url: 'https://wikipedia.org', icon: <LanguageIcon />, color: '#000000' },
  { name: 'Reddit', url: 'https://reddit.com', icon: <PublicIcon />, color: '#FF4500' },
  { name: 'Twitter', url: 'https://twitter.com', icon: <PublicIcon />, color: '#1DA1F2' },
  { name: 'Instagram', url: 'https://instagram.com', icon: <ImageIcon />, color: '#E4405F' },
  { name: 'Twitch', url: 'https://twitch.tv', icon: <VideoIcon />, color: '#9146FF' },
];

const trendingSites = [
  { name: 'ChatGPT', url: 'https://chat.openai.com', description: 'AI Assistant', icon: '🤖' },
  { name: 'Netflix', url: 'https://netflix.com', description: 'Streaming Service', icon: '🎬' },
  { name: 'Amazon', url: 'https://amazon.com', description: 'Online Shopping', icon: '🛒' },
  { name: 'Spotify', url: 'https://spotify.com', description: 'Music Streaming', icon: '🎵' },
];

export default function HomePage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { subscription } = useSubscription();
  const { bypassEnabled, toggleBypass, whitelist } = useBypass();
  const { vpnEnabled, connectVPN, disconnectVPN } = useVPN();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<SearchItem[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [vpnAnchorEl, setVpnAnchorEl] = useState<null | HTMLElement>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showParticles] = useState(true);
  
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    loadRecentSearches();
  }, []);

  const loadRecentSearches = async () => {
    try {
      if (typeof window !== 'undefined' && window.electron) {
        const history = await window.electron.getHistory({ limit: 10 });
        const searches = (history || []).filter((item: any) => item.type === 'search').slice(0, 5);
        setRecentSearches(searches);
      }
    } catch (error) {
      setRecentSearches([]);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`;
    if (typeof window !== 'undefined' && window.electron) {
      await window.electron.saveHistory({ title: `Search: ${searchQuery}`, url: searchUrl, type: 'search', query: searchQuery });
    }
    router.push(`/browser?url=${encodeURIComponent(searchUrl)}`);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (value.length > 2) {
      searchTimeoutRef.current = setTimeout(() => fetchSuggestions(value), 300);
    } else {
      setSuggestions([]);
    }
  };

  const fetchSuggestions = async (query: string) => {
    try {
      const response = await fetch(`https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(query)}`);
      const data = await response.json();
      setSuggestions(data[1] || []);
    } catch (error) {}
  };

  const handleKeyPress = (e: React.KeyboardEvent) => { if (e.key === 'Enter') handleSearch(); };
  const handleQuickLinkClick = async (link: QuickLink) => {
    if (window.electron) await window.electron.saveHistory({ title: link.name, url: link.url, type: 'navigation' });
    router.push(`/browser?url=${encodeURIComponent(link.url)}`);
  };

  const handleVPNAction = async (action: string) => {
    const hasVpnFeature = subscription?.active && subscription?.features?.includes('vpn');
    if (!hasVpnFeature) { toast.warning('VPN доступен только с премиум подпиской'); router.push('/subscription'); return; }
    setVpnAnchorEl(null);
    if (action === 'toggle') {
      setIsConnecting(true);
      try {
        if (vpnEnabled) { await disconnectVPN(); toast.success('VPN отключен'); }
        else { await connectVPN(); toast.success('VPN подключен'); }
      } catch (error) { toast.error('Ошибка VPN'); }
      finally { setIsConnecting(false); }
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)', position: 'relative', overflow: 'auto' }}>
      {showParticles && <ParticleBackground />}
      
      <Box sx={{ position: 'absolute', top: 20, right: 20, display: 'flex', gap: 1, zIndex: 10 }}>
        <Tooltip title={vpnEnabled ? 'VPN активен' : 'VPN отключен'}>
          <IconButton onClick={(e) => setVpnAnchorEl(e.currentTarget)} sx={{ bgcolor: vpnEnabled ? 'success.main' : 'rgba(255,255,255,0.05)' }}>
            {isConnecting ? <CircularProgress size={24} /> : <VpnIcon />}
          </IconButton>
        </Tooltip>
        <Tooltip title={bypassEnabled ? 'Обход активен' : 'Обход отключен'}>
          <IconButton onClick={toggleBypass} sx={{ bgcolor: bypassEnabled ? 'warning.main' : 'rgba(255,255,255,0.05)' }}><ShieldIcon /></IconButton>
        </Tooltip>
        <Tooltip title="Настройки">
          <IconButton onClick={() => router.push('/settings')} sx={{ bgcolor: 'rgba(255,255,255,0.05)' }}><SettingsIcon /></IconButton>
        </Tooltip>
        {isAuthenticated ? (
          <Avatar src={user?.avatar} sx={{ cursor: 'pointer', border: '2px solid', borderColor: subscription?.active ? 'success.main' : 'primary.main' }} onClick={() => router.push('/profile')}>
            {user?.name?.[0] || 'U'}
          </Avatar>
        ) : (
          <Chip label="Войти" onClick={() => router.push('/auth/login')} color="primary" variant="filled" sx={{ fontWeight: 600 }} />
        )}
      </Box>

      <Menu anchorEl={vpnAnchorEl} open={Boolean(vpnAnchorEl)} onClose={() => setVpnAnchorEl(null)} PaperProps={{ sx: { mt: 1.5, minWidth: 200, bgcolor: '#1a1a2e' } }}>
        <MenuItem onClick={() => handleVPNAction('toggle')}>
          <ListItemIcon>{vpnEnabled ? <VisibilityOffIcon /> : <VisibilityIcon />}</ListItemIcon>
          {vpnEnabled ? 'Отключить VPN' : 'Включить VPN'}
        </MenuItem>
        <MenuItem onClick={() => { router.push('/settings/vpn'); setVpnAnchorEl(null); }}>
          <ListItemIcon><SettingsIcon /></ListItemIcon>
          Настройки VPN
        </MenuItem>
      </Menu>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <MotionBox initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          
          <MotionBox initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }} sx={{ mb: 4, textAlign: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ width: 70, height: 70, borderRadius: '18px', background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(255,107,107,0.3)' }}>
                <Typography variant="h3" sx={{ fontWeight: 900, color: 'white' }}>🦊</Typography>
              </Box>
              <Typography variant="h2" sx={{ fontWeight: 900, background: 'linear-gradient(135deg, #ff6b6b 0%, #74b9ff 100%)', backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                WarpFox
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ color: 'text.secondary', mt: 1, letterSpacing: 4, fontWeight: 300 }}>
              NEXT GENERATION BROWSER
            </Typography>
          </MotionBox>

          <MotionPaper initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            elevation={isSearchFocused ? 8 : 2}
            sx={{ width: '100%', maxWidth: 650, borderRadius: isSearchFocused ? 4 : 50, transition: 'all 0.3s', border: isSearchFocused ? '2px solid' : '1px solid', borderColor: isSearchFocused ? 'primary.main' : 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <TextField
              fullWidth placeholder="Поиск в интернете или введите URL..." value={searchQuery}
              onChange={handleSearchChange} onKeyPress={handleKeyPress} onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)} inputRef={searchInputRef}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: 'primary.main' }} /></InputAdornment>,
                endAdornment: <InputAdornment position="end">
                  <Tooltip title="Голосовой поиск"><IconButton edge="end"><MicIcon /></IconButton></Tooltip>
                  <Tooltip title="Поиск по картинке"><IconButton edge="end"><LensIcon /></IconButton></Tooltip>
                </InputAdornment>,
                sx: { fontSize: '1.1rem', py: 0.5 },
              }}
            />
            <AnimatePresence>
              {isSearchFocused && (suggestions.length > 0 || recentSearches.length > 0) && (
                <MotionBox initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} sx={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  {searchQuery && suggestions.length > 0 && (
                    <Box sx={{ p: 1 }}>
                      {suggestions.map((s, i) => (
                        <MenuItem key={i} onClick={() => { setSearchQuery(s); handleSearch(); }} sx={{ borderRadius: 2 }}>
                          <SearchIcon sx={{ mr: 2, fontSize: 18 }} />{s}
                        </MenuItem>
                      ))}
                    </Box>
                  )}
                  {!searchQuery && recentSearches.length > 0 && (
                    <Box sx={{ p: 1 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ px: 2, py: 1 }}>Недавние поиски</Typography>
                      {recentSearches.map((s, i) => (
                        <MenuItem key={i} onClick={() => { setSearchQuery(s.query || ''); handleSearch(); }} sx={{ borderRadius: 2 }}>
                          <HistoryIcon sx={{ mr: 2, fontSize: 18 }} />{s.query || s.title}
                        </MenuItem>
                      ))}
                    </Box>
                  )}
                </MotionBox>
              )}
            </AnimatePresence>
          </MotionPaper>

          <MotionBox initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} sx={{ mt: 4, width: '100%' }}>
            <Grid container spacing={2} justifyContent="center">
              {quickLinks.slice(0, 8).map((link, i) => (
                <Grid item key={i}>
                  <Card onClick={() => handleQuickLinkClick(link)} sx={{ width: 90, height: 90, cursor: 'pointer', background: `linear-gradient(135deg, ${alpha(link.color, 0.1)} 0%, ${alpha(link.color, 0.05)} 100%)`, '&:hover': { transform: 'translateY(-8px)', boxShadow: `0 20px 40px ${alpha(link.color, 0.3)}` } }}>
                    <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', p: 1.5 }}>
                      <Box sx={{ width: 40, height: 40, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: alpha(link.color, 0.2), color: link.color, mb: 1 }}>{link.icon}</Box>
                      <Typography variant="caption">{link.name}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
              <Grid item>
                <Card onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ width: 90, height: 90, cursor: 'pointer', background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)', '&:hover': { transform: 'translateY(-8px)' } }}>
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <MoreVertIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                    <Typography variant="caption" color="text.secondary">Ещё</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </MotionBox>

          <MotionBox initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} sx={{ mt: 6, width: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <TrendingIcon sx={{ color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>В тренде</Typography>
            </Box>
            <Grid container spacing={2}>
              {trendingSites.map((site, i) => (
                <Grid item xs={12} sm={6} md={3} key={i}>
                  <MotionCard whileHover={{ scale: 1.02 }} onClick={() => router.push(`/browser?url=${encodeURIComponent(site.url)}`)}
                    sx={{ cursor: 'pointer', background: 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)' }}>
                    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h4">{site.icon}</Typography>
                      <Box><Typography variant="subtitle1" fontWeight={600}>{site.name}</Typography><Typography variant="caption" color="text.secondary">{site.description}</Typography></Box>
                    </CardContent>
                  </MotionCard>
                </Grid>
              ))}
            </Grid>
          </MotionBox>

          <MotionBox initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
            sx={{ mt: 6, display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Chip icon={<ShieldIcon />} label={bypassEnabled ? 'Обход активен' : 'Обход отключен'} color={bypassEnabled ? 'warning' : 'default'} variant="outlined" />
            <Chip icon={<VpnIcon />} label={vpnEnabled ? 'VPN активен' : 'VPN отключен'} color={vpnEnabled ? 'success' : 'default'} variant="outlined" />
            <Chip icon={<SecurityIcon />} label={`Белый список: ${whitelist?.length || 0}`} variant="outlined" />
            {subscription?.active && <Chip icon={<SpeedIcon />} label={`${subscription.plan} план`} color="secondary" variant="filled" />}
          </MotionBox>
        </MotionBox>
      </Container>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} PaperProps={{ sx: { mt: 1.5, minWidth: 200, bgcolor: '#1a1a2e' } }}>
        <MenuItem onClick={() => { router.push('/history'); setAnchorEl(null); }}><ListItemIcon><HistoryIcon /></ListItemIcon>История</MenuItem>
        <MenuItem onClick={() => { router.push('/downloads'); setAnchorEl(null); }}><ListItemIcon><DownloadIcon /></ListItemIcon>Загрузки</MenuItem>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <MenuItem onClick={() => { router.push('/settings'); setAnchorEl(null); }}><ListItemIcon><SettingsIcon /></ListItemIcon>Настройки</MenuItem>
      </Menu>
    </Box>
  );
}
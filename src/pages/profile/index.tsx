import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Avatar,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Switch,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tab,
  Tabs,
  Badge,
  LinearProgress,
  Tooltip,
} from '@mui/material';
import {
  Person,
  Email,
  CalendarToday,
  Edit,
  Save,
  Cancel,
  Security,
  Notifications,
  Palette,
  Language,
  CloudUpload,
  Download,
  History,
  Bookmark,
  Extension,
  VpnKey,
  Shield,
  Delete,
  Logout,
  PhotoCamera,
  CheckCircle,
  Error,
  Warning,
  Info,
  Star,
  Diamond,
  WorkspacePremium,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';

const MotionPaper = motion(Paper);
const MotionCard = motion(Card);

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const { subscription, checkFeature, upgradePlan } = useSubscription();
  
  const [tabValue, setTabValue] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    avatar: user?.avatar || '',
  });
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [notifications, setNotifications] = useState({
    desktop: true,
    sound: false,
    updates: true,
    security: true,
  });
  const [appearance, setAppearance] = useState({
    theme: 'dark',
    animations: true,
    blur: true,
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated]);

  const handleSaveProfile = async () => {
    try {
      await updateProfile(editedProfile);
      setIsEditing(false);
      toast.success('Профиль обновлен');
    } catch (error) {
      toast.error('Ошибка обновления профиля');
    }
  };

  const handleLogout = async () => {
    await logout();
    await window.electron.clearSession();
    router.push('/auth/login');
    toast.success('Вы вышли из аккаунта');
  };

  const handleDeleteAccount = async () => {
    // Implement account deletion
    toast.warning('Функция будет доступна после подключения бэкенда');
    setIsDeleteDialogOpen(false);
  };

  const handleUpgradePlan = async (plan: string) => {
    try {
      await upgradePlan(plan);
      toast.success(`План ${plan} активирован!`);
    } catch (error) {
      toast.error('Ошибка обновления подписки');
    }
  };

  const plans = [
    {
      name: 'Free',
      price: '0₽',
      icon: <Star />,
      color: 'default',
      features: [
        'Базовый браузинг',
        'История и закладки',
        'До 5 устройств',
        'Базовая поддержка',
      ],
    },
    {
      name: 'Pro',
      price: '499₽/мес',
      icon: <WorkspacePremium />,
      color: 'primary',
      features: [
        'Все функции Free',
        'Встроенный VPN',
        'Обход блокировок',
        'Расширенные настройки',
        'Приоритетная поддержка',
        'Белые списки',
      ],
      popular: true,
    },
    {
      name: 'Enterprise',
      price: '1999₽/мес',
      icon: <Diamond />,
      color: 'secondary',
      features: [
        'Все функции Pro',
        'Корпоративный VPN',
        'Централизованное управление',
        'Аудит безопасности',
        'SLA 99.9%',
        'Выделенный менеджер',
      ],
    },
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)',
        pt: 4,
        pb: 8,
      }}
    >
      <Container maxWidth="lg">
        {/* Profile Header */}
        <MotionPaper
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          sx={{
            p: 4,
            mb: 3,
            borderRadius: 4,
            background: 'linear-gradient(135deg, rgba(255, 107, 107, 0.1) 0%, rgba(116, 185, 255, 0.1) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={
                isEditing && (
                  <IconButton
                    size="small"
                    sx={{
                      bgcolor: 'primary.main',
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                  >
                    <PhotoCamera sx={{ fontSize: 16 }} />
                  </IconButton>
                )
              }
            >
              <Avatar
                src={user?.avatar}
                sx={{
                  width: 120,
                  height: 120,
                  border: '4px solid',
                  borderColor: subscription?.active ? 'success.main' : 'primary.main',
                }}
              >
                {user?.name?.[0] || 'U'}
              </Avatar>
            </Badge>
            
            <Box sx={{ flex: 1 }}>
              {isEditing ? (
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <TextField
                    label="Имя"
                    value={editedProfile.name}
                    onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                    size="small"
                  />
                  <TextField
                    label="Email"
                    value={editedProfile.email}
                    onChange={(e) => setEditedProfile({ ...editedProfile, email: e.target.value })}
                    size="small"
                  />
                  <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={handleSaveProfile}
                  >
                    Сохранить
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Cancel />}
                    onClick={() => setIsEditing(false)}
                  >
                    Отмена
                  </Button>
                </Box>
              ) : (
                <>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                    <Typography variant="h4" fontWeight={700}>
                      {user?.name || 'Пользователь'}
                    </Typography>
                    {subscription?.active && (
                      <Chip
                        label={subscription.plan}
                        color={subscription.plan === 'Pro' ? 'primary' : 'secondary'}
                        size="small"
                      />
                    )}
                    <IconButton onClick={() => setIsEditing(true)}>
                      <Edit />
                    </IconButton>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 3, color: 'text.secondary' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Email fontSize="small" />
                      <Typography>{user?.email}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CalendarToday fontSize="small" />
                      <Typography>
                        Участник с {user?.createdAt || '2024'}
                      </Typography>
                    </Box>
                  </Box>
                </>
              )}
            </Box>

            <Box>
              <Button
                variant="outlined"
                color="error"
                startIcon={<Logout />}
                onClick={() => setIsLogoutDialogOpen(true)}
              >
                Выйти
              </Button>
            </Box>
          </Box>
        </MotionPaper>

        {/* Tabs */}
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Tabs
            value={tabValue}
            onChange={(_, v) => setTabValue(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              bgcolor: 'background.paper',
            }}
          >
            <Tab icon={<Person />} label="Профиль" />
            <Tab icon={<WorkspacePremium />} label="Подписка" />
            <Tab icon={<Security />} label="Безопасность" />
            <Tab icon={<Notifications />} label="Уведомления" />
            <Tab icon={<Palette />} label="Оформление" />
            <Tab icon={<CloudUpload />} label="Синхронизация" />
          </Tabs>

          <Box sx={{ p: 3, bgcolor: 'background.paper' }}>
            {/* Profile Tab */}
            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Статистика использования
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemIcon>
                        <History />
                      </ListItemIcon>
                      <ListItemText 
                        primary="История просмотров" 
                        secondary="1,234 записи" 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <Bookmark />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Закладки" 
                        secondary="56 сохранено" 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <Download />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Загрузки" 
                        secondary="23 файла" 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <Extension />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Расширения" 
                        secondary="3 установлено" 
                      />
                    </ListItem>
                  </List>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Последняя активность
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemText
                        primary="Вход в систему"
                        secondary="Сегодня, 10:30"
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="Добавлена закладка"
                        secondary="Вчера, 15:45"
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="Использован VPN"
                        secondary="Вчера, 12:00"
                      />
                    </ListItem>
                  </List>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Subscription Tab */}
            <TabPanel value={tabValue} index={1}>
              {subscription?.active ? (
                <Alert severity="success" sx={{ mb: 3 }}>
                  У вас активна подписка {subscription.plan} до {subscription.expiryDate}
                </Alert>
              ) : (
                <Alert severity="info" sx={{ mb: 3 }}>
                  У вас бесплатный план. Обновите подписку для доступа к премиум функциям.
                </Alert>
              )}

              <Grid container spacing={3}>
                {plans.map((plan) => (
                  <Grid item xs={12} md={4} key={plan.name}>
                    <MotionCard
                      whileHover={{ y: -8 }}
                      sx={{
                        height: '100%',
                        position: 'relative',
                        border: plan.popular ? '2px solid' : '1px solid',
                        borderColor: plan.popular ? 'primary.main' : 'divider',
                      }}
                    >
                      {plan.popular && (
                        <Chip
                          label="Популярный"
                          color="primary"
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: -12,
                            right: 20,
                          }}
                        />
                      )}
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                          <Avatar
                            sx={{
                              bgcolor: `${plan.color}.main`,
                              width: 40,
                              height: 40,
                            }}
                          >
                            {plan.icon}
                          </Avatar>
                          <Box>
                            <Typography variant="h6">{plan.name}</Typography>
                            <Typography variant="h5" color={`${plan.color}.main`}>
                              {plan.price}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <List dense>
                          {plan.features.map((feature, idx) => (
                            <ListItem key={idx}>
                              <ListItemIcon sx={{ minWidth: 32 }}>
                                <CheckCircle color="success" fontSize="small" />
                              </ListItemIcon>
                              <ListItemText primary={feature} />
                            </ListItem>
                          ))}
                        </List>
                        
                        <Button
                          fullWidth
                          variant={plan.popular ? 'contained' : 'outlined'}
                          color={plan.color as any}
                          onClick={() => handleUpgradePlan(plan.name)}
                          disabled={subscription?.plan === plan.name}
                          sx={{ mt: 2 }}
                        >
                          {subscription?.plan === plan.name ? 'Текущий план' : 'Выбрать'}
                        </Button>
                      </CardContent>
                    </MotionCard>
                  </Grid>
                ))}
              </Grid>
            </TabPanel>

            {/* Security Tab */}
            <TabPanel value={tabValue} index={2}>
              <Typography variant="h6" gutterBottom>
                Настройки безопасности
              </Typography>
              
              <List>
                <ListItem>
                  <ListItemIcon>
                    <VpnKey />
                  </ListItemIcon>
                  <ListItemText
                    primary="Двухфакторная аутентификация"
                    secondary="Повышенная защита аккаунта"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked={false} />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemIcon>
                    <Shield />
                  </ListItemIcon>
                  <ListItemText
                    primary="Блокировка трекеров"
                    secondary="Защита от отслеживания"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked={true} />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemIcon>
                    <Language />
                  </ListItemIcon>
                  <ListItemText
                    primary="HTTPS Everywhere"
                    secondary="Принудительное использование HTTPS"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked={true} />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>

              <Divider sx={{ my: 3 }} />

              <Typography variant="h6" gutterBottom color="error">
                Опасная зона
              </Typography>
              
              <Button
                variant="outlined"
                color="error"
                startIcon={<Delete />}
                onClick={() => setIsDeleteDialogOpen(true)}
                sx={{ mr: 2 }}
              >
                Удалить аккаунт
              </Button>
              
              <Button
                variant="outlined"
                color="warning"
                startIcon={<Logout />}
                onClick={() => setIsLogoutDialogOpen(true)}
              >
                Выйти из всех устройств
              </Button>
            </TabPanel>

            {/* Notifications Tab */}
            <TabPanel value={tabValue} index={3}>
              <Typography variant="h6" gutterBottom>
                Настройки уведомлений
              </Typography>
              
              <List>
                <ListItem>
                  <ListItemText
                    primary="Уведомления на рабочем столе"
                    secondary="Показывать уведомления при загрузках и обновлениях"
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.desktop}
                      onChange={(e) => 
                        setNotifications({ ...notifications, desktop: e.target.checked })
                      }
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary="Звуковые уведомления"
                    secondary="Воспроизводить звук при событиях"
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.sound}
                      onChange={(e) => 
                        setNotifications({ ...notifications, sound: e.target.checked })
                      }
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary="Обновления браузера"
                    secondary="Уведомлять о новых версиях"
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.updates}
                      onChange={(e) => 
                        setNotifications({ ...notifications, updates: e.target.checked })
                      }
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary="Уведомления безопасности"
                    secondary="Критические предупреждения"
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={notifications.security}
                      onChange={(e) => 
                        setNotifications({ ...notifications, security: e.target.checked })
                      }
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>
            </TabPanel>

            {/* Appearance Tab */}
            <TabPanel value={tabValue} index={4}>
              <Typography variant="h6" gutterBottom>
                Оформление интерфейса
              </Typography>
              
              <List>
                <ListItem>
                  <ListItemText
                    primary="Тема"
                    secondary="Выберите цветовую схему"
                  />
                  <ListItemSecondaryAction>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Chip
                        label="Темная"
                        variant={appearance.theme === 'dark' ? 'filled' : 'outlined'}
                        onClick={() => setAppearance({ ...appearance, theme: 'dark' })}
                      />
                      <Chip
                        label="Светлая"
                        variant={appearance.theme === 'light' ? 'filled' : 'outlined'}
                        onClick={() => setAppearance({ ...appearance, theme: 'light' })}
                      />
                      <Chip
                        label="Системная"
                        variant={appearance.theme === 'system' ? 'filled' : 'outlined'}
                        onClick={() => setAppearance({ ...appearance, theme: 'system' })}
                      />
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary="Анимации"
                    secondary="Плавные переходы и эффекты"
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={appearance.animations}
                      onChange={(e) => 
                        setAppearance({ ...appearance, animations: e.target.checked })
                      }
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary="Размытие фона"
                    secondary="Эффект стекла для панелей"
                  />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={appearance.blur}
                      onChange={(e) => 
                        setAppearance({ ...appearance, blur: e.target.checked })
                      }
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>
            </TabPanel>

            {/* Sync Tab */}
            <TabPanel value={tabValue} index={5}>
              <Typography variant="h6" gutterBottom>
                Синхронизация данных
              </Typography>
              
              <Alert severity="info" sx={{ mb: 3 }}>
                Синхронизация позволяет сохранить ваши данные на всех устройствах
              </Alert>
              
              <List>
                <ListItem>
                  <ListItemText
                    primary="Закладки"
                    secondary="56 элементов"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary="История"
                    secondary="1,234 записи"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary="Пароли"
                    secondary="12 сохранено"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked />
                  </ListItemSecondaryAction>
                </ListItem>
                
                <ListItem>
                  <ListItemText
                    primary="Настройки"
                    secondary="Конфигурация браузера"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<CloudUpload />}
                >
                  Синхронизировать сейчас
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Download />}
                >
                  Экспорт данных
                </Button>
              </Box>
            </TabPanel>
          </Box>
        </Paper>
      </Container>

      {/* Logout Dialog */}
      <Dialog open={isLogoutDialogOpen} onClose={() => setIsLogoutDialogOpen(false)}>
        <DialogTitle>Подтверждение выхода</DialogTitle>
        <DialogContent>
          Вы уверены, что хотите выйти из аккаунта?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsLogoutDialogOpen(false)}>Отмена</Button>
          <Button onClick={handleLogout} color="error" variant="contained">
            Выйти
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={isDeleteDialogOpen} onClose={() => setIsDeleteDialogOpen(false)}>
        <DialogTitle color="error">Удаление аккаунта</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            Это действие нельзя отменить!
          </Alert>
          <Typography>
            Все ваши данные, включая закладки, историю и настройки будут безвозвратно удалены.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDeleteDialogOpen(false)}>Отмена</Button>
          <Button onClick={handleDeleteAccount} color="error" variant="contained">
            Удалить навсегда
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
import React from 'react';
import { Box, Container, Typography } from '@mui/material';

export default function ForgotPasswordPage() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h4">Восстановление пароля</Typography>
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Страница в разработке
        </Typography>
      </Box>
    </Container>
  );
}
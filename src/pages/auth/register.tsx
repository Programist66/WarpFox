import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import { motion } from 'framer-motion';

export default function RegisterPage() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h4">Регистрация</Typography>
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Страница в разработке
        </Typography>
      </Box>
    </Container>
  );
}
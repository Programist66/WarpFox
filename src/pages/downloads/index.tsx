import React from 'react';
import { Box, Container, Typography } from '@mui/material';

export default function DownloadsPage() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h4">Загрузки</Typography>
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Страница в разработке
        </Typography>
      </Box>
    </Container>
  );
}
import React, { ReactNode } from 'react';
import { Box } from '@mui/material';
import TitleBar from './TitleBar';
import { useRouter } from 'next/router';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const router = useRouter();
  const isBrowserPage = router.pathname === '/browser';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {!isBrowserPage && <TitleBar />}
      <Box component="main" sx={{ flex: 1, overflow: 'auto' }}>
        {children}
      </Box>
    </Box>
  );
}
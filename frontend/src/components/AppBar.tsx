import React from 'react';
import {
  AppBar as MuiAppBar,
  Toolbar,
  Typography,
  IconButton,
  Button,
} from '@mui/material';
import { Dashboard, Settings, Logout } from '@mui/icons-material';
import type { AppBarComponentProps } from '../types';

const AppBarComponent: React.FC<AppBarComponentProps> = ({ onLogout }) => {
  return (
    <MuiAppBar
      position="static"
      sx={{
        background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
      }}
    >
      <Toolbar>
        <Dashboard sx={{ mr: 2 }} />
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
          Dashboard
        </Typography>
        <IconButton color="inherit" sx={{ mr: 1 }}>
          <Settings />
        </IconButton>
        <Button
          color="inherit"
          startIcon={<Logout />}
          onClick={onLogout}
          sx={{ fontWeight: 'bold' }}
        >
          Logout
        </Button>
      </Toolbar>
    </MuiAppBar>
  );
};

export default AppBarComponent;
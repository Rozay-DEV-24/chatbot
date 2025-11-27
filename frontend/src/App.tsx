import React, { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LoginPage from './components/LoginPage';
import HomePage from './components/HomePage';
import type { UserState } from './types';
import { theme } from './theme/theme';

const App: React.FC = () => {
  const [state, setState] = useState<UserState>({
    username: '',
    password: '',
    isLoggedIn: false,
  });

  const handleLogin = () => {
    if (state.username && state.password) {
      setState({ ...state, isLoggedIn: true });
    }
  };

  const handleLogout = () => {
    setState({ username: '', password: '', isLoggedIn: false });
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {!state.isLoggedIn ? (
        <LoginPage
          username={state.username}
          password={state.password}
          onUsernameChange={(value) => setState({ ...state, username: value })}
          onPasswordChange={(value) => setState({ ...state, password: value })}
          onLogin={handleLogin}
        />
      ) : (
        <HomePage username={state.username} onLogout={handleLogout} />
      )}
    </ThemeProvider>
  );
};

export default App;
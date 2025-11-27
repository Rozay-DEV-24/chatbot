import React from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  InputAdornment,
} from '@mui/material';
import { Lock, Person } from '@mui/icons-material';
import FloatingLines from '../Animations/FloatingLines/FloatingLines';
import DecryptedText from '../Animations/DecryptedText/DecryptedText';

interface LoginPageProps {
  username: string;
  password: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onLogin,
}) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onLogin();
    }
  };

  return (
    <Box sx={{ position: "relative", minHeight: "100vh", overflow: "hidden" }}>
    {/* Fullscreen shader behind everything */}
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",  // keep mouse from blocking UI
      }}
    >
      <FloatingLines />
    </Box>
    <Box
      sx={{
        position: "relative",
        zIndex: 1,
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 2,
      }}
    >
      <Paper
        elevation={24}
        sx={{
          display: "flex",
          maxWidth: 900,
          width: "100%",
          borderRadius: 4,
          overflow: "hidden",
          background: "rgba(0,0,0,0.4)",
          backdropFilter: "blur(8px)", // optional: glassy feel
        }}
      >
        {/* Logo Side */}
        <Box
          sx={{
            flex: 1,
            background: 'linear-gradient(180deg, #1976d2 0%, #1565c0 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 4,
            color: 'white',
          }}
        >
          <Lock sx={{ fontSize: 80, mb: 2 }} />
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Welcome
          </Typography>
          <Typography variant="body1" textAlign="center">
            Sign in to access your dashboard
          </Typography>
        </Box>

        {/* Login Form Side */}
        <Box
          sx={{
            flex: 1,
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            backgroundColor: 'white',
          }}
        >
          <Typography variant="h5" fontWeight="bold" gutterBottom color="primary">
            Sign In
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Enter your credentials to continue
          </Typography>

          <TextField
            fullWidth
            label="Username"
            variant="outlined"
            value={username}
            onChange={(e) => onUsernameChange(e.target.value)}
            onKeyPress={handleKeyPress}
            sx={{ mb: 2 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Person color="primary" />
                </InputAdornment>
              ),
            }}
          />
          
          <TextField
            fullWidth
            label="Password"
            type="password"
            variant="outlined"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            onKeyPress={handleKeyPress}
            sx={{ mb: 3 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock color="primary" />
                </InputAdornment>
              ),
            }}
          />
          
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={onLogin}
              sx={{
                background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                color: 'white',
                padding: 1.5,
                fontSize: '1.1rem',
                fontWeight: 'bold',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
                },
                // make button content not wrap
                whiteSpace: 'nowrap',
              }}
            >
              {/* DecryptedText used as button label */}
              <DecryptedText
                text="Sign In"
                animateOn="hover"
                sequential={true}
                revealDirection="center"
                speed={45}
                maxIterations={15}
                className="revealed"
                encryptedClassName="encrypted"
                parentClassName=""
                // small inline style to keep baseline aligned inside the button
                style={{ display: 'inline-block', lineHeight: 1 }}
                aria-label="Sign in"
              />
            </Button>
        </Box>
      </Paper>
    </Box>
    </Box>
  );
};

export default LoginPage;
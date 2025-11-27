import React from 'react';
import { Container, Typography, Card, Box } from '@mui/material';
import {
  Person,
  Dashboard,
  Message,
  TrendingUp,
} from '@mui/icons-material';
import AppBarComponent from './AppBar';
import StatsCard from './StatsCard';
import Chatbot from './ChatBot/Chatbot';

interface HomePageProps {
  username: string;
  onLogout: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ username, onLogout }) => {
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <AppBarComponent onLogout={onLogout} />

      <Container maxWidth="lg" sx={{ mt: 4, pb: 4 }}>
        <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
          Welcome back, {username}!
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Here's what's happening with your account today.
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 3,
            mb: 3,
          }}
        >
          <StatsCard
            title="Total Users"
            value="1,234"
            subtitle={
              <Box sx={{ display: 'flex', alignItems: 'center', color: 'success.main' }}>
                <TrendingUp sx={{ fontSize: 16, mr: 0.5 }} />
                <span>+12% from last month</span>
              </Box>
            }
            icon={<Person sx={{ fontSize: 32 }} />}
            borderColor="#1976d2"
          />

          <StatsCard
            title="Active Sessions"
            value="567"
            subtitle="Currently online"
            icon={<Dashboard sx={{ fontSize: 32 }} />}
            borderColor="#42a5f5"
          />

          <StatsCard
            title="Messages"
            value="89"
            subtitle="Unread notifications"
            icon={<Message sx={{ fontSize: 32 }} />}
            borderColor="#64b5f6"
          />
        </Box>

        <Card sx={{ p: 3 }}>
          <Typography variant="h5" fontWeight="bold" color="primary" gutterBottom>
            Recent Activity
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Your dashboard is ready! This is where your main content would appear.
          </Typography>
        </Card>
      </Container>

      <Chatbot />
    </Box>
  );
};

export default HomePage;
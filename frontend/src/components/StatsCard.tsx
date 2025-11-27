import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import type { StatsCardProps } from '../types';

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  borderColor,
}) => {
  return (
    <Card
      sx={{
        height: '100%',
        borderTop: `4px solid ${borderColor}`,
      }}
    >
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
          }}
        >
          <Typography variant="h6" sx={{ color: borderColor }}>
            {title}
          </Typography>
          <Box sx={{ color: borderColor }}>{icon}</Box>
        </Box>
        <Typography variant="h3" fontWeight="bold" gutterBottom>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
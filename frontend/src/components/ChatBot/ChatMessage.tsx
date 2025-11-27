import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
} from '@mui/material';
import {
  Person,
  SmartToy,
  ExpandMore,
  Source as SourceIcon,
  CloudUpload,
  FileOpen,
} from '@mui/icons-material';
import type { Message, Source } from '../../services/ChatBotApi';

interface ChatMessageProps {
  message: Message;
  onUploadClick?: () => void;
  onGenerateClick?: () => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onUploadClick, onGenerateClick }) => {
  const isUser = message.role === 'user';

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        mb: 2,
      }}
    >
      <Box sx={{ maxWidth: '75%' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
          {!isUser && <SmartToy sx={{ fontSize: 20, mr: 1, color: '#1976d2' }} />}
          <Typography variant="caption" color="text.secondary">
            {isUser ? 'You' : 'CMMC Assistant'}
          </Typography>
          {isUser && <Person sx={{ fontSize: 20, ml: 1, color: '#1976d2' }} />}
        </Box>
        
        <Paper
          elevation={2}
          sx={{
            p: 2,
            backgroundColor: isUser ? '#1976d2' : '#f5f5f5',
            color: isUser ? 'white' : 'text.primary',
          }}
        >
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
            {message.content}
          </Typography>

          {!isUser && message.confidence !== undefined && (
            <Box sx={{ mt: 1 }}>
              <Chip
                label={`Confidence: ${(message.confidence * 100).toFixed(0)}%`}
                size="small"
                color={message.confidence > 0.7 ? 'success' : 'warning'}
                sx={{ mt: 1 }}
              />
            </Box>
          )}
        </Paper>

        {!isUser && message.sources && message.sources.length > 0 && (
          <Accordion sx={{ mt: 1, backgroundColor: '#fafafa' }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <SourceIcon sx={{ fontSize: 18, mr: 1 }} />
                <Typography variant="caption">
                  View Sources ({message.sources.length})
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {message.sources.map((source: Source, idx: number) => (
                <Paper key={idx} sx={{ p: 1.5, mb: 1, backgroundColor: 'white' }}>
                  <Typography variant="caption" color="primary" fontWeight="bold">
                    Source {idx + 1} (Relevance: {(source.relevance * 100).toFixed(0)}%)
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, fontSize: '0.85rem' }}>
                    {source.content}
                  </Typography>
                </Paper>
              ))}
            </AccordionDetails>
          </Accordion>
        )}

        {!isUser && message.content.includes('Would you like to') && (
          <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="small"
              startIcon={<CloudUpload />}
              onClick={onUploadClick}
              sx={{
                background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                color: 'white',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
                },
              }}
            >
              Upload Documents
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<FileOpen />}
              onClick={onGenerateClick}
              sx={{
                background: 'linear-gradient(45deg, #42a5f5 30%, #64b5f6 90%)',
                color: 'white',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                },
              }}
            >
              Generate Document
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ChatMessage;
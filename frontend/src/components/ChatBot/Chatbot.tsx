import React, { useState } from 'react';
import { Fab, Dialog, DialogTitle, DialogContent, Button, Box, Typography } from '@mui/material';
import { Chat, Close, Description, Upload } from '@mui/icons-material';
import ChatWindow from './ChatWindow';

type ChatMode = 'ssp' | 'rag' | null;

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showModeDialog, setShowModeDialog] = useState(false);
  const [chatMode, setChatMode] = useState<ChatMode>(null);

  const handleToggle = () => {
    if (isOpen) {
      // Closing the chat
      setIsOpen(false);
      setChatMode(null);
    } else {
      // Opening the chat - show mode selection dialog
      setShowModeDialog(true);
    }
  };

  const handleModeSelect = (mode: ChatMode) => {
    setChatMode(mode);
    setShowModeDialog(false);
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setChatMode(null);
  };

  return (
    <>
      <Fab
        color="primary"
        aria-label="chat"
        onClick={handleToggle}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          background: 'linear-gradient(45deg,rgb(25, 210, 118) 30%,rgb(66, 245, 233) 90%)',
          '&:hover': {
            background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
          },
        }}
      >
        {isOpen ? <Close /> : <Chat />}
      </Fab>

      {/* Mode Selection Dialog */}
      <Dialog
        open={showModeDialog}
        onClose={() => setShowModeDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 'bold' }}>
          Choose Chat Mode
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, py: 2 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<Description />}
              onClick={() => handleModeSelect('ssp')}
              sx={{
                py: 3,
                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1976d2 30%, #1CB5DB 90%)',
                },
              }}
            >
              <Box sx={{ textAlign: 'left', width: '100%' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Generate SSP
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, opacity: 0.9 }}>
                  Generate a System Security Plan document
                </Typography>
              </Box>
            </Button>

            <Button
              variant="contained"
              size="large"
              startIcon={<Upload />}
              onClick={() => handleModeSelect('rag')}
              sx={{
                py: 3,
                background: 'linear-gradient(45deg, #4CAF50 30%, #8BC34A 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #388E3C 30%, #689F38 90%)',
                },
              }}
            >
              <Box sx={{ textAlign: 'left', width: '100%' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Upload Document
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, opacity: 0.9 }}>
                  RAG Chatbot - Ask questions about your documents
                </Typography>
              </Box>
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Chat Window */}
      {isOpen && <ChatWindow mode={chatMode} onClose={handleClose} />}
    </>
  );
};

export default Chatbot;
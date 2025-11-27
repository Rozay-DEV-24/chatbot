import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  CircularProgress,
  Divider,
  Tooltip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
} from '@mui/material';
import {
  Send,
  Close,
  Refresh,
  Upload as UploadIcon,
  Folder,
  Delete,
} from '@mui/icons-material';
import ChatMessage from './ChatMessage';
import { chatbotApi } from '../../services/ChatBotApi';
import type { Message } from '../../services/ChatBotApi';

interface ChatWindowProps {
  mode: 'ssp' | 'rag' | null;
  onClose: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ mode, onClose }) => {
  const getInitialMessage = () => {
    if (mode === 'ssp') {
      return {
        role: 'assistant' as const,
        content: 'Hello! 👋 I\'m here to help you generate a System Security Plan (SSP).\n\nI\'ll guide you through creating a comprehensive SSP document that meets CMMC requirements. What would you like to include in your SSP?',
        timestamp: new Date(),
      };
    } else if (mode === 'rag') {
      return {
        role: 'assistant' as const,
        content: 'Hello! 👋 Welcome to the CMMC Document Assistant.\n\nYou can upload your compliance documents (PDF, DOCX, or TXT), and I\'ll help answer questions about them. Upload a document to get started, or ask me about CMMC requirements!',
        timestamp: new Date(),
      };
    }
    return {
      role: 'assistant' as const,
      content: 'Hello! 👋 Welcome to the CMMC Assistant. I\'m here to help you understand CMMC (Cybersecurity Maturity Model Certification) requirements, levels, and compliance standards.\n\nWould you like to upload your compliance documents so I can provide tailored guidance, or would you prefer me to generate a CMMC level document for you?',
      timestamp: new Date(),
    };
  };

  const [messages, setMessages] = useState<Message[]>([getInitialMessage()]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [documentCount, setDocumentCount] = useState(0);
  const [uploadedDocuments, setUploadedDocuments] = useState<Array<{ filename: string; chunks: number }>>([]);
  const [showDocumentsDialog, setShowDocumentsDialog] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadDocumentCount();
    loadDocuments();
  }, []);

  useEffect(() => {
    if (showDocumentsDialog) {
      loadDocuments();
    }
  }, [showDocumentsDialog]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadDocumentCount = async () => {
    const count = await chatbotApi.getDocumentCount();
    setDocumentCount(count);
  };

  const loadDocuments = async () => {
    const docs = await chatbotApi.getDocuments();
    setUploadedDocuments(docs);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await chatbotApi.sendMessage(inputMessage, messages);

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
        sources: response.sources,
        confidence: response.confidence,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      setError('Failed to get response. Please ensure the backend is running.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsLoading(true);
    setError(null);

    const uploadedFiles: string[] = [];
    const failedFiles: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        try {
          const result = await chatbotApi.uploadDocument(file);
          uploadedFiles.push(result.filename);

          // Add to uploaded documents list
          setUploadedDocuments(prev => [...prev, { filename: result.filename, chunks: result.chunks }]);
        } catch (err: any) {
          failedFiles.push(file.name);
          console.error(`Failed to upload ${file.name}:`, err);
        }
      }

      // Create summary message
      let content = '';
      if (uploadedFiles.length > 0) {
        content += `✅ Successfully uploaded ${uploadedFiles.length} document(s):\n`;
        uploadedFiles.forEach(name => content += `• ${name}\n`);
      }
      if (failedFiles.length > 0) {
        content += `\n❌ Failed to upload ${failedFiles.length} document(s):\n`;
        failedFiles.forEach(name => content += `• ${name}\n`);
      }

      const uploadMessage: Message = {
        role: 'assistant',
        content,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, uploadMessage]);
      loadDocumentCount();
      loadDocuments();
    } catch (err: any) {
      const errorMessage = err?.response?.data?.detail || err?.message || 'Failed to upload documents. Please try again.';
      setError(errorMessage);
      console.error('Upload error:', err);
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleClearConversation = () => {
    setMessages([getInitialMessage()]);
    setError(null);
  };

  const handleClearDocuments = async () => {
    try {
      await chatbotApi.clearDocuments();
      setUploadedDocuments([]);
      loadDocumentCount();

      const clearMessage: Message = {
        role: 'assistant',
        content: '🗑️ All documents have been cleared from the knowledge base.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, clearMessage]);
      setShowDocumentsDialog(false);
    } catch (err) {
      setError('Failed to clear documents. Please try again.');
      console.error('Clear documents error:', err);
    }
  };

  return (
    <Paper
      elevation={8}
      sx={{
        position: 'fixed',
        bottom: 90,
        right: 24,
        width: 450,
        height: 600,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          background: mode === 'ssp'
            ? 'linear-gradient(90deg, #2196F3 0%, #21CBF3 100%)'
            : mode === 'rag'
            ? 'linear-gradient(90deg, #4CAF50 0%, #8BC34A 100%)'
            : 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
          color: 'white',
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight="bold">
            {mode === 'ssp' ? 'SSP Generator' : mode === 'rag' ? 'Document Assistant' : 'CMMC Assistant'}
          </Typography>
          <Typography variant="caption">
            {mode === 'rag' && `${documentCount} documents loaded`}
            {mode === 'ssp' && 'System Security Plan'}
            {!mode && `${documentCount} documents loaded`}
          </Typography>
        </Box>
        <Box>
          {mode === 'rag' && (
            <>
              <Tooltip title="View Documents">
                <IconButton
                  color="inherit"
                  onClick={() => setShowDocumentsDialog(true)}
                  disabled={isLoading}
                >
                  <Folder />
                </IconButton>
              </Tooltip>
              <Tooltip title="Upload Documents">
                <IconButton
                  color="inherit"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                >
                  <UploadIcon />
                </IconButton>
              </Tooltip>
            </>
          )}
          <Tooltip title="Clear Conversation">
            <IconButton color="inherit" onClick={handleClearConversation}>
              <Refresh />
            </IconButton>
          </Tooltip>
          <IconButton color="inherit" onClick={onClose}>
            <Close />
          </IconButton>
        </Box>
      </Box>

      <Divider />

      {/* Messages */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: 2,
          backgroundColor: '#fafafa',
        }}
      >
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {messages.map((message, index) => (
          <ChatMessage 
            key={index} 
            message={message}
            onUploadClick={() => fileInputRef.current?.click()}
            onGenerateClick={() => {
              setInputMessage('Please generate a CMMC level document for me');
            }}
          />
        ))}

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}

        <div ref={messagesEndRef} />
      </Box>

      <Divider />

      {/* Input */}
      <Box sx={{ p: 2, backgroundColor: 'white' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            multiline
            maxRows={3}
            placeholder="Ask about CMMC levels, requirements, or compliance..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            size="small"
          />
          <IconButton
            color="primary"
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading}
            sx={{
              background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
              },
              '&:disabled': {
                background: '#e0e0e0',
              },
            }}
          >
            <Send />
          </IconButton>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          Press Enter to send, Shift+Enter for new line
        </Typography>
      </Box>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.pdf,.docx"
        multiple
        style={{ display: 'none' }}
        onChange={handleFileUpload}
      />

      {/* Documents Dialog */}
      <Dialog
        open={showDocumentsDialog}
        onClose={() => setShowDocumentsDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Uploaded Documents
          <Typography variant="caption" display="block" color="text.secondary">
            {uploadedDocuments.length} document(s) loaded
          </Typography>
        </DialogTitle>
        <DialogContent>
          {uploadedDocuments.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">
                No documents uploaded yet.
              </Typography>
              <Button
                variant="outlined"
                startIcon={<UploadIcon />}
                onClick={() => {
                  setShowDocumentsDialog(false);
                  fileInputRef.current?.click();
                }}
                sx={{ mt: 2 }}
              >
                Upload Documents
              </Button>
            </Box>
          ) : (
            <List>
              {uploadedDocuments.map((doc, index) => (
                <ListItem key={index} divider>
                  <ListItemText
                    primary={doc.filename}
                    secondary={`${doc.chunks} chunks`}
                  />
                  <ListItemSecondaryAction>
                    <Chip
                      label={`${doc.chunks} chunks`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
          <Button
            onClick={handleClearDocuments}
            color="error"
            startIcon={<Delete />}
            disabled={uploadedDocuments.length === 0}
          >
            Clear All Documents
          </Button>
          <Button onClick={() => setShowDocumentsDialog(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default ChatWindow;
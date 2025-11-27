import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
  sources?: Source[];
  confidence?: number;
}

export interface Source {
  content: string;
  metadata: Record<string, any>;
  relevance: number;
}

export interface ChatResponse {
  response: string;
  sources: Source[];
  confidence: number;
}

class ChatbotAPI {
  async sendMessage(message: string, conversationHistory: Message[]): Promise<ChatResponse> {
    try {
      const response = await axios.post(`${API_BASE_URL}/chat`, {
        message,
        conversation_history: conversationHistory.map(msg => ({
          role: msg.role,
          content: msg.content
        }))
      });
      return response.data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async uploadDocument(file: File): Promise<{ message: string; filename: string; chunks: number }> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      // Don't set Content-Type header - axios will set it automatically with the correct boundary
      const response = await axios.post(`${API_BASE_URL}/upload-document`, formData);
      return response.data;
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  }

  async getDocumentCount(): Promise<number> {
    try {
      const response = await axios.get(`${API_BASE_URL}/document-count`);
      return response.data.count;
    } catch (error) {
      console.error('Error getting document count:', error);
      return 0;
    }
  }

  async getDocuments(): Promise<Array<{ filename: string; chunks: number; size: number }>> {
    try {
      const response = await axios.get(`${API_BASE_URL}/documents`);
      return response.data.documents;
    } catch (error) {
      console.error('Error getting documents:', error);
      return [];
    }
  }

  async clearDocuments(): Promise<void> {
    try {
      await axios.delete(`${API_BASE_URL}/clear-documents`);
    } catch (error) {
      console.error('Error clearing documents:', error);
      throw error;
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const response = await axios.get(`${API_BASE_URL}/`);
      return response.data.status === 'healthy';
    } catch (error) {
      return false;
    }
  }
}

export const chatbotApi = new ChatbotAPI();
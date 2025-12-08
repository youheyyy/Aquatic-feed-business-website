// src/api/chatbotService.ts
import axios from 'axios';
import { ChatMessage, ChatbotResponse } from '../types/chatbot';

const API_URL = 'http://localhost:5000/api/chatbot';

class ChatbotService {
    // Gửi tin nhắn và nhận phản hồi từ AI
    async sendMessage(
        message: string,
        conversationHistory: ChatMessage[] = []
    ): Promise<ChatbotResponse> {
        try {
            const response = await axios.post(`${API_URL}/message`, {
                message,
                conversationHistory: conversationHistory.map(msg => ({
                    role: msg.role,
                    content: msg.content
                }))
            });

            return response.data;
        } catch (error: any) {
            console.error('Error sending message:', error);
            return {
                success: false,
                message: 'Xin lỗi, tôi đang gặp sự cố kỹ thuật. Vui lòng thử lại sau.',
                error: error.response?.data?.error || error.message
            };
        }
    }

    // Tìm kiếm sản phẩm theo từ khóa
    async searchProducts(query: string, limit: number = 10): Promise<ChatbotResponse> {
        try {
            const response = await axios.get(`${API_URL}/products/search`, {
                params: { q: query, limit }
            });

            return response.data;
        } catch (error: any) {
            console.error('Error searching products:', error);
            return {
                success: false,
                message: 'Không thể tìm kiếm sản phẩm lúc này.',
                error: error.response?.data?.error || error.message
            };
        }
    }

    // Lấy gợi ý sản phẩm
    async getRecommendations(message: string, limit: number = 5): Promise<ChatbotResponse> {
        try {
            const response = await axios.post(`${API_URL}/recommendations`, {
                message,
                limit
            });

            return response.data;
        } catch (error: any) {
            console.error('Error getting recommendations:', error);
            return {
                success: false,
                message: 'Không thể lấy gợi ý sản phẩm lúc này.',
                error: error.response?.data?.error || error.message
            };
        }
    }
}

export const chatbotService = new ChatbotService();

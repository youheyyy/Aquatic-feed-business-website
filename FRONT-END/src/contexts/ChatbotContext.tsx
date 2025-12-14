// src/contexts/ChatbotContext.tsx
import React, { ReactNode, createContext, useCallback, useContext, useState } from 'react';
import { chatbotService } from '../api/chatbotService';
import { ChatMessage, ChatbotState } from '../types/chatbot';

interface ChatbotContextType extends ChatbotState {
    sendMessage: (message: string) => Promise<void>;
    toggleChatbot: () => void;
    clearHistory: () => void;
}

const ChatbotContext = createContext<ChatbotContextType | undefined>(undefined);

export const ChatbotProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: '1',
            role: 'assistant',
            content: 'Xin chào! Tôi là trợ lý AI của cửa hàng thức ăn thủy sản. Tôi có thể giúp bạn tìm sản phẩm phù hợp với nhu cầu nuôi trồng của bạn. Bạn đang nuôi loại thủy sản nào?',
            timestamp: new Date(),
            productRecommendations: []
        }
    ]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const sendMessage = useCallback(async (message: string) => {
        if (!message.trim()) return;

        // Thêm tin nhắn của user
        const userMessage: ChatMessage = {
            id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            role: 'user',
            content: message,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        try {
            // Gửi tin nhắn đến backend
            const response = await chatbotService.sendMessage(message, messages);

            // Thêm phản hồi từ AI
            const assistantMessage: ChatMessage = {
                id: `assistant-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                role: 'assistant',
                content: response.message,
                timestamp: new Date(),
                productRecommendations: response.products || []
            };

            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            console.error('Error sending message:', error);

            // Thêm error message
            const errorMessage: ChatMessage = {
                id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                role: 'assistant',
                content: 'Xin lỗi, tôi đang gặp sự cố kỹ thuật. Vui lòng thử lại sau.',
                timestamp: new Date()
            };

            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [messages]);

    const toggleChatbot = useCallback(() => {
        setIsOpen(prev => !prev);
    }, []);

    const clearHistory = useCallback(() => {
        setMessages([
            {
                id: '1',
                role: 'assistant',
                content: 'Xin chào! Tôi là trợ lý AI của cửa hàng thức ăn thủy sản. Tôi có thể giúp bạn tìm sản phẩm phù hợp với nhu cầu nuôi trồng của bạn. Bạn đang nuôi loại thủy sản nào?',
                timestamp: new Date(),
                productRecommendations: []
            }
        ]);
    }, []);

    return (
        <ChatbotContext.Provider
            value={{
                messages,
                isOpen,
                isLoading,
                sendMessage,
                toggleChatbot,
                clearHistory
            }}
        >
            {children}
        </ChatbotContext.Provider>
    );
};

export const useChatbot = () => {
    const context = useContext(ChatbotContext);
    if (context === undefined) {
        throw new Error('useChatbot must be used within a ChatbotProvider');
    }
    return context;
};

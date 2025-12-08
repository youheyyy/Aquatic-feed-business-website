// src/types/chatbot.ts
export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    productRecommendations?: ProductRecommendation[];
}

export interface ProductRecommendation {
    product_id: number;
    name: string;
    price: number;
    image?: string;
    category_name?: string;
    description?: string;
    stock?: number;
}

export interface ChatbotState {
    messages: ChatMessage[];
    isOpen: boolean;
    isLoading: boolean;
}

export interface IntentData {
    hasProductIntent: boolean;
    animalType: string | null;
    stage: string | null;
    keywords: string[];
}

export interface ChatbotResponse {
    success: boolean;
    message: string;
    products?: ProductRecommendation[];
    intentData?: IntentData;
    error?: string;
}

// src/components/chatbot/QuickReplyButton.tsx
import React from 'react';

interface QuickReplyButtonProps {
    text: string;
    icon: string;
    onClick: () => void;
}

const QuickReplyButton: React.FC<QuickReplyButtonProps> = ({ text, icon, onClick }) => {
    return (
        <button
            onClick={onClick}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border-2 border-blue-500 text-blue-600 rounded-full hover:bg-blue-50 transition-all duration-200 text-sm font-medium shadow-sm hover:shadow-md"
        >
            <span className="text-lg">{icon}</span>
            <span>{text}</span>
        </button>
    );
};

export default QuickReplyButton;

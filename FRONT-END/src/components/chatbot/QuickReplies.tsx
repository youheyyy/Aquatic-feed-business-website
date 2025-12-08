// src/components/chatbot/QuickReplies.tsx
import React from 'react';
import QuickReplyButton from './QuickReplyButton';

interface QuickRepliesProps {
    onSelect: (message: string) => void;
}

const QuickReplies: React.FC<QuickRepliesProps> = ({ onSelect }) => {
    const quickReplies = [
        { icon: '🦐', text: 'Tư vấn thức ăn tôm', message: 'Tôi cần tư vấn về thức ăn cho tôm' },
        { icon: '🐟', text: 'Tư vấn thức ăn cá', message: 'Tôi cần tư vấn về thức ăn cho cá' },
        { icon: '🦀', text: 'Tư vấn thức ăn cua', message: 'Tôi cần tư vấn về thức ăn cho cua' },
        { icon: '💡', text: 'Tư vấn chuyên sâu', message: 'Tôi muốn được tư vấn chuyên sâu về nuôi trồng thủy sản' },
        { icon: '🍽️', text: 'Liều lượng cho ăn', message: 'Hướng dẫn liều lượng và lịch cho ăn' },
        { icon: '🔬', text: 'Thành phần dinh dưỡng', message: 'Tôi muốn biết về thành phần dinh dưỡng của thức ăn' },
    ];

    return (
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
            <p className="text-xs text-gray-500 mb-2">Gợi ý câu hỏi:</p>
            <div className="flex flex-wrap gap-2">
                {quickReplies.map((reply, index) => (
                    <QuickReplyButton
                        key={index}
                        icon={reply.icon}
                        text={reply.text}
                        onClick={() => onSelect(reply.message)}
                    />
                ))}
            </div>
        </div>
    );
};

export default QuickReplies;

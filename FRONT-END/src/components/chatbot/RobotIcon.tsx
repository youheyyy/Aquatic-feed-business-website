// src/components/chatbot/RobotIcon.tsx
import React from 'react';

interface RobotIconProps {
    className?: string;
}

const RobotIcon: React.FC<RobotIconProps> = ({ className = "w-8 h-8" }) => {
    return (
        <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            {/* Antenna */}
            <line x1="50" y1="10" x2="50" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <circle cx="50" cy="8" r="3" fill="currentColor" />

            {/* Head */}
            <rect x="30" y="25" width="40" height="30" rx="15" fill="currentColor" opacity="0.9" />

            {/* Eyes */}
            <circle cx="42" cy="38" r="4" fill="#FCD34D" />
            <circle cx="58" cy="38" r="4" fill="#FCD34D" />

            {/* Smile */}
            <path
                d="M 40 45 Q 50 50 60 45"
                stroke="#FCD34D"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
            />

            {/* Body */}
            <rect x="35" y="55" width="30" height="25" rx="5" fill="currentColor" opacity="0.8" />

            {/* Chest Circle */}
            <circle cx="50" cy="67" r="4" fill="#60A5FA" />

            {/* Arms */}
            <rect x="20" y="60" width="12" height="15" rx="3" fill="currentColor" opacity="0.7" />
            <rect x="68" y="60" width="12" height="15" rx="3" fill="currentColor" opacity="0.7" />

            {/* Legs */}
            <rect x="40" y="80" width="8" height="12" rx="2" fill="currentColor" opacity="0.7" />
            <rect x="52" y="80" width="8" height="12" rx="2" fill="currentColor" opacity="0.7" />
        </svg>
    );
};

export default RobotIcon;

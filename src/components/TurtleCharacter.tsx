/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface TurtleProps {
  className?: string;
  size?: number;
  rotation?: number; // Angle in degrees
  isMoving?: boolean;
  shape?: 'normal' | 'crown' | 'star' | 'hidden';
}

export default function TurtleCharacter({
  className = '',
  size = 64,
  rotation = 0,
  isMoving = false,
  shape = 'normal',
}: TurtleProps) {
  // Symmetrical vector illustration of a friendly green turtle looking straight ahead (front/top view)
  return (
    <div
      style={{
        width: size,
        height: size,
        transform: `rotate(${rotation}deg)`,
        transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease',
      }}
      className={`relative flex items-center justify-center select-none transition-opacity duration-300 ${className} ${
        shape === 'hidden' ? 'opacity-20 pointer-events-none' : 'opacity-100'
      } ${
        isMoving ? 'animate-wiggle' : ''
      }`}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Shadow */}
        <ellipse
          cx="50"
          cy="58"
          rx="32"
          ry="26"
          fill="#000000"
          fillOpacity="0.15"
        />

        {/* Tail (Bottom Symmetrical Tip) */}
        <path
          d="M47 80 L50 92 L53 80 Z"
          fill="#319A50"
          stroke="#1F6935"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Flippers (Front limbs - Top Symmetrical) */}
        {/* Left Front Flipper */}
        <path
          d="M36 40 C20 38 12 48 20 60 C26 68 34 60 38 48"
          fill="#3EBA63"
          stroke="#1F6935"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right Front Flipper */}
        <path
          d="M64 40 C80 38 88 48 80 60 C74 68 66 60 62 48"
          fill="#3EBA63"
          stroke="#1F6935"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Back Flippers (Hind limbs - Bottom Symmetrical) */}
        {/* Left Hind Flipper */}
        <path
          d="M36 74 C24 78 20 86 28 91 C36 94 40 86 41 78"
          fill="#3EBA63"
          stroke="#1F6935"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Right Hind Flipper */}
        <path
          d="M64 74 C76 78 80 86 72 91 C64 94 60 86 59 78"
          fill="#3EBA63"
          stroke="#1F6935"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Symmetrical Head (Centered at top) */}
        <path
          d="M50 10 C42 10 40 20 40 28 C40 33 44 38 50 38 C56 38 60 33 60 28 C60 20 58 10 50 10 Z"
          fill="#3EBA63"
          stroke="#1F6935"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Cute Symmetrical Cheeks */}
        <circle cx="43" cy="24" r="2.5" fill="#FF8BA7" />
        <circle cx="57" cy="24" r="2.5" fill="#FF8BA7" />

        {/* Front-Facing Eyes (large, shiny, looking perfectly up/front) */}
        <circle cx="45" cy="18" r="3.5" fill="#0E1E25" />
        <circle cx="44.2" cy="16.5" r="1.3" fill="white" />
        
        <circle cx="55" cy="18" r="3.5" fill="#0E1E25" />
        <circle cx="54.2" cy="16.5" r="1.3" fill="white" />

        {/* Outer Round Carapace (Shell) */}
        <circle
          cx="50"
          cy="56"
          r="26"
          fill="#4DD074"
          stroke="#1F6935"
          strokeWidth="2.5"
        />

        {/* Inner Shell Hexagonal Patterns */}
        {/* Center Hex */}
        <path
          d="M50 44 L60 50 L60 62 L50 68 L40 62 L40 50 Z"
          fill="#69E28F"
          stroke="#1F6935"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        
        {/* Top/Bottom Shell Dividers */}
        <line x1="50" y1="30" x2="50" y2="44" stroke="#1F6935" strokeWidth="2" />
        <line x1="50" y1="68" x2="50" y2="82" stroke="#1F6935" strokeWidth="2" />
        
        {/* Side Shell Dividers */}
        <line x1="24" y1="56" x2="40" y2="56" stroke="#1F6935" strokeWidth="1.8" />
        <line x1="60" y1="56" x2="76" y2="56" stroke="#1F6935" strokeWidth="1.8" />
        
        {/* Diagonal Dividers */}
        <line x1="33" y1="39" x2="43" y2="48" stroke="#1F6935" strokeWidth="1.5" />
        <line x1="67" y1="39" x2="57" y2="48" stroke="#1F6935" strokeWidth="1.5" />
        <line x1="33" y1="73" x2="43" y2="64" stroke="#1F6935" strokeWidth="1.5" />
        <line x1="67" y1="73" x2="57" y2="64" stroke="#1F6935" strokeWidth="1.5" />

        {/* Outer rim detail */}
        <circle
          cx="50"
          cy="56"
          r="23"
          stroke="#1F6935"
          strokeWidth="1"
          strokeDasharray="4 2"
          opacity="0.6"
        />

        {/* 👑 Golden Crown accessory for shape === 'crown' */}
        {shape === 'crown' && (
          <g>
            {/* Crown Base */}
            <path d="M44 11 L56 11 L54 8 L46 8 Z" fill="#FFD700" stroke="#B8860B" strokeWidth="1" />
            {/* Crown Spikes */}
            <path d="M44 8 L44 3 L47 6 L50 1 L53 6 L56 3 L56 8 Z" fill="#FFD700" stroke="#B8860B" strokeWidth="1" strokeLinejoin="round" />
            {/* Crown Jewel Circles */}
            <circle cx="44" cy="3" r="1.2" fill="#FF3B30" />
            <circle cx="50" cy="1" r="1.5" fill="#007AFF" />
            <circle cx="56" cy="3" r="1.2" fill="#FF3B30" />
          </g>
        )}

        {/* ⭐ Cute Little Star clip accessory for shape === 'star' */}
        {shape === 'star' && (
          <path
            d="M50 0 L52 4 L56 4.5 L53 7.5 L54 11.5 L50 9.5 L46 11.5 L47 7.5 L44 4.5 L48 4 Z"
            fill="#FFCC00"
            stroke="#C5A000"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
}

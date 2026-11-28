import React from 'react';

interface LogoProps {
  size?: number;
  showRingText?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 56,
  showRingText = true,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const topArcId = `smart-top-arc-${uid}`;
  const bottomArcId = `smart-bottom-arc-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label="شعار مركز سمارت الدولي التدريبي"
    >
      <defs>
        {/* Top arc from 9 o'clock clockwise over 12 o'clock to 3 o'clock */}
        <path
          id={topArcId}
          d="M 24,102 A 76,76 0 1,1 176,102"
          fill="none"
        />
        {/* Bottom arc from 9 o'clock counter-clockwise under 6 o'clock to 3 o'clock */}
        <path
          id={bottomArcId}
          d="M 20,104 A 80,80 0 0,0 180,104"
          fill="none"
        />
      </defs>

      {/* Outer white badge with thin gold border */}
      <circle
        cx="100"
        cy="100"
        r="96"
        fill="#FFFFFF"
        stroke="#E9B824"
        strokeWidth="3.5"
      />

      {/* Outer ring background */}
      <circle
        cx="100"
        cy="100"
        r="92"
        fill="#FFFFFF"
        stroke="#1E40AF"
        strokeWidth="1.5"
      />

      {/* Inner thick royal-blue ring */}
      <circle
        cx="100"
        cy="100"
        r="64"
        fill="#FFFFFF"
        stroke="#1E40AF"
        strokeWidth="3"
      />

      {/* Curved Arabic & English text on the outer ring */}
      {showRingText && (
        <>
          <text
            fill="#1E40AF"
            fontSize="16.5"
            fontWeight="800"
            fontFamily="Cairo, sans-serif"
            direction="rtl"
          >
            <textPath
              href={`#${topArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              مركز سمارت الدولي التدريبي
            </textPath>
          </text>

          <text
            fill="#1E40AF"
            fontSize="13.5"
            fontWeight="700"
            fontFamily="Cairo, system-ui, sans-serif"
            letterSpacing="0.4"
            direction="ltr"
          >
            <textPath
              href={`#${bottomArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              Smart International Center
            </textPath>
          </text>

          {/* Left side blue star */}
          <g transform="translate(21, 101)" fill="#1E40AF">
            <path d="M0,-6 L1.5,-1.5 L6,0 L1.5,1.5 L0,6 L-1.5,1.5 L-6,0 L-1.5,-1.5 Z" />
            <circle cx="0" cy="0" r="1.5" fill="#1E40AF" />
          </g>

          {/* Right side blue star */}
          <g transform="translate(179, 101)" fill="#1E40AF">
            <path d="M0,-6 L1.5,-1.5 L6,0 L1.5,1.5 L0,6 L-1.5,1.5 L-6,0 L-1.5,-1.5 Z" />
            <circle cx="0" cy="0" r="1.5" fill="#1E40AF" />
          </g>
        </>
      )}

      {/* Side-profile head silhouette facing right */}
      <path
        d="M84,132 C84,121 76,115 74,104 C72,94 74,82 82,74 C90,66 104,64 114,69 C122,73 126,81 127,89 C127,93 128,96 132,99 C134,101 134,103 130,105 C128,106 128,108 128,110 C128,112 126,114 125,115 C126,118 124,121 120,122 C115,123 111,123 108,125 L107,134 Z"
        fill="#1E40AF"
      />

      {/* Arabic word سمارت inside the head in white bold */}
      <text
        x="101"
        y="101"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="16"
        fontWeight="800"
        fontFamily="Cairo, sans-serif"
      >
        سمارت
      </text>

      {/* Gold graduation cap on top of head with tassel on the left */}
      <g>
        {/* Cap crown base */}
        <path
          d="M78,74 L117,74 L115,67 L81,67 Z"
          fill="#E9B824"
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />
        {/* Cap mortarboard */}
        <polygon
          points="66,67 99,55 133,64 100,76"
          fill="#E9B824"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Tassel hanging on the left */}
        <path
          d="M71,68 L71,86"
          stroke="#E9B824"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M68,86 L74,86 L72.5,95 L69.5,95 Z"
          fill="#E9B824"
        />
        <circle cx="71" cy="85.5" r="2.2" fill="#D4A418" />
      </g>

      {/* Open book with white pages under the head */}
      <g>
        {/* Outer book cover */}
        <path
          d="M64,136 Q82,128 100,136 Q118,128 136,136 L136,150 Q118,142 100,150 Q82,142 64,150 Z"
          fill="#FFFFFF"
          stroke="#1E40AF"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Book spine */}
        <line
          x1="100"
          y1="136"
          x2="100"
          y2="150"
          stroke="#1E40AF"
          strokeWidth="2.2"
        />
        {/* Page lines */}
        <path
          d="M70,141 Q85,135 96,141"
          stroke="#1E40AF"
          strokeWidth="1.3"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M104,141 Q115,135 130,141"
          stroke="#1E40AF"
          strokeWidth="1.3"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  glowColor?: 'purple' | 'pink' | 'cyan';
  onClick?: () => void;
  style?: React.CSSProperties;
}

export default function GlassCard({ 
  children, 
  className = '', 
  glow = false, 
  glowColor = 'purple',
  onClick,
  style = {}
}: GlassCardProps) {
  const glowClass = glow 
    ? `glow-effect-${glowColor}` 
    : '';

  return (
    <div 
      className={`glass-panel ${className} ${glowClass}`} 
      onClick={onClick}
      style={{
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        ...style
      }}
    >
      {glow && (
        <div 
          className="card-glow"
          style={{
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: `radial-gradient(circle, var(--${glowColor}-glow) 0%, transparent 60%)`,
            pointerEvents: 'none',
            zIndex: 0,
            opacity: 0.5,
          }}
        />
      )}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  useEffect(() => {
    const handleChatToggle = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setIsChatOpen(customEvent.detail.isOpen);
      }
    };

    window.addEventListener('support-chat-toggle', handleChatToggle);
    return () => window.removeEventListener('support-chat-toggle', handleChatToggle);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const isHomePage = pathname === '/';
  // Position it higher on the home page so it doesn't overlap the closed chat button
  const bottomPos = isHomePage ? '100px' : '30px';

  return (
    <button
      onClick={scrollToTop}
      style={{
        position: 'fixed',
        bottom: bottomPos,
        right: '30px',
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        background: 'rgba(15, 16, 28, 0.6)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: '#ffffff',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9998, // Keep behind the chat widget (zIndex 9999)
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: isVisible && !isChatOpen ? 1 : 0,
        transform: isVisible && !isChatOpen ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.8)',
        pointerEvents: isVisible && !isChatOpen ? 'all' : 'none',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37), 0 0 12px rgba(139, 92, 246, 0.3)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-5px) scale(1.08)';
        e.currentTarget.style.background = 'linear-gradient(135deg, var(--primary, #8b5cf6), var(--secondary, #ec4899))';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
        e.currentTarget.style.boxShadow = '0 12px 40px 0 rgba(0, 0, 0, 0.5), 0 0 20px var(--primary, #8b5cf6)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.background = 'rgba(15, 16, 28, 0.6)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.37), 0 0 12px rgba(139, 92, 246, 0.3)';
      }}
      aria-label="Scroll to top"
    >
      <ArrowUp size={22} style={{ transition: 'transform 0.3s ease' }} />
    </button>
  );
}

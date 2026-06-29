'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Sparkles, Paperclip, FileText, Image } from 'lucide-react';

interface ChatMessage {
  id: number;
  session_id: string;
  sender: 'client' | 'admin';
  message: string;
  attachment?: string | null;
  created_at: string;
}

export default function SupportChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  // File Attachment State
  const [attachment, setAttachment] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState<string>('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize session ID from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      let savedId = localStorage.getItem('support_chat_session_id');
      if (!savedId) {
        savedId = 'visitor_' + Math.random().toString(36).substring(2, 11);
        localStorage.setItem('support_chat_session_id', savedId);
      }
      setSessionId(savedId);
    }
  }, []);

  // Poll for messages when chat is open
  useEffect(() => {
    if (!sessionId || !isOpen) return;

    loadHistory();
    const interval = setInterval(loadHistory, 3000);
    return () => clearInterval(interval);
  }, [sessionId, isOpen]);

  // Dispatch custom event to notify other components about open status
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const event = new CustomEvent('support-chat-toggle', { detail: { isOpen } });
      window.dispatchEvent(event);
    }
  }, [isOpen]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadHistory = async () => {
    if (!sessionId) return;
    try {
      const res = await fetch(`/api/chat?session_id=${sessionId}`);
      const data = await res.json();
      if (data.success && data.messages) {
        setMessages(data.messages);
      }
    } catch (e) {
      console.warn('Unable to load chat history:', e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Strict security check: Only allow safe images and text documents
    const allowedTypes = [
      'image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp',
      'application/pdf', 'text/plain'
    ];
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    const allowedExtensions = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf', 'txt'];

    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(extension)) {
      alert('Security Warning: Only safe images (PNG, JPG, GIF, WEBP) and documents (PDF, TXT) are allowed to prevent upload of viruses or executable script payloads.');
      return;
    }

    // Standard client side validation - Limit to 10MB to avoid enormous payloads
    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds the 10MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachment(reader.result);
        setAttachmentName(file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // Reset input to allow re-selecting same file
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !attachment) return;
    if (!sessionId) return;

    const msgText = inputText.trim();
    const curAttachment = attachment;
    
    setInputText('');
    setAttachment(null);
    setAttachmentName('');
    setIsSending(true);

    // Optimistic local update
    const optimisticMsg: ChatMessage = {
      id: Date.now(),
      session_id: sessionId,
      sender: 'client',
      message: msgText,
      attachment: curAttachment,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, optimisticMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          sender: 'client',
          message: msgText,
          attachment: curAttachment
        })
      });
      const data = await res.json();
      if (data.success) {
        loadHistory();
      }
    } catch (err) {
      console.error('Chat post failed:', err);
    } finally {
      setIsSending(false);
    }
  };

  if (!sessionId) return null;

  return (
    <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 9999, fontFamily: 'sans-serif' }}>
      {/* Floating Toggle Bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '14px 24px',
            borderRadius: '50px',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            color: 'white',
            border: 'none',
            fontWeight: 700,
            fontSize: '15px',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-neon-lg)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            transform: 'scale(1)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px) scale(1.03)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
          }}
        >
          <MessageSquare size={18} />
          <span>Chat with Support</span>
        </button>
      )}

      {/* Glassmorphic Chat Window */}
      {isOpen && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '380px',
            height: '680px',
            background: 'rgba(10, 11, 22, 0.85)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid var(--border-glass)',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4), var(--shadow-neon)',
            animation: 'fadeIn 0.3s ease-out'
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '20px',
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(236, 72, 153, 0.15))',
              borderBottom: '1px solid var(--border-glass)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div 
                style={{
                  width: '8px',
                  height: '8px',
                  background: '#10b981',
                  borderRadius: '50%',
                  boxShadow: '0 0 10px #10b981'
                }}
              />
              <div>
                <h4 style={{ color: 'white', margin: 0, fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  Live support <Sparkles size={12} style={{ color: 'var(--secondary)' }} />
                </h4>
                <p style={{ color: 'var(--text-secondary)', margin: '2px 0 0', fontSize: '11px' }}>Agents online | Responds instantly</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close support chat"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: 'none',
                color: 'white',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages Feed */}
          <div
            style={{
              flex: 1,
              padding: '20px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              background: 'rgba(0, 0, 0, 0.2)'
            }}
          >
            <div
              style={{
                alignSelf: 'flex-start',
                maxWidth: '80%',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-glass)',
                padding: '10px 14px',
                borderRadius: '12px',
                borderBottomLeftRadius: '2px',
                color: 'var(--text-secondary)',
                fontSize: '14px',
                lineHeight: 1.4
              }}
            >
              <p style={{ margin: 0 }}>Hello! Thanks for visiting Melting Host. How can we help you launch your premium reseller website today?</p>
              <span style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'right' }}>
                {new Date().toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {messages.map((m) => {
              const isClient = m.sender === 'client';
              return (
                <div
                  key={m.id}
                  style={{
                    alignSelf: isClient ? 'flex-end' : 'flex-start',
                    maxWidth: '80%',
                    background: isClient ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'rgba(255, 255, 255, 0.05)',
                    border: isClient ? 'none' : '1px solid var(--border-glass)',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    borderBottomLeftRadius: !isClient ? '2px' : '12px',
                    borderBottomRightRadius: isClient ? '2px' : '12px',
                    color: 'white',
                    fontSize: '14px',
                    lineHeight: 1.4,
                    boxShadow: isClient ? '0 4px 10px rgba(139, 92, 246, 0.15)' : 'none'
                  }}
                >
                  {/* Sender label */}
                  <span style={{ 
                    display: 'block', 
                    fontSize: '10px', 
                    fontWeight: 700, 
                    color: isClient ? 'rgba(255,255,255,0.8)' : '#c084fc', 
                    marginBottom: '4px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {isClient ? 'You' : 'Melting Host Support'}
                  </span>
                  {/* Text Message */}
                  {m.message && <p style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{m.message}</p>}
                  
                  {/* File Attachment */}
                  {m.attachment && (
                    <div style={{ marginTop: m.message ? '8px' : '0px' }}>
                      {m.attachment.startsWith('data:image/') ? (
                        <a href={m.attachment} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}>
                          <img 
                            src={m.attachment} 
                            alt="Attachment" 
                            style={{ 
                              maxWidth: '100%', 
                              maxHeight: '220px', 
                              borderRadius: '8px', 
                              display: 'block',
                              cursor: 'zoom-in',
                              border: '1px solid rgba(255,255,255,0.1)',
                              transition: 'transform 0.2s'
                            }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                          />
                        </a>
                      ) : (
                        <a 
                          href={m.attachment} 
                          download="attachment"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 12px',
                            background: 'rgba(255, 255, 255, 0.08)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '8px',
                            color: 'white',
                            textDecoration: 'none',
                            fontSize: '12px',
                            transition: 'background 0.2s',
                            cursor: 'pointer'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'}
                        >
                          <FileText size={16} style={{ color: 'var(--secondary)' }} />
                          <span style={{ textDecoration: 'underline', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '160px' }}>
                            View Attachment
                          </span>
                        </a>
                      )}
                    </div>
                  )}

                  <span
                    style={{
                      display: 'block',
                      fontSize: '10px',
                      color: isClient ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)',
                      marginTop: '4px',
                      textAlign: 'right'
                    }}
                  >
                    {new Date(m.created_at).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          {/* Input Footer */}
          <form
            onSubmit={handleSendMessage}
            style={{
              padding: '12px',
              borderTop: '1px solid var(--border-glass)',
              background: 'rgba(10, 11, 22, 0.95)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            {/* Attachment Preview Overlay */}
            {attachment && (
              <div 
                style={{
                  padding: '8px 12px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-glass)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  animation: 'fadeIn 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                  {attachment.startsWith('data:image/') ? (
                    <img 
                      src={attachment} 
                      alt="Preview" 
                      style={{ width: '28px', height: '28px', borderRadius: '6px', objectFit: 'cover' }} 
                    />
                  ) : (
                    <FileText size={16} style={{ color: 'var(--secondary)' }} />
                  )}
                  <span style={{ color: 'white', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '240px' }}>
                    {attachmentName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAttachment(null);
                    setAttachmentName('');
                  }}
                  aria-label="Remove attachment"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: 'none',
                    color: 'white',
                    borderRadius: '50%',
                    width: '20px',
                    height: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                >
                  <X size={12} />
                </button>
              </div>
            )}

            {/* Input Row */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={triggerFileInput}
                aria-label="Attach file to chat"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-glass)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.2s, transform 0.2s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
                title="Attach file"
              >
                <Paperclip size={16} />
              </button>

              <input
                type="text"
                placeholder="Type your message..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-glass)',
                  color: 'white',
                  borderRadius: '50px',
                  outline: 'none',
                  fontSize: '14px',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border-glass)'}
              />

              <button
                type="submit"
                disabled={isSending || (!inputText.trim() && !attachment)}
                aria-label="Send message"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  border: 'none',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-neon)',
                  transition: 'transform 0.2s',
                  opacity: (!inputText.trim() && !attachment) ? 0.6 : 1
                }}
                onMouseEnter={(e) => {
                  if (inputText.trim() || attachment) e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <Send size={14} />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect, useRef } from 'react';
import GlassCard from '@/components/GlassCard';
import { MessageSquare, Send, RefreshCw, Clock } from 'lucide-react';

interface ChatMessage {
  id: number;
  session_id: string;
  sender: 'client' | 'admin';
  message: string;
  created_at: string;
}

interface ChatThread {
  session_id: string;
  message: string;
  sender: 'client' | 'admin';
  created_at: string;
}

export default function DashboardChatInbox() {
  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!data.success || !data.user) {
          window.location.href = '/login';
        }
      } catch (e) {
        window.location.href = '/login';
      }
    };
    checkAuth();
  }, []);

  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  
  const [loadingThreads, setLoadingThreads] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  
  const messageListRef = useRef<HTMLDivElement>(null);

  // Poll chat threads and active conversation in background
  useEffect(() => {
    fetchThreads();
    const interval = setInterval(() => {
      fetchThreads(true);
      if (activeSession) {
        fetchMessages(activeSession, true);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [activeSession]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  };

  const fetchThreads = async (silent = false) => {
    if (!silent) setLoadingThreads(true);
    try {
      const res = await fetch('/api/chat');
      const data = await res.json();
      if (data.success) {
        setThreads(data.threads);
        // Default to first thread if none active
        if (!activeSession && data.threads.length > 0) {
          handleSelectSession(data.threads[0].session_id);
        }
      }
    } catch (e) {
      console.error('Error fetching chat threads:', e);
    } finally {
      if (!silent) setLoadingThreads(false);
    }
  };

  const fetchMessages = async (sessionId: string, silent = false) => {
    if (!silent) setLoadingMessages(true);
    try {
      const res = await fetch(`/api/chat?session_id=${sessionId}`);
      const data = await res.json();
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (e) {
      console.error('Error loading thread messages:', e);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  const handleSelectSession = (sessionId: string) => {
    setActiveSession(sessionId);
    fetchMessages(sessionId);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeSession) return;

    const msg = inputText.trim();
    setInputText('');
    setIsSending(true);

    // Optimistic local update
    const optimisticMsg: ChatMessage = {
      id: Date.now(),
      session_id: activeSession,
      sender: 'admin',
      message: msg,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, optimisticMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: activeSession,
          sender: 'admin',
          message: msg
        })
      });
      const data = await res.json();
      if (data.success) {
        // Sync with actual DB returned values
        fetchMessages(activeSession, true);
        fetchThreads(true);
      }
    } catch (error) {
      console.error('Failed to post admin reply:', error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', height: 'calc(100vh - 120px)' }}>
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>Support Chat Inbox</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage visitor conversations, close deals, and reply to support threads in real-time.</p>
        </div>
        <button
          onClick={() => fetchThreads()}
          style={{
            padding: '10px 20px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border-glass)',
            color: 'white',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'var(--transition)'
          }}
        >
          <RefreshCw size={16} /> Sync Inbox
        </button>
      </div>

      {/* Dynamic Inbox Grid splits */}
      <div style={{ display: 'grid', gridTemplateColumns: '4fr 8fr', gap: '30px', flex: 1, minHeight: 0 }}>
        
        {/* LEFT COLUMN: Active Support Threads */}
        <GlassCard style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={18} style={{ color: 'var(--primary)' }} /> Conversations
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', flex: 1 }}>
            {loadingThreads && threads.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading chats...</div>
            ) : threads.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '13px' }}>
                No active support sessions. Generate a website and chat to start!
              </div>
            ) : (
              threads.map(t => {
                const isActive = t.session_id === activeSession;
                const dateObj = new Date(t.created_at);
                const formattedTime = dateObj.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return (
                  <div
                    key={t.session_id}
                    onClick={() => handleSelectSession(t.session_id)}
                    style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      background: isActive ? 'rgba(139, 92, 246, 0.12)' : 'rgba(255,255,255,0.01)',
                      border: isActive ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                      cursor: 'pointer',
                      transition: 'var(--transition)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <strong style={{ color: 'white', fontSize: '14px', textTransform: 'capitalize' }}>
                        {t.session_id.replace('_', ' ')}
                      </strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={10} /> {formattedTime}
                      </span>
                    </div>
                    <p 
                      style={{
                        fontSize: '12px',
                        color: t.sender === 'client' && !isActive ? 'white' : 'var(--text-secondary)',
                        fontWeight: t.sender === 'client' && !isActive ? 600 : 400,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        margin: 0
                      }}
                    >
                      {t.sender === 'client' ? 'Visitor: ' : 'You: '} {t.message}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </GlassCard>

        {/* RIGHT COLUMN: Active Chat Content Thread */}
        <GlassCard style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
          {activeSession ? (
            <>
              {/* Header Info */}
              <div 
                style={{
                  paddingBottom: '16px',
                  borderBottom: '1px solid var(--border-glass)',
                  marginBottom: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', textTransform: 'capitalize' }}>
                    {activeSession.replace('_', ' ')}
                  </h3>
                  <span style={{ fontSize: '12px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                    <span style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 6px #10b981' }}></span> Connected
                  </span>
                </div>
              </div>

              {/* Chat Thread Messages */}
              <div 
                ref={messageListRef}
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  paddingRight: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  marginBottom: '20px'
                }}
              >
                {loadingMessages && messages.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading thread...</div>
                ) : (
                  messages.map(m => {
                    const isAdmin = m.sender === 'admin';
                    const dateObj = new Date(m.created_at);
                    const timeStr = dateObj.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                    return (
                      <div
                        key={m.id}
                        style={{
                          alignSelf: isAdmin ? 'flex-end' : 'flex-start',
                          maxWidth: '70%',
                          background: isAdmin ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
                          border: '1px solid ' + (isAdmin ? 'rgba(139, 92, 246, 0.3)' : 'var(--border-glass)'),
                          padding: '12px 16px',
                          borderRadius: '12px',
                          borderBottomRightRadius: isAdmin ? '2px' : '12px',
                          borderBottomLeftRadius: !isAdmin ? '2px' : '12px',
                        }}
                      >
                        {/* Sender label */}
                        <span style={{ 
                          display: 'block', 
                          fontSize: '10px', 
                          fontWeight: 700, 
                          color: isAdmin ? 'rgba(255,255,255,0.8)' : '#c084fc', 
                          marginBottom: '4px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          {isAdmin ? 'You (Admin)' : 'Client / Visitor'}
                        </span>
                        <p style={{ color: 'white', fontSize: '14px', margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                          {m.message}
                        </p>
                        <span 
                          style={{
                            display: 'block',
                            fontSize: '10px',
                            color: isAdmin ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)',
                            marginTop: '4px',
                            textAlign: 'right'
                          }}
                        >
                          {timeStr}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Chat Input form footer */}
              <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="Type your response as Admin..."
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '12px 18px',
                    background: '#11131f',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    borderRadius: '50px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
                <button
                  type="submit"
                  disabled={isSending}
                  style={{
                    width: '45px',
                    height: '45px',
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    border: 'none',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-neon)'
                  }}
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-muted)' }}>
              <MessageSquare size={48} style={{ marginBottom: '15px', color: 'rgba(255,255,255,0.05)' }} />
              <p style={{ fontSize: '14px' }}>Select an active conversation thread to respond to visitors.</p>
            </div>
          )}
        </GlassCard>

      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useRef } from 'react';
import GlassCard from './GlassCard';
import { 
  MessageSquare, 
  Send, 
  RefreshCw, 
  Clock, 
  ArrowLeft, 
  Sparkles, 
  Paperclip, 
  FileText, 
  Image, 
  X 
} from 'lucide-react';

interface ChatMessage {
  id: number;
  session_id: string;
  sender: 'client' | 'admin';
  message: string;
  attachment?: string | null;
  created_at: string;
}

interface ChatThread {
  session_id: string;
  message: string;
  sender: 'client' | 'admin';
  attachment?: string | null;
  created_at: string;
}

export default function AdminChatPanel() {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  
  const [loadingThreads, setLoadingThreads] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  
  // File Attachment States
  const [attachment, setAttachment] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState<string>('');
  
  const messageListRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Poll chat threads and active conversation in background
  useEffect(() => {
    fetchThreads();
    const interval = setInterval(() => {
      fetchThreads(true);
      if (activeSession) {
        fetchMessages(activeSession, true);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [activeSession]);

  useEffect(() => {
    if (activeSession) {
      scrollToBottom();
    }
  }, [messages, activeSession]);

  const scrollToBottom = () => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  };

  const handleDeleteThreadOnly = async () => {
    if (!activeSession) return;
    if (!confirm('Are you sure you want to permanently clear the chat history for this thread?')) return;

    try {
      const res = await fetch('/api/chat', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: activeSession, delete_user: false })
      });
      const data = await res.json();
      if (data.success) {
        alert('✓ Chat history deleted successfully.');
        setActiveSession(null);
        fetchThreads();
      } else {
        alert('Error: ' + data.error);
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    }
  };

  const handleDeleteUserAndThread = async () => {
    if (!activeSession) return;
    if (!confirm('⚠️ WARNING: Are you sure you want to delete the registered user associated with this email address, as well as the chat history?')) return;

    try {
      const res = await fetch('/api/chat', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: activeSession, delete_user: true })
      });
      const data = await res.json();
      if (data.success) {
        if (data.userDeleted) {
          alert('✓ User account and chat history deleted successfully.');
        } else {
          alert('✓ Chat history deleted. ' + data.message);
        }
        setActiveSession(null);
        fetchThreads();
      } else {
        alert('Error: ' + data.error);
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    }
  };

  const fetchThreads = async (silent = false) => {
    if (!silent) setLoadingThreads(true);
    try {
      const res = await fetch('/api/chat');
      const data = await res.json();
      if (data.success) {
        setThreads(data.threads);
      }
    } catch (e) {
      console.error('Error fetching admin chat threads:', e);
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
    setAttachment(null);
    setAttachmentName('');
    fetchMessages(sessionId);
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
    e.target.value = ''; // Reset input
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !attachment) || !activeSession) return;

    const msg = inputText.trim();
    const curAttachment = attachment;
    
    setInputText('');
    setAttachment(null);
    setAttachmentName('');
    setIsSending(true);

    // Optimistic local update
    const optimisticMsg: ChatMessage = {
      id: Date.now(),
      session_id: activeSession,
      sender: 'admin',
      message: msg,
      attachment: curAttachment,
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
          message: msg,
          attachment: curAttachment
        })
      });
      const data = await res.json();
      if (data.success) {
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
    <GlassCard 
      glow 
      glowColor="purple" 
      style={{ 
        padding: '24px', 
        display: 'flex', 
        flexDirection: 'column', 
        height: '680px',
        overflow: 'hidden'
      }}
    >
      {/* HEADER SECTION */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '20px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          paddingBottom: '15px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {activeSession ? (
            <button
              onClick={() => setActiveSession(null)}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                color: 'white',
                padding: '6px 10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                fontWeight: 600,
                transition: 'background 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
            >
              <ArrowLeft size={14} /> Back
            </button>
          ) : (
            <MessageSquare size={20} style={{ color: '#a78bfa' }} />
          )}
          
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              {activeSession ? activeSession.replace('_', ' ') : 'Live Support Chat'}
              {activeSession && <Sparkles size={12} style={{ color: '#ec4899' }} />}
            </h3>
            <span style={{ fontSize: '11px', color: activeSession ? '#10b981' : '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
              {activeSession ? (
                <>
                  <span style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 6px #10b981' }}></span>
                  Active Conversation
                </>
              ) : (
                `${threads.length} active sessions`
              )}
            </span>
          </div>
        </div>

        {activeSession && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleDeleteThreadOnly}
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '8px',
                color: '#ef4444',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 600,
                transition: 'background 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
              title="Delete chat thread history"
            >
              Clear History
            </button>

            <button
              onClick={handleDeleteUserAndThread}
              style={{
                background: 'rgba(239, 68, 68, 0.18)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                color: '#f87171',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 700,
                transition: 'background 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.28)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.18)'}
              title="Delete registered user account"
            >
              Delete User
            </button>
          </div>
        )}

        {!activeSession && (
          <button
            onClick={() => fetchThreads()}
            disabled={loadingThreads}
            style={{
              padding: '6px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#cbd5e1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
            title="Refresh Inbox"
          >
            <RefreshCw size={14} className={loadingThreads ? 'animate-spin' : ''} />
          </button>
        )}
      </div>

      {/* CHAT DISPLAY PORT AREA */}
      <div style={{ flex: 1, overflowY: activeSession ? 'hidden' : 'auto', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {activeSession ? (
          /* CONVERSATION HISTORY VIEW */
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div 
              ref={messageListRef}
              style={{ 
                flex: 1, 
                height: '420px',
                maxHeight: '420px',
                overflowY: 'scroll', 
                paddingRight: '8px',
                display: 'flex', 
                flexDirection: 'column', 
                gap: '12px',
                marginBottom: '15px'
              }}
            >
              {messages.length === 0 && !loadingMessages ? (
                <div style={{ textAlign: 'center', padding: '30px', color: '#64748b', fontSize: '13px' }}>
                  No messages in this conversation thread yet.
                </div>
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
                        maxWidth: '78%',
                        background: isAdmin ? 'linear-gradient(135deg, #8b5cf6, #ec4899)' : 'rgba(255,255,255,0.03)',
                        border: isAdmin ? 'none' : '1px solid rgba(255,255,255,0.06)',
                        padding: '10px 14px',
                        borderRadius: '12px',
                        borderBottomRightRadius: isAdmin ? '2px' : '12px',
                        borderBottomLeftRadius: !isAdmin ? '2px' : '12px',
                        color: 'white',
                        boxShadow: isAdmin ? '0 4px 12px rgba(139,92,246,0.15)' : 'none'
                      }}
                    >
                      {/* Sender label */}
                      <span style={{ 
                        display: 'block', 
                        fontSize: '9px', 
                        fontWeight: 700, 
                        color: isAdmin ? 'rgba(255,255,255,0.8)' : '#c084fc', 
                        marginBottom: '4px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {isAdmin ? 'You (Admin)' : 'Client / Visitor'}
                      </span>
                      {/* Message Text */}
                      {m.message && (
                        <p style={{ margin: 0, fontSize: '13px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.4 }}>
                          {m.message}
                        </p>
                      )}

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
                                  maxHeight: '200px', 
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
                              <FileText size={16} style={{ color: '#a78bfa' }} />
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
                          fontSize: '9px', 
                          color: isAdmin ? 'rgba(255,255,255,0.7)' : '#64748b', 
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

            {/* Hidden File Input */}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              style={{ display: 'none' }} 
            />

            {/* SEND MESSAGE FOOTER */}
            <form 
              onSubmit={handleSendReply} 
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '8px', 
                borderTop: '1px solid rgba(255,255,255,0.05)', 
                paddingTop: '12px' 
              }}
            >
              {/* Attachment Preview Box */}
              {attachment && (
                <div 
                  style={{
                    padding: '8px 12px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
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
                      <FileText size={16} style={{ color: '#a78bfa' }} />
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

              {/* Input row */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={triggerFileInput}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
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
                  placeholder="Type your response as Admin..."
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '10px 16px',
                    background: '#0a0b10',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'white',
                    borderRadius: '20px',
                    fontSize: '13px',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={e => e.currentTarget.style.borderColor = '#8b5cf6'}
                  onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
                <button
                  type="submit"
                  disabled={isSending || (!inputText.trim() && !attachment)}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                    border: 'none',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    opacity: (!inputText.trim() && !attachment) ? 0.6 : 1,
                    transition: 'transform 0.2s'
                  }}
                  onMouseEnter={e => { if (inputText.trim() || attachment) e.currentTarget.style.transform = 'scale(1.05)'; }}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <Send size={14} />
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* ACTIVE THREADS LIST VIEW */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', flex: 1, paddingRight: '4px' }}>
            {threads.length === 0 && !loadingThreads ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '40px 0', color: '#64748b' }}>
                <MessageSquare size={36} style={{ marginBottom: '10px', opacity: 0.15 }} />
                <span style={{ fontSize: '13px' }}>No active customer chats</span>
                <span style={{ fontSize: '11px', textAlign: 'center', marginTop: '4px', maxWidth: '200px' }}>
                  Open client websites and launch the support widget to test!
                </span>
              </div>
            ) : (
              threads.map(t => {
                const dateObj = new Date(t.created_at);
                const formattedTime = dateObj.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const isNew = t.sender === 'client';

                return (
                  <div
                    key={t.session_id}
                    onClick={() => handleSelectSession(t.session_id)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid rgba(255,255,255,0.04)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      position: 'relative'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                      e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.25)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.01)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: 'white', fontSize: '13px', textTransform: 'capitalize' }}>
                        {t.session_id.replace('_', ' ')}
                      </strong>
                      <span style={{ fontSize: '10px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Clock size={10} /> {formattedTime}
                      </span>
                    </div>

                    <p 
                      style={{ 
                        fontSize: '11px', 
                        color: isNew ? '#cbd5e1' : '#64748b', 
                        margin: 0, 
                        whiteSpace: 'nowrap', 
                        overflow: 'hidden', 
                        textOverflow: 'ellipsis',
                        fontWeight: isNew ? 600 : 400,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <span style={{ color: isNew ? '#a78bfa' : '#475569', fontWeight: 700 }}>
                        {isNew ? 'Visitor: ' : 'Admin: '}
                      </span>
                      {t.attachment && (
                        <span style={{ color: '#a78bfa', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                          <Paperclip size={10} />
                          file
                        </span>
                      )}
                      <span>
                        {t.message || 'Attached file'}
                      </span>
                    </p>

                    {isNew && (
                      <span 
                        style={{
                          position: 'absolute',
                          top: '14px',
                          right: '-3px',
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: '#ef4444',
                          boxShadow: '0 0 8px #ef4444'
                        }}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </GlassCard>
  );
}

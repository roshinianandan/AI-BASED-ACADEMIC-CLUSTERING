import React, { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const Chatbot = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: `Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm **AcadBot**, your AI academic advisor. I can help you with:\n\n• Improving your CGPA\n• Clearing backlogs\n• Attendance strategies\n• Exam preparation tips\n\nWhat would you like to know?`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestedQs, setSuggestedQs] = useState([]);
  const [history, setHistory] = useState([]);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    api.get('/chatbot/suggestions')
      .then(res => setSuggestedQs(res.data.suggestions))
      .catch(() => {});
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    setInput('');
    const newUserMsg = { role: 'user', content: msg };
    setMessages(prev => [...prev, newUserMsg]);
    setLoading(true);

    const newHistory = [...history, { role: 'user', content: msg }];

    try {
      const res = await api.post('/chatbot/chat', {
        message: msg,
        conversationHistory: newHistory
      });
      const botReply = res.data.reply;
      setMessages(prev => [...prev, { role: 'bot', content: botReply }]);
      setHistory([...newHistory, { role: 'assistant', content: botReply }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'bot',
        content: '⚠️ Sorry, I\'m having trouble connecting right now. Please try again in a moment.'
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatMessage = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  };

  const clearChat = () => {
    setMessages([{
      role: 'bot',
      content: `Hi again! How can I help you with your academic performance today?`
    }]);
    setHistory([]);
  };

  return (
    <div className="container page-container">
      <div className="page-header d-flex align-items-center justify-content-between">
        <div>
          <h1 className="page-title">AI Academic Advisor</h1>
          <p className="page-subtitle">Ask AcadBot anything about improving your academic performance</p>
        </div>
        <button className="btn btn-outline-secondary" onClick={clearChat} style={{ borderRadius: 10, fontSize: '0.875rem' }}>
          <i className="bi bi-arrow-clockwise me-1"></i>New Chat
        </button>
      </div>

      <div className="row g-4">
        <div className="col-md-8">
          <div className="form-card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Chat Header */}
            <div style={{
              background: 'linear-gradient(135deg, #1a1f71, #2d35a8)',
              padding: '1rem 1.5rem',
              display: 'flex', alignItems: 'center', gap: 12
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'linear-gradient(135deg, #00c2ff, #00c896)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.1rem'
              }}>🤖</div>
              <div>
                <div style={{ color: '#fff', fontWeight: 700, fontFamily: 'Space Grotesk' }}>AcadBot</div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem' }}>
                  <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#00c896', marginRight: 5 }}></span>
                  AI Academic Advisor
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="chat-container" style={{ height: 420 }}>
              {messages.map((msg, i) => (
                <div key={i} className={`chat-message ${msg.role}`}>
                  {msg.role === 'bot' && (
                    <div className="chat-avatar">🤖</div>
                  )}
                  <div
                    className="chat-bubble"
                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                  />
                  {msg.role === 'user' && (
                    <div className="chat-avatar">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="chat-message bot">
                  <div className="chat-avatar">🤖</div>
                  <div className="chat-bubble d-flex gap-1 align-items-center" style={{ padding: '0.75rem 1.25rem' }}>
                    <div className="typing-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: '#c0c0c0', animation: 'pulse 1s infinite' }}></div>
                    <div className="typing-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: '#c0c0c0', animation: 'pulse 1s infinite 0.2s' }}></div>
                    <div className="typing-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: '#c0c0c0', animation: 'pulse 1s infinite 0.4s' }}></div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef}></div>
            </div>

            {/* Input */}
            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #e8ecf4', background: '#fff' }}>
              <div className="d-flex gap-2">
                <textarea
                  ref={inputRef}
                  className="form-control"
                  placeholder="Ask about CGPA, backlogs, attendance, exams..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  rows={1}
                  style={{ resize: 'none', borderRadius: 12 }}
                  disabled={loading}
                />
                <button
                  className="btn btn-primary"
                  onClick={() => sendMessage()}
                  disabled={loading || !input.trim()}
                  style={{ borderRadius: 12, padding: '0.6rem 1.25rem', flexShrink: 0 }}
                >
                  <i className="bi bi-send-fill"></i>
                </button>
              </div>
              <small className="text-muted mt-1 d-block" style={{ fontSize: '0.75rem' }}>
                Press Enter to send • Shift+Enter for new line
              </small>
            </div>
          </div>
        </div>

        {/* Suggested Questions */}
        <div className="col-md-4">
          <div className="form-card h-100">
            <h6 className="mb-3" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
              <i className="bi bi-chat-dots me-2 text-primary"></i>Suggested Questions
            </h6>
            <div className="d-flex flex-column gap-2">
              {suggestedQs.map((q, i) => (
                <button
                  key={i}
                  className="btn btn-outline-primary text-start"
                  style={{ borderRadius: 10, fontSize: '0.8rem', padding: '0.6rem 0.9rem', lineHeight: 1.4 }}
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                >
                  <i className="bi bi-arrow-right-circle me-2 text-primary" style={{ flexShrink: 0 }}></i>
                  {q}
                </button>
              ))}
            </div>

            <div className="mt-4 p-3" style={{ background: '#f8faff', borderRadius: 12, border: '1px solid #e8ecf4' }}>
              <div style={{ fontWeight: 600, fontSize: '0.8rem', marginBottom: 6 }}>
                <i className="bi bi-shield-check me-2 text-success"></i>About AcadBot
              </div>
              <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0, lineHeight: 1.6 }}>
                AcadBot is powered by Claude AI and is specialized for academic guidance.
                It provides personalized suggestions based on your performance cluster and metrics.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
          40% { transform: scale(1.2); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Chatbot;

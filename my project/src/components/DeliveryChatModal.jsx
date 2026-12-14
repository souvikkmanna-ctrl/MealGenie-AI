import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Bike,
  ShieldCheck,
  Phone,
  Sparkles,
  CheckCheck
} from 'lucide-react';

export const DeliveryChatModal = ({ isOpen, onClose, driver, order }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'driver',
      text: `Hello! I'm ${driver?.name || 'Rohan'}, your Genie delivery partner. I've secured your order in our insulated thermal bag and I'm navigating towards your location.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const quickReplies = [
    'Please ring the doorbell 🔔',
    'Leave the package at security 🏢',
    'Call me when you reach the gate 📞',
    'How many minutes until arrival? ⏱️'
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (!isOpen) return null;

  const handleSendMessage = (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const newMsg = {
      id: Date.now(),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setIsTyping(true);

    // Dynamic simulated response from driver
    setTimeout(() => {
      let replyText = "Understood! I'll follow your instructions carefully.";
      const lower = text.toLowerCase();

      if (lower.includes('doorbell') || lower.includes('bell')) {
        replyText = "Sure thing! I will ring the bell twice and hand it over fresh.";
      } else if (lower.includes('security') || lower.includes('gate')) {
        replyText = "Got it! I will leave it with the security desk and take a delivery confirmation photo.";
      } else if (lower.includes('minute') || lower.includes('time') || lower.includes('where')) {
        replyText = "I'm just passing through the signal near the main avenue, should be at your doorstep in roughly 5-8 minutes!";
      } else if (lower.includes('call')) {
        replyText = "Will definitely give you a ring as soon as I pull up at the building gate.";
      }

      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'driver',
          text: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 7, 12, 0.85)',
        backdropFilter: 'blur(12px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          height: '560px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-xl)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Chat Header */}
        <div
          style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, rgba(255, 77, 46, 0.15), rgba(139, 92, 246, 0.15))',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ position: 'relative' }}>
              <img
                src={driver?.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                alt={driver?.name}
                style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
              />
              <span
                style={{
                  position: 'absolute',
                  bottom: '0',
                  right: '0',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: '#10b981',
                  border: '2px solid var(--bg-secondary)'
                }}
              />
            </div>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff' }}>
                {driver?.name || 'Sujay Bhunia'}
              </h3>
              <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700 }}>
                ● Active on Road • {driver?.vehicleNumber || 'WB-34-BZ-5521'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <a
              href={`tel:${((driver?.phone && !driver?.phone.includes('98450') ? driver.phone : '+917384424220')).replace(/[^+\d]/g, '')}`}
              onClick={() => {
                const phone = ((driver?.phone && !driver?.phone.includes('98450') ? driver.phone : '+917384424220')).replace(/[^+\d]/g, '');
                try {
                  window.location.href = `tel:${phone}`;
                } catch {}
              }}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'rgba(16, 185, 129, 0.15)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                textDecoration: 'none',
                cursor: 'pointer'
              }}
              title={`Call ${driver?.name || 'Sujay Bhunia'}`}
            >
              <Phone size={16} />
            </a>
            <button
              onClick={onClose}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.06)',
                color: 'var(--text-dim)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Messages List Area */}
        <div
          style={{
            flex: 1,
            padding: '16px 20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            background: 'rgba(0, 0, 0, 0.2)'
          }}
        >
          <div style={{ textAlign: 'center', margin: '6px 0' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', background: 'rgba(255, 255, 255, 0.05)', padding: '4px 10px', borderRadius: 'var(--radius-full)' }}>
              End-to-End Encrypted Delivery Dispatch
            </span>
          </div>

          {messages.map((m) => {
            const isMe = m.sender === 'user';
            return (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isMe ? 'flex-end' : 'flex-start'
                }}
              >
                <div
                  style={{
                    maxWidth: '80%',
                    padding: '10px 14px',
                    borderRadius: '16px',
                    borderBottomRightRadius: isMe ? '4px' : '16px',
                    borderBottomLeftRadius: !isMe ? '4px' : '16px',
                    background: isMe
                      ? 'linear-gradient(135deg, var(--primary), #ff2a00)'
                      : 'rgba(255, 255, 255, 0.08)',
                    color: '#fff',
                    fontSize: '0.88rem',
                    lineHeight: 1.4,
                    border: isMe ? 'none' : '1px solid var(--border-light)',
                    boxShadow: isMe ? '0 4px 14px rgba(255, 77, 46, 0.3)' : 'none'
                  }}
                >
                  {m.text}
                </div>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)', marginTop: '3px', padding: '0 4px' }}>
                  {m.time} {isMe && <CheckCheck size={12} style={{ display: 'inline', color: '#10b981', marginLeft: '2px' }} />}
                </span>
              </div>
            );
          })}

          {isTyping && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-dim)', fontSize: '0.78rem', fontStyle: 'italic' }}>
              <Bike size={14} className="spin-anim" /> {driver?.name?.split(' ')[0] || 'Rider'} is typing...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div
          style={{
            padding: '8px 16px',
            background: 'rgba(255, 255, 255, 0.02)',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            whiteSpace: 'nowrap'
          }}
        >
          {quickReplies.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(q)}
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '5px 10px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(255, 255, 255, 0.06)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-light)',
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          style={{
            padding: '12px 16px',
            background: 'var(--bg-secondary)',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            gap: '10px'
          }}
        >
          <input
            type="text"
            placeholder="Type instructions for delivery rider..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            style={{
              flex: 1,
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-full)',
              padding: '10px 16px',
              color: '#fff',
              fontSize: '0.88rem'
            }}
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: inputText.trim() ? 'var(--primary)' : 'rgba(255, 255, 255, 0.08)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              cursor: inputText.trim() ? 'pointer' : 'default',
              transition: 'all 0.2s ease'
            }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

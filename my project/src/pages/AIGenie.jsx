import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FoodCard } from '../components/FoodCard';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Clock,
  Flame,
  Zap,
  TrendingUp,
  RotateCcw,
  Compass,
  CheckCircle2,
  Heart
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const AIGenie = () => {
  const [searchParams] = useSearchParams();
  const initialPrompt = searchParams.get('prompt') || '';

  const { foods, foodDNA, userProfile, orders, showToast } = useApp();

  const [inputQuery, setInputQuery] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'm-1',
      sender: 'genie',
      text: `Hello ${userProfile.name}! ✨ I am your AI Genie food companion. I've analyzed your Food DNA (${foodDNA.score}/100 score, ${foodDNA.spicy}% spice tolerance, and love for ${foodDNA.exploredCuisines.join(', ')}). How can I curate your meal right now?`,
      recommendations: foods.filter(f => f.aiMatchScore >= 95).slice(0, 3),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const chatEndRef = useRef(null);

  const samplePrompts = [
    "“What should I eat today?”",
    "“I want something healthy & high-protein”",
    "“Give me spicy Bengali food under ₹300”",
    "“I have ₹250 for a quick lunch”",
    "“I want something sweet & comforting”",
    "“Surprise me with chef specials”"
  ];

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // Execute initial search param prompt if provided
  useEffect(() => {
    if (initialPrompt) {
      handleSendPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  // AI Reasoning Algorithm based on Query + Food DNA + Time of Day
  const handleSendPrompt = (queryText) => {
    const text = (queryText || inputQuery).trim();
    if (!text) return;

    // Add user message
    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setIsThinking(true);

    // AI dynamic reasoning engine
    setTimeout(() => {
      const q = text.toLowerCase();
      let matched = [];
      let explanation = '';

      // Determine time of day context
      const hour = new Date().getHours();
      let timeContext = 'lunch';
      if (hour < 11) timeContext = 'breakfast';
      else if (hour >= 16 && hour < 19) timeContext = 'evening snack';
      else if (hour >= 19 || hour < 4) timeContext = 'dinner or late-night';

      // 1. Budget detection (e.g. ₹250, 300, under 200)
      const budgetMatch = q.match(/(?:under|below|have|within|₹|\s)?(\d{2,4})/);
      const budgetLimit = budgetMatch ? parseInt(budgetMatch[1]) : 1000;

      // 2. Filter matching foods
      if (q.includes('healthy') || q.includes('protein') || q.includes('diet') || q.includes('gym') || q.includes('workout')) {
        matched = foods.filter(f => (f.cuisine === 'Healthy' || f.tags.includes('High Protein')) && f.price <= budgetLimit);
        explanation = `Curated high-protein, calorie-counted bowls with organic greens and macro-nutrients tailored for wellness.`;
      } else if (q.includes('spicy') || q.includes('hot') || q.includes('fiery')) {
        matched = foods.filter(f => f.spiceLevel >= 2 && f.price <= budgetLimit);
        explanation = `Picked high-spice favorites matching your ${foodDNA.spicy}% spice tolerance rating from your Food DNA.`;
      } else if (q.includes('bengali') || q.includes('kolkata') || q.includes('ilish') || q.includes('mangsho')) {
        matched = foods.filter(f => f.cuisine === 'Bengali' && f.price <= budgetLimit);
        explanation = `Heritage Bengali recipes prepared with cold-pressed mustard oil and authentic spices from Bengal Bowl.`;
      } else if (q.includes('sweet') || q.includes('dessert') || q.includes('cake') || q.includes('chocolate') || q.includes('ice cream')) {
        matched = foods.filter(f => f.category === 'Desserts' || f.cuisine === 'Desserts');
        explanation = `Sweet indulgence selections using pure Belgian cocoa and caramelized earthen claypot sweets.`;
      } else if (q.includes('biryani')) {
        matched = foods.filter(f => f.category === 'Biryani');
        explanation = `Slow-cooked 4.5 hour Dum Pukht biryanis sealed in earthen handis with aged saffron basmati rice.`;
      } else if (q.includes('dinner') || q.includes('lunch')) {
        matched = foods.filter(f => (f.category === 'Main Course' || f.category === 'Biryani' || f.category === 'Bowls') && f.price <= budgetLimit);
        explanation = `Hearty and balanced meal options perfect for your ${timeContext}.`;
      } else {
        // General query or "what should I eat"
        matched = foods.filter(f => f.aiMatchScore >= 92 && f.price <= budgetLimit);
        explanation = `Smart multi-factor match considering your top cuisine affinities (${foodDNA.indianAffinity}% Indian, ${foodDNA.chineseAffinity}% Chinese) and current ${timeContext} hours.`;
      }

      if (matched.length === 0) {
        matched = foods.slice(0, 4);
        explanation = `Showing top-rated crowd favorites across certified kitchens.`;
      }

      const topRecs = matched.slice(0, 4);

      const genieMsg = {
        id: `g-${Date.now()}`,
        sender: 'genie',
        text: `Based on your request "${text}" and your Food DNA profile, here is what I recommend for you:`,
        explanation,
        recommendations: topRecs,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, genieMsg]);
      setIsThinking(false);
      confetti({ particleCount: 40, spread: 45 });
    }, 900);
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 20px' }}>
      {/* Top Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(59, 130, 246, 0.15) 100%)',
          border: '1px solid var(--border-ai)',
          borderRadius: 'var(--radius-xl)',
          padding: '24px 32px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#c4b5fd', fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '4px' }}>
            <Sparkles size={16} /> MEAL GENIE CONVERSATIONAL ADVISOR
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff' }}>
            Your Intelligent Food Sommelier
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '8px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', color: '#fff' }}>
            Active Taste Score: <strong style={{ color: '#c4b5fd' }}>{foodDNA.score}/100</strong>
          </div>
        </div>
      </div>

      {/* Main Chat Box */}
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100vh - 280px)',
          minHeight: '520px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)'
        }}
      >
        {/* Messages List Container */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {messages.map(msg => (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                gap: '14px',
                alignItems: 'flex-start',
                justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
              }}
            >
              {/* Genie Avatar */}
              {msg.sender === 'genie' && (
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(139, 92, 246, 0.4)'
                  }}
                >
                  <Bot size={22} />
                </div>
              )}

              {/* Message Bubble */}
              <div
                style={{
                  maxWidth: msg.sender === 'user' ? '70%' : '88%',
                  background: msg.sender === 'user' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
                  border: msg.sender === 'user' ? 'none' : '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '16px 20px',
                  color: '#fff'
                }}
              >
                <div style={{ fontSize: '0.96rem', lineHeight: 1.5, marginBottom: msg.recommendations ? '16px' : '4px' }}>
                  {msg.text}
                </div>

                {/* Explanation Tag if present */}
                {msg.explanation && (
                  <div
                    style={{
                      background: 'rgba(139, 92, 246, 0.15)',
                      border: '1px solid rgba(139, 92, 246, 0.35)',
                      borderRadius: 'var(--radius-md)',
                      padding: '10px 14px',
                      fontSize: '0.85rem',
                      color: '#c4b5fd',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '16px'
                    }}
                  >
                    <Sparkles size={16} style={{ flexShrink: 0 }} />
                    <span>{msg.explanation}</span>
                  </div>
                )}

                {/* Recommendations Grid embedded in chat */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                      gap: '16px'
                    }}
                  >
                    {msg.recommendations.map(food => (
                      <FoodCard key={food.id} food={food} />
                    ))}
                  </div>
                )}

                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textAlign: 'right', marginTop: '6px' }}>
                  {msg.timestamp}
                </div>
              </div>

              {/* User Avatar */}
              {msg.sender === 'user' && (
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <User size={20} />
                </div>
              )}
            </div>
          ))}

          {/* Thinking animation state */}
          {isThinking && (
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={22} />
              </div>
              <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '12px 20px', borderRadius: 'var(--radius-lg)', color: '#c4b5fd', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} className="spin-anim" /> AI Genie is analyzing your Food DNA & checking kitchen ovens...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Preset Prompt Pills */}
        <div
          style={{
            padding: '10px 20px',
            background: 'rgba(0, 0, 0, 0.25)',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            scrollbarWidth: 'none'
          }}
        >
          {samplePrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendPrompt(prompt.replace(/[“”]/g, ''))}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid var(--border-light)',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                color: 'var(--text-muted)',
                fontSize: '0.8rem',
                whiteSpace: 'nowrap',
                fontWeight: 600
              }}
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt();
          }}
          style={{
            padding: '16px 20px',
            background: 'var(--bg-secondary)',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            gap: '12px',
            alignItems: 'center'
          }}
        >
          <input
            type="text"
            placeholder="Ask AI Genie: e.g. 'I want something spicy for dinner under ₹250'..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-full)',
              padding: '12px 20px',
              color: '#fff',
              fontSize: '0.95rem',
              flex: 1
            }}
          />
          <button
            type="submit"
            disabled={!inputQuery.trim()}
            className="btn-ai"
            style={{ padding: '12px 22px', borderRadius: 'var(--radius-full)' }}
          >
            <Send size={18} /> Ask
          </button>
        </form>
      </div>
    </div>
  );
};

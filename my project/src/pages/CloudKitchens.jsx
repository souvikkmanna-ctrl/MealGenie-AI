import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KitchenCard } from '../components/KitchenCard';
import { ShieldCheck, Sparkles, Search, CheckCircle2, Award, Zap, Building2 } from 'lucide-react';

export const CloudKitchens = () => {
  const { kitchens } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');

  const tags = ['All', 'Hygiene Certified', 'Zero Preservatives', 'Heritage Recipes', 'Dietician Approved', 'Wok Hei Smoked'];

  const filteredKitchens = kitchens.filter(k => {
    const matchesSearch = k.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.cuisine.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.story.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTag = selectedTag === 'All' || k.tags?.includes(selectedTag);

    return matchesSearch && matchesTag;
  });

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '30px 20px' }}>
      {/* Hero Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(13, 17, 26, 0.9) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: 'var(--radius-xl)',
          padding: '40px',
          marginBottom: '40px',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ maxWidth: '750px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(16, 185, 129, 0.2)',
              color: '#10b981',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.82rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              marginBottom: '16px'
            }}
          >
            <ShieldCheck size={16} /> 100% ISO & FSSAI AUDITED CLOUD KITCHENS
          </div>

          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 900, color: '#fff', marginBottom: '12px', lineHeight: 1.2 }}>
            Next-Gen Virtual Kitchens with Verifiable Trust Scores
          </h1>

          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '24px' }}>
            Unlike traditional food delivery, every Meal Genie Cloud Kitchen undergoes daily automated swab tests, live video sanitation checks, temperature-controlled packaging, and strict ingredient audits.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>
              <CheckCircle2 size={18} color="#10b981" /> 95+ Average Hygiene Score
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>
              <Award size={18} color="#f59e0b" /> Master Chef Formulations
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>
              <Zap size={18} color="var(--primary)" /> Sub-25 Min Dispatch
            </div>
          </div>
        </div>
      </div>

      {/* Search & Tag Filter */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '32px'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-full)',
            padding: '10px 18px',
            maxWidth: '360px',
            width: '100%'
          }}
        >
          <Search size={18} color="var(--text-dim)" style={{ marginRight: '10px' }} />
          <input
            type="text"
            placeholder="Search kitchens by name or cuisine..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ background: 'transparent', color: '#fff', fontSize: '0.92rem', width: '100%' }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {tags.map(t => (
            <button
              key={t}
              onClick={() => setSelectedTag(t)}
              style={{
                background: selectedTag === t ? '#10b981' : 'rgba(255, 255, 255, 0.05)',
                color: selectedTag === t ? '#fff' : 'var(--text-muted)',
                border: selectedTag === t ? '1px solid #10b981' : '1px solid var(--border-light)',
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.85rem',
                fontWeight: 700,
                transition: 'var(--transition-fast)'
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Cloud Kitchens Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '24px'
        }}
      >
        {filteredKitchens.map(kitchen => (
          <KitchenCard key={kitchen.id} kitchen={kitchen} />
        ))}
      </div>
    </div>
  );
};

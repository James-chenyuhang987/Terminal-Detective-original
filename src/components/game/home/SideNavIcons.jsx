import React from 'react';

export default function SideNavIcons({ items, onPick }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontFamily: 'monospace' }}>
      {items.map(it => (
        <button key={it.key} onClick={() => onPick(it.key)}
          style={{
            display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', textAlign: 'left',
            border: '1px solid rgba(0,229,255,0.16)', borderRadius: 12, padding: '9px 12px',
            background: 'linear-gradient(150deg, rgba(10,22,34,0.8), rgba(0,0,0,0.65))',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,229,255,0.55)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(0,229,255,0.16)'; }}
        >
          <span style={{
            width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center', flexShrink: 0,
            border: '1px solid rgba(0,229,255,0.4)', background: 'rgba(0,229,255,0.08)', fontSize: 14,
          }}>{it.icon}</span>
          <span>
            <span style={{ display: 'block', fontSize: '0.68rem', color: '#00e5ff', fontWeight: 700 }}>{it.label}</span>
            <span style={{ display: 'block', fontSize: '0.53rem', color: 'rgba(255,255,255,0.3)' }}>{it.desc}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
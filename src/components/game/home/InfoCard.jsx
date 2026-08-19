import React from 'react';

export default function InfoCard({ title, alert, big, unit, desc, btnLabel, icon, onClick }) {
  return (
    <div style={{
      border: '1px solid rgba(0,229,255,0.18)', borderRadius: 12, padding: '12px 14px',
      background: 'linear-gradient(150deg, rgba(10,22,34,0.85), rgba(0,0,0,0.7))',
      fontFamily: 'monospace', position: 'relative',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: '0.7rem', color: '#e8c98a', fontWeight: 900, letterSpacing: '0.1em' }}>
          {icon} {title}
        </span>
        {alert && <span style={{
          width: 14, height: 14, borderRadius: '50%', background: '#ff3860',
          color: '#fff', fontSize: '0.5rem', display: 'grid', placeItems: 'center', fontWeight: 900,
        }}>!</span>}
      </div>
      {big !== undefined && (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#00e5ff', textShadow: '0 0 14px #00e5ff80', lineHeight: 1 }}>{big}</span>
          <span style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.4)' }}>{unit}</span>
        </div>
      )}
      {desc && <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.42)', lineHeight: 1.6, marginTop: 6 }}>{desc}</div>}
      <button onClick={onClick} style={{
        marginTop: 10, width: '100%', padding: '6px', cursor: 'pointer', borderRadius: 7,
        border: '1px solid rgba(0,229,255,0.3)', background: 'rgba(0,229,255,0.07)',
        color: 'rgba(0,229,255,0.85)', fontFamily: 'monospace', fontSize: '0.6rem', letterSpacing: '0.1em',
      }}>
        {btnLabel} ›
      </button>
    </div>
  );
}
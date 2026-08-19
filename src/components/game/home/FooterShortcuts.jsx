import React from 'react';

export default function FooterShortcuts({ items, onPick }) {
  return (
    <div style={{ display: 'flex', gap: 28, justifyContent: 'center', fontFamily: 'monospace' }}>
      {items.map(it => (
        <button key={it.key} onClick={() => onPick(it.key)}
          style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, position: 'relative',
          }}>
          <span style={{ fontSize: 20, filter: 'drop-shadow(0 0 8px rgba(0,229,255,0.5))' }}>{it.icon}</span>
          <span style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.5)' }}>{it.label}</span>
          {it.alert && <span style={{
            position: 'absolute', top: -3, right: 2, width: 12, height: 12, borderRadius: '50%',
            background: '#ff3860', color: '#fff', fontSize: '0.45rem', display: 'grid', placeItems: 'center', fontWeight: 900,
          }}>!</span>}
        </button>
      ))}
    </div>
  );
}
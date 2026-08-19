import React, { useState } from 'react';

export default function NameInputDialog({ initialName = '', onConfirm, busy }) {
  const [name, setName] = useState(initialName);
  return (
    <div style={{
      width: 300, border: '1px solid rgba(0,229,255,0.35)', borderRadius: 14,
      background: 'linear-gradient(160deg, rgba(6,18,32,0.92), rgba(0,0,0,0.88))',
      backdropFilter: 'blur(10px)', padding: '22px 20px', textAlign: 'center',
      boxShadow: '0 0 40px rgba(0,229,255,0.18)', fontFamily: 'monospace',
    }}>
      <div style={{ fontSize: 22, color: '#00e5ff', marginBottom: 6 }}>🔍</div>
      <div style={{ color: '#00e5ff', fontWeight: 900, letterSpacing: '0.15em', fontSize: '0.95rem' }}>开始调查</div>
      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.68rem', margin: '10px 0 12px' }}>请输入你的名字</div>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && name.trim()) onConfirm(name.trim()); }}
        placeholder="玩家名"
        maxLength={12}
        style={{
          width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(0,229,255,0.3)',
          borderRadius: 8, padding: '10px 12px', color: '#00e5ff',
          fontFamily: 'monospace', fontSize: '0.85rem', outline: 'none', textAlign: 'center',
        }}
      />
      <div style={{ color: 'rgba(255,255,255,0.28)', fontSize: '0.6rem', margin: '10px 0 14px' }}>
        你的名字将出现在侦探之家中
      </div>
      <button
        onClick={() => name.trim() && onConfirm(name.trim())}
        disabled={!name.trim() || busy}
        style={{
          width: '100%', padding: '11px', borderRadius: 10, cursor: name.trim() ? 'pointer' : 'not-allowed',
          border: '1px solid #c5a05990', background: name.trim() ? 'rgba(197,160,89,0.18)' : 'transparent',
          color: '#e8c98a', fontFamily: 'monospace', fontWeight: 900, letterSpacing: '0.18em',
          fontSize: '0.8rem', opacity: name.trim() ? 1 : 0.4,
        }}>
        {busy ? '写入档案…' : '确认进入'}
      </button>
    </div>
  );
}
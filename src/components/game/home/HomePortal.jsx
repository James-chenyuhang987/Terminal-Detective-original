import React from 'react';

export default function HomePortal({ onEnter }) {
  return (
    <div style={{
      position: 'relative', width: '100%', maxWidth: 340, padding: '22px 18px 18px',
      border: '1px solid rgba(0,229,255,0.4)', borderRadius: 18, textAlign: 'center',
      background: 'linear-gradient(180deg, rgba(0,60,90,0.4) 0%, rgba(0,10,24,0.9) 100%)',
      boxShadow: '0 0 50px rgba(0,229,255,0.2), inset 0 0 60px rgba(0,229,255,0.06)',
      fontFamily: 'monospace', overflow: 'hidden',
    }}>
      <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#00e5ff', textShadow: '0 0 18px #00e5ff', letterSpacing: '0.12em' }}>
        全息探员大厅 🔍
      </div>
      <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.45)', marginTop: 7 }}>
        进入全息探员大厅，接受任务，结识同伴
      </div>

      {/* 全息拱门 + 侦探剪影 */}
      <div style={{ position: 'relative', height: 190, margin: '16px 0 12px' }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{
            position: 'absolute', left: '50%', bottom: 0, transform: 'translateX(-50%)',
            width: 190 - i * 34, height: 175 - i * 30,
            borderRadius: '50% 50% 0 0 / 60% 60% 0 0',
            border: `1px solid rgba(0,229,255,${0.5 - i * 0.09})`,
            boxShadow: `0 0 24px rgba(0,229,255,${0.28 - i * 0.05})`,
            animation: `portal-pulse ${2.4 + i * 0.4}s ease-in-out ${i * 0.2}s infinite`,
          }} />
        ))}
        <div style={{
          position: 'absolute', left: '50%', bottom: 6, transform: 'translateX(-50%)',
          width: 36, height: 96, borderRadius: '18px 18px 4px 4px',
          background: 'linear-gradient(180deg, rgba(0,0,0,0.95), rgba(0,40,60,0.7))',
          boxShadow: '0 0 30px rgba(0,229,255,0.5)',
        }} />
      </div>

      <button onClick={onEnter} style={{
        width: '100%', padding: '12px', cursor: 'pointer', borderRadius: 10,
        border: '1px solid rgba(0,229,255,0.6)', background: 'rgba(0,229,255,0.14)',
        color: '#00e5ff', fontFamily: 'monospace', fontWeight: 900,
        letterSpacing: '0.2em', fontSize: '0.85rem', textShadow: '0 0 12px #00e5ff',
      }}>
        进入大厅 ≫
      </button>
      <div style={{ fontSize: '0.5rem', color: 'rgba(255,255,255,0.25)', marginTop: 8, letterSpacing: '0.2em' }}>
        当前主厅 / LOBBY
      </div>
      <style>{`@keyframes portal-pulse{0%,100%{opacity:.55}50%{opacity:1}}`}</style>
    </div>
  );
}
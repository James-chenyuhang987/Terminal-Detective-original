import React from 'react';
import HolographicLobby from '@/components/game/HolographicLobby.jsx';

export default function AgentLobby({ onDeploy, onBack }) {
  return (
    <div style={{ position: 'relative' }}>
      {onBack && (
        <button onClick={onBack} style={{
          position: 'fixed', top: 14, left: 16, zIndex: 90,
          padding: '7px 14px', borderRadius: 9, cursor: 'pointer',
          border: '1px solid rgba(0,229,255,0.45)',
          background: 'rgba(2,10,18,0.72)', backdropFilter: 'blur(10px)',
          color: '#00e5ff', fontFamily: 'monospace', fontSize: '0.62rem', letterSpacing: '0.16em',
          boxShadow: '0 0 18px rgba(0,229,255,0.25)',
        }}>◄ 返回侦探之家</button>
      )}
      <HolographicLobby onDeploy={onDeploy} />
    </div>
  );
}
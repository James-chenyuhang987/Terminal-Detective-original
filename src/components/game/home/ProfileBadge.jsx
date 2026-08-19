import React from 'react';
import { XP_PER_LEVEL } from '@/game/playerProfile';

export default function ProfileBadge({ profile }) {
  const pct = Math.min(100, ((profile.xp || 0) / XP_PER_LEVEL) * 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'monospace' }}>
      <div style={{
        width: 46, height: 46, borderRadius: '50%', display: 'grid', placeItems: 'center',
        border: '2px solid #c5a05988', background: 'radial-gradient(circle, rgba(197,160,89,0.28), rgba(0,0,0,0.7))',
        boxShadow: '0 0 18px rgba(197,160,89,0.35)', fontSize: 20,
      }}>🛡️</div>
      <div>
        <div style={{ fontSize: '0.75rem', color: '#e8c98a', fontWeight: 900, letterSpacing: '0.1em' }}>侦探档案</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
          <span style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.6)' }}>等级 {profile.level}</span>
          <div style={{ width: 110, height: 4, background: 'rgba(255,255,255,0.12)', borderRadius: 2 }}>
            <div style={{ width: `${pct}%`, height: '100%', background: '#00e5ff', boxShadow: '0 0 8px #00e5ff', borderRadius: 2 }} />
          </div>
          <span style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.35)' }}>{profile.xp}/{XP_PER_LEVEL}</span>
        </div>
        <div style={{ fontSize: '0.58rem', color: 'rgba(0,229,255,0.6)', marginTop: 3 }}>◈ {profile.rank_title}</div>
      </div>
    </div>
  );
}
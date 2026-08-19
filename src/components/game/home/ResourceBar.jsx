import React from 'react';
import { ENERGY_MAX } from '@/game/playerProfile';

const fmt = (n) => (n || 0).toLocaleString('en-US');

export default function ResourceBar({ profile, onCheckin, canCheckin }) {
  const items = [
    { icon: '⚡', color: '#ffd34d', val: `${profile.energy}/${ENERGY_MAX}` },
    { icon: '💎', color: '#5fd8ff', val: fmt(profile.diamonds) },
    { icon: '🪙', color: '#e8c98a', val: fmt(profile.gold) },
  ];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'monospace' }}>
      {items.map(it => (
        <div key={it.icon} style={{
          display: 'flex', alignItems: 'center', gap: 7, padding: '5px 12px',
          border: `1px solid ${it.color}40`, borderRadius: 999,
          background: 'rgba(0,0,0,0.5)', fontSize: '0.72rem', color: it.color, fontWeight: 700,
        }}>
          <span>{it.icon}</span><span>{it.val}</span>
          <span onClick={canCheckin ? onCheckin : undefined}
            title={canCheckin ? '每日签到领取' : '今日已签到'}
            style={{
              width: 16, height: 16, borderRadius: '50%', display: 'grid', placeItems: 'center',
              border: `1px solid ${it.color}70`, color: it.color, fontSize: '0.6rem',
              cursor: canCheckin ? 'pointer' : 'default', opacity: canCheckin ? 1 : 0.35,
            }}>+</span>
        </div>
      ))}
    </div>
  );
}
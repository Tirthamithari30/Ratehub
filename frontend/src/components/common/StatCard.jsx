import React from 'react';

export const StatCard = ({ title, value, icon: Icon, subtext, color = 'primary' }) => {
  const colorMap = {
    primary: {
      bg: 'var(--blue-50)',
      icon: 'var(--color-primary-accent)',
      border: 'var(--blue-100)',
    },
    navy: {
      bg: 'var(--slate-100)',
      icon: 'var(--color-primary-navy)',
      border: 'var(--slate-200)',
    },
    amber: {
      bg: 'var(--amber-50)',
      icon: 'var(--color-warning-amber)',
      border: 'var(--amber-100)',
    },
    emerald: {
      bg: 'var(--emerald-50)',
      icon: 'var(--color-success-green)',
      border: 'var(--emerald-100)',
    },
    rose: {
      bg: 'var(--rose-50)',
      icon: 'var(--color-error-red)',
      border: 'var(--rose-100)',
    },
  };

  const scheme = colorMap[color] || colorMap.primary;

  return (
    <div className="card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
          {title}
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', lineHeight: 1.1 }}>
          {value}
        </div>
        {subtext && (
          <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>
            {subtext}
          </div>
        )}
      </div>

      {Icon && (
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: scheme.bg,
          border: `1px solid ${scheme.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: scheme.icon,
          flexShrink: 0,
        }}>
          <Icon size={24} />
        </div>
      )}
    </div>
  );
};

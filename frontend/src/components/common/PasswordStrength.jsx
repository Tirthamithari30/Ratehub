import React from 'react';
import { Check, X } from 'lucide-react';
import { calculatePasswordStrength } from '../../utils/validators';

export const PasswordStrength = ({ password = '' }) => {
  if (!password) return null;

  const { label, color, percentage, criteria } = calculatePasswordStrength(password);

  return (
    <div className="strength-meter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
        <span style={{ color: 'var(--text-muted)' }}>Password Strength:</span>
        <span style={{ fontWeight: 700, color }}>{label}</span>
      </div>

      <div className="strength-bar-bg">
        <div
          className="strength-bar-fill"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
          }}
        />
      </div>

      <div className="strength-criteria">
        <div className={`criteria-item ${criteria.length ? 'valid' : ''}`}>
          {criteria.length ? <Check size={13} color="var(--emerald-600)" /> : <X size={13} color="var(--slate-400)" />}
          <span>8–16 Characters</span>
        </div>

        <div className={`criteria-item ${criteria.uppercase ? 'valid' : ''}`}>
          {criteria.uppercase ? <Check size={13} color="var(--emerald-600)" /> : <X size={13} color="var(--slate-400)" />}
          <span>1 Uppercase Letter</span>
        </div>

        <div className={`criteria-item ${criteria.specialChar ? 'valid' : ''}`}>
          {criteria.specialChar ? <Check size={13} color="var(--emerald-600)" /> : <X size={13} color="var(--slate-400)" />}
          <span>1 Special Character</span>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { AlertCircle } from 'lucide-react';

export const FormInput = ({
  label,
  name,
  type = 'text',
  value = '',
  onChange,
  placeholder = '',
  error = null,
  helperText = null,
  maxLength = null,
  minLength = null,
  required = false,
  as = 'input', // 'input' or 'textarea'
  rows = 3,
  leftIcon = null,
  rightIcon = null,
  onRightIconClick = null,
  disabled = false,
  autoComplete = 'off',
}) => {
  const currentLength = typeof value === 'string' ? value.length : 0;
  const isNearLimit = maxLength && currentLength > maxLength * 0.85;
  const isLimitReached = maxLength && currentLength >= maxLength;

  return (
    <div className="form-group">
      {(label || maxLength) && (
        <div className="form-label-row">
          {label && (
            <label htmlFor={name} className="form-label">
              {label} {required && <span style={{ color: 'var(--rose-500)' }}>*</span>}
            </label>
          )}

          {maxLength && (
            <span
              className={`form-counter ${isLimitReached ? 'limit-reached' : isNearLimit ? 'limit-near' : ''}`}
            >
              {currentLength} / {maxLength} characters
              {minLength && currentLength < minLength && currentLength > 0 && (
                <span style={{ marginLeft: '4px', color: 'var(--amber-600)' }}>
                  (min {minLength})
                </span>
              )}
            </span>
          )}
        </div>
      )}

      <div className={`input-with-icon ${leftIcon ? 'has-left-icon' : ''}`}>
        {leftIcon && <span className="input-icon-left">{leftIcon}</span>}

        {as === 'textarea' ? (
          <textarea
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            maxLength={maxLength}
            rows={rows}
            disabled={disabled}
            className={`form-control ${error ? 'has-error' : ''}`}
            style={{ resize: 'vertical' }}
          />
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            maxLength={maxLength}
            disabled={disabled}
            autoComplete={autoComplete}
            className={`form-control ${error ? 'has-error' : ''}`}
            style={{ paddingRight: rightIcon ? '2.6rem' : '0.875rem' }}
          />
        )}

        {rightIcon && (
          <span
            className="input-icon-right"
            onClick={onRightIconClick}
            style={{ cursor: onRightIconClick ? 'pointer' : 'default' }}
          >
            {rightIcon}
          </span>
        )}
      </div>

      {error && (
        <div className="form-error" role="alert">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {!error && helperText && (
        <div className="form-helper">{helperText}</div>
      )}
    </div>
  );
};

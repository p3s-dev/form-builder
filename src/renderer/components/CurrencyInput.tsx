import { useState, useEffect } from 'react';
import type { RendererComponentProps } from '../types';

export function CurrencyInput({
  value,
  onChange,
  onBlur,
  uiField,
  error,
  disabled,
}: RendererComponentProps) {
  const currency = (uiField.component?.props?.currency as string) ?? 'GBP';
  const symbol = currency === 'GBP' ? '£' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '';

  // Local raw text state for smooth editing
  const [rawValue, setRawValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Sync from external value when not focused
  useEffect(() => {
    if (!isFocused) {
      if (value == null || value === '') {
        setRawValue('');
      } else {
        setRawValue(String(Number(value).toFixed(2)));
      }
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    // Allow only numbers and one decimal point
    if (!/^\d*\.?\d{0,2}$/.test(text)) return;
    setRawValue(text);

    const num = parseFloat(text);
    if (text === '' || text === '.') {
      onChange(undefined);
    } else if (!isNaN(num)) {
      onChange(num);
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    // Remove formatting on focus
    if (value != null) {
      setRawValue(String(Number(value)));
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    // Format on blur
    if (value != null && value !== '') {
      setRawValue(String(Number(value).toFixed(2)));
    }
    onBlur();
  };

  const displayValue = isFocused ? rawValue : rawValue ? `${symbol}${rawValue}` : '';

  return (
    <div className="currency-input-wrapper">
      {symbol && !isFocused && <span className="currency-symbol">{symbol}</span>}
      <input
        type="text"
        inputMode="decimal"
        id={uiField.fieldId}
        name={uiField.fieldId}
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={uiField.placeholder ?? (isFocused ? '0.00' : `${symbol}0.00`)}
        disabled={disabled}
        className={`form-input currency-input ${error ? 'has-error' : ''}`}
      />
    </div>
  );
}

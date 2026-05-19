import type { RendererComponentProps } from '../types';

export function DatePicker({
  value,
  onChange,
  onBlur,
  uiField,
  error,
  disabled,
}: RendererComponentProps) {
  // value comes in as YYYY-MM-DD string
  const dateValue =
    value instanceof Date
      ? value.toISOString().split('T')[0]
      : typeof value === 'string'
      ? value
      : '';

  return (
    <input
      type="date"
      id={uiField.fieldId}
      name={uiField.fieldId}
      value={dateValue}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      disabled={disabled}
      className={`form-input ${error ? 'has-error' : ''}`}
    />
  );
}

import type { RendererComponentProps } from '../types';

export function Checkbox({
  value,
  onChange,
  onBlur,
  uiField,
  error,
  disabled,
}: RendererComponentProps) {
  return (
    <label className={`checkbox-label ${error ? 'has-error' : ''}`}>
      <input
        type="checkbox"
        id={uiField.fieldId}
        name={uiField.fieldId}
        checked={Boolean(value)}
        onChange={(e) => onChange(e.target.checked)}
        onBlur={onBlur}
        disabled={disabled}
        className="checkbox-input"
      />
      <span>{uiField.label}</span>
    </label>
  );
}

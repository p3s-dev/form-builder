import type { RendererComponentProps } from '../types';

export function Select({
  value,
  onChange,
  onBlur,
  uiField,
  validationField,
  error,
  disabled,
}: RendererComponentProps) {
  const allowedValues = validationField.validation?.allowedValues ?? [];

  return (
    <select
      id={uiField.fieldId}
      name={uiField.fieldId}
      value={(value as string) ?? ''}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      disabled={disabled}
      className={`form-select ${error ? 'has-error' : ''}`}
    >
      <option value="" disabled>
        Select an option
      </option>
      {allowedValues.map((val) => (
        <option key={val} value={val}>
          {val}
        </option>
      ))}
    </select>
  );
}

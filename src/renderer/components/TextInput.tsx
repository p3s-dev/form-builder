import type { RendererComponentProps } from '../types';

export function TextInput({
  value,
  onChange,
  onBlur,
  uiField,
  error,
  disabled,
}: RendererComponentProps) {
  return (
    <input
      type="text"
      id={uiField.fieldId}
      name={uiField.fieldId}
      value={(value as string) ?? ''}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={uiField.placeholder}
      disabled={disabled}
      className={`form-input ${error ? 'has-error' : ''} ${
        uiField.component?.variant === 'uppercase' ? 'uppercase' : ''
      }`}
    />
  );
}

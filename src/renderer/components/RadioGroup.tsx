import type { RendererComponentProps } from '../types';

interface RadioOption {
  value: string;
  label: string;
}

export function RadioGroup({
  value,
  onChange,
  onBlur,
  uiField,
  error,
  disabled,
}: RendererComponentProps) {
  const options = (uiField.component?.props?.options as RadioOption[]) ?? [];

  return (
    <div className={`radio-group ${error ? 'has-error' : ''}`} onBlur={onBlur}>
      {options.map((option) => (
        <label key={option.value} className="radio-label">
          <input
            type="radio"
            name={uiField.fieldId}
            value={option.value}
            checked={
              value === option.value ||
              String(value) === option.value
            }
            onChange={() =>
              onChange(
                option.value === 'true'
                  ? true
                  : option.value === 'false'
                  ? false
                  : option.value
              )
            }
            disabled={disabled}
            className="radio-input"
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

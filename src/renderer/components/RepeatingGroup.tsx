import { useFieldArray, Controller } from 'react-hook-form';
import type { RepeatingGroupRendererProps } from '../types';
import type { FieldDefinition } from '../../types/form';

export function RepeatingGroup({
  name,
  uiField,
  validationField,
  control,
  error,
  disabled,
}: RepeatingGroupRendererProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name,
  });

  const childFields = validationField.fields ?? [];
  const addLabel =
    (uiField.component?.props?.addButtonLabel as string) ?? 'Add item';
  const removeLabel =
    (uiField.component?.props?.removeButtonLabel as string) ?? 'Remove';

  const handleAdd = () => {
    const defaults: Record<string, unknown> = {};
    for (const child of childFields) {
      defaults[child.fieldId] =
        child.defaultValue !== undefined ? child.defaultValue : getDefaultForType(child);
    }
    append(defaults);
  };

  return (
    <div className={`repeating-group ${error ? 'has-error' : ''}`}>
      {error?.message && <div className="field-error">{error.message}</div>}
      {fields.length === 0 && (
        <p className="empty-message">No items added yet.</p>
      )}

      {fields.map((field, index) => (
        <div key={field.id} className="repeating-item">
          <div className="repeating-item-fields">
            {childFields.map((childField) => (
              <ChildField
                key={childField.fieldId}
                parentName={name}
                index={index}
                childField={childField}
                control={control}
                disabled={disabled}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => remove(index)}
            disabled={disabled}
            className="btn-secondary btn-small"
          >
            {removeLabel}
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAdd}
        disabled={disabled}
        className="btn-secondary"
      >
        {addLabel}
      </button>
    </div>
  );
}

function ChildField({
  parentName,
  index,
  childField,
  control,
  disabled,
}: {
  parentName: string;
  index: number;
  childField: FieldDefinition;
  control: import('react-hook-form').Control;
  disabled?: boolean;
}) {
  const name = `${parentName}.${index}.${childField.fieldId}`;

  return (
    <div className="repeating-child-field">
      <label htmlFor={name} className="form-label small">
        {childField.fieldId}
        {childField.required && <span className="required"> *</span>}
      </label>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <ChildInput
            field={field}
            fieldState={fieldState}
            childField={childField}
            disabled={disabled}
          />
        )}
      />
    </div>
  );
}

function ChildInput({
  field,
  fieldState,
  childField,
  disabled,
}: {
  field: {
    name: string;
    value: unknown;
    onChange: (value: unknown) => void;
    onBlur: () => void;
  };
  fieldState: { error?: { message?: string } | null };
  childField: FieldDefinition;
  disabled?: boolean;
}) {
  const hasError = Boolean(fieldState.error);

  if (childField.type === 'enum') {
    const options = childField.validation?.allowedValues ?? [];
    return (
      <select
        id={field.name}
        value={(field.value as string) ?? ''}
        onChange={(e) => field.onChange(e.target.value)}
        onBlur={field.onBlur}
        disabled={disabled}
        className={`form-select ${hasError ? 'has-error' : ''}`}
      >
        <option value="" disabled>
          Select...
        </option>
        {options.map((val) => (
          <option key={val} value={val}>
            {val}
          </option>
        ))}
      </select>
    );
  }

  if (childField.type === 'boolean') {
    return (
      <label className="checkbox-label">
        <input
          type="checkbox"
          id={field.name}
          checked={Boolean(field.value)}
          onChange={(e) => field.onChange(e.target.checked)}
          onBlur={field.onBlur}
          disabled={disabled}
          className="checkbox-input"
        />
        <span>Yes</span>
      </label>
    );
  }

  return (
    <input
      type={getInputType(childField.type)}
      id={field.name}
      value={(field.value as string | number) ?? ''}
      onChange={(e) => {
        const val =
          childField.type === 'number' ||
          childField.type === 'currency' ||
          childField.type === 'percentage'
            ? parseFloat(e.target.value)
            : e.target.value;
        field.onChange(isNaN(val as number) ? e.target.value : val);
      }}
      onBlur={field.onBlur}
      disabled={disabled}
      className={`form-input ${hasError ? 'has-error' : ''}`}
    />
  );
}

function getInputType(fieldType: string): string {
  switch (fieldType) {
    case 'number':
    case 'currency':
    case 'percentage':
      return 'number';
    case 'boolean':
      return 'checkbox';
    case 'date':
      return 'date';
    default:
      return 'text';
  }
}

function getDefaultForType(field: FieldDefinition): unknown {
  switch (field.type) {
    case 'string':
    case 'enum':
    case 'date':
      return '';
    case 'number':
    case 'currency':
    case 'percentage':
      return undefined;
    case 'boolean':
      return false;
    default:
      return '';
  }
}

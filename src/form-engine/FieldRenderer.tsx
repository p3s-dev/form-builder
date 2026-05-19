import { useMemo } from 'react';
import { Controller } from 'react-hook-form';
import type { FieldDefinition, UIField } from '../types/form';
import type { FormRenderer, UseFormEngineResult } from './types';

interface FieldRendererProps {
  uiField: UIField;
  validationField: FieldDefinition | undefined;
  engine: UseFormEngineResult;
  renderer: FormRenderer;
}

export function FieldRenderer({
  uiField,
  validationField,
  engine,
  renderer,
}: FieldRendererProps) {
  const { form, evaluateConditionGroup } = engine;

  const isVisible = useMemo(() => {
    if (uiField.visibility === 'required') {
      if (!validationField) return true;
      if (validationField.required === true) return true;
      if (!validationField.required) return false;
      return evaluateConditionGroup(validationField.required);
    }
    return evaluateConditionGroup(uiField.visibility);
  }, [evaluateConditionGroup, uiField.visibility, validationField]);

  const isDisabled = useMemo(
    () => !evaluateConditionGroup(uiField.disabled),
    [evaluateConditionGroup, uiField.disabled]
  );

  const isRequired = useMemo(() => {
    if (!validationField) return false;
    if (validationField.required === true) return true;
    if (!validationField.required) return false;
    return evaluateConditionGroup(validationField.required);
  }, [evaluateConditionGroup, validationField]);

  if (!isVisible || !validationField) {
    return null;
  }

  const name = uiField.fieldId;
  const fieldError = form.formState.errors[name];
  const errorMessage = fieldError?.message as string | undefined;

  // Repeating groups use useFieldArray
  if (validationField.type === 'repeatingGroup') {
    return (
      <RepeatingGroupField
        name={name}
        uiField={uiField}
        validationField={validationField}
        engine={engine}
        renderer={renderer}
        disabled={isDisabled}
        isRequired={isRequired}
        errorMessage={errorMessage}
      />
    );
  }

  const componentType = uiField.component?.type ?? 'text-input';
  const Component = renderer.components[componentType];

  if (!Component) {
    console.warn(`No renderer registered for component type: ${componentType}`);
    return null;
  }

  const isCheckbox = componentType === 'checkbox';

  return (
    <div className={`form-field width-${uiField.width ?? 'full'}`}>
      {!isCheckbox && uiField.label && (
        <label htmlFor={name} className="form-label">
          {uiField.label}
          {isRequired && <span className="required"> *</span>}
        </label>
      )}
      {uiField.hint && <div className="form-hint">{uiField.hint}</div>}
      <Controller
        name={name}
        control={form.control}
        render={({ field, fieldState }) => (
          <Component
            name={name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            uiField={uiField}
            validationField={validationField}
            error={fieldState.error}
            disabled={isDisabled}
          />
        )}
      />
      {errorMessage && <div className="field-error">{errorMessage}</div>}
      {uiField.helpText && <div className="form-help-text">{uiField.helpText}</div>}
    </div>
  );
}

function RepeatingGroupField({
  name,
  uiField,
  validationField,
  engine,
  renderer,
  disabled,
  isRequired,
  errorMessage,
}: {
  name: string;
  uiField: UIField;
  validationField: FieldDefinition;
  engine: UseFormEngineResult;
  renderer: FormRenderer;
  disabled: boolean;
  isRequired: boolean;
  errorMessage?: string;
}) {
  const { form } = engine;
  const componentType = uiField.component?.type ?? 'repeating-group';
  const Component = renderer.repeatingGroups[componentType];

  if (!Component) {
    console.warn(
      `No repeating group renderer registered for type: ${componentType}`
    );
    return null;
  }

  return (
    <div className={`form-field width-${uiField.width ?? 'full'}`}>
      {uiField.label && (
        <label className="form-label">
          {uiField.label}
          {isRequired && <span className="required"> *</span>}
        </label>
      )}
      {uiField.hint && <div className="form-hint">{uiField.hint}</div>}
      <Component
        name={name}
        uiField={uiField}
        validationField={validationField}
        control={form.control}
        disabled={disabled}
        error={errorMessage ? { message: errorMessage } : null}
      />
      {errorMessage && <div className="field-error">{errorMessage}</div>}
      {uiField.helpText && <div className="form-help-text">{uiField.helpText}</div>}
    </div>
  );
}

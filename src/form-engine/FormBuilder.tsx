import { useMemo, useState } from 'react';
import type { FieldErrors } from 'react-hook-form';
import type { FormUI, FormValidation } from '../types/form';
import { useFormEngine } from './useFormEngine';
import { SectionRenderer } from './SectionRenderer';
import type { FormRenderer } from './types';

interface FieldErrorItem {
  field: string;
  message: string;
}

interface FormBuilderProps {
  validation: FormValidation;
  ui: FormUI;
  renderer: FormRenderer;
  onSubmit?: (values: Record<string, unknown>) => void;
  className?: string;
}

export function FormBuilder({
  validation,
  ui,
  renderer,
  onSubmit,
  className,
}: FormBuilderProps) {
  const engine = useFormEngine({
    validation,
    ui,
    renderer,
    onSubmit,
  });

  const { form } = engine;
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitErrorList, setSubmitErrorList] = useState<FieldErrorItem[]>([]);

  const validationFields = useMemo(() => {
    const map = new Map<string, import('../types/form').FieldDefinition>();
    function addFields(fields: import('../types/form').FieldDefinition[]) {
      for (const field of fields) {
        map.set(field.fieldId, field);
        if (field.fields) {
          addFields(field.fields);
        }
      }
    }
    addFields(validation.fields);
    return map;
  }, [validation.fields]);

  const handleValid = (data: Record<string, unknown>) => {
    setSubmitError(null);
    setSubmitErrorList([]);
    onSubmit?.(data);
  };

  const handleInvalid = (errors: FieldErrors) => {
    const errorList = flattenErrors(errors);
    const count = errorList.length;
    setSubmitError(
      `Please fix ${count} error${count === 1 ? '' : 's'} before submitting.`
    );
    setSubmitErrorList(errorList);
  };

  const handleSubmit = form.handleSubmit(handleValid, handleInvalid);

  return (
    <form
      onSubmit={handleSubmit}
      className={`form-builder ${className ?? ''}`}
      noValidate
    >
      {ui.title && <h1 className="form-title">{ui.title}</h1>}
      {ui.description && (
        <p className="form-description">{ui.description}</p>
      )}

      <div className="form-sections">
        {ui.layout.sections.map((section) => (
          <SectionRenderer
            key={section.sectionId}
            section={section}
            validationFields={validationFields}
            engine={engine}
            renderer={renderer}
          />
        ))}
      </div>

      {submitError && (
        <div className="form-submit-error">
          <div className="form-submit-error-title">{submitError}</div>
          {submitErrorList.length > 0 && (
            <ul className="form-submit-error-list">
              {submitErrorList.map((err, i) => (
                <li key={i}>
                  <strong>{err.field}:</strong> {err.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn-primary">
          Submit
        </button>
      </div>
    </form>
  );
}

function flattenErrors(errors: FieldErrors, prefix = ''): FieldErrorItem[] {
  const result: FieldErrorItem[] = [];

  for (const [key, value] of Object.entries(errors)) {
    if (!value) continue;
    const path = prefix ? `${prefix}.${key}` : key;

    if (value.message) {
      result.push({
        field: path,
        message: String(value.message),
      });
    }

    if (typeof value === 'object' && !value.message) {
      result.push(...flattenErrors(value as FieldErrors, path));
    }
  }

  return result;
}

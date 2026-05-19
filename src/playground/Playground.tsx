import { useState, useCallback } from 'react';
import { FormBuilder } from '../form-engine';
import { defaultRenderer } from '../renderer';
import type { FormValidation, FormUI } from '../types/form';
import validationSchema from '../../examples/self-assessment/validation.json';
import uiSchema from '../../examples/self-assessment/ui.json';
import { JsonEditor } from './JsonEditor';
import { ResizableSplit } from './ResizableSplit';
import { ResultModal } from './ResultModal';
import '../form-engine/form-styles.css';
import './playground.css';

const defaultValidationText = JSON.stringify(validationSchema, null, 2);
const defaultUiText = JSON.stringify(uiSchema, null, 2);

export function Playground() {
  const [validationText, setValidationText] = useState(defaultValidationText);
  const [uiText, setUiText] = useState(defaultUiText);

  const [validation, setValidation] = useState<FormValidation | null>(
    validationSchema as unknown as FormValidation
  );
  const [ui, setUi] = useState<FormUI | null>(uiSchema as unknown as FormUI);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [uiError, setUiError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [submittedData, setSubmittedData] = useState<Record<string, unknown> | null>(null);

  const handleValidationChange = useCallback(
    (text: string, parsed: unknown | null) => {
      setValidationText(text);
      if (parsed === null) {
        setValidationError('Invalid JSON');
        return;
      }
      try {
        const v = parsed as FormValidation;
        if (!v.formId || !v.version || !Array.isArray(v.fields)) {
          setValidationError('Missing required fields: formId, version, or fields');
          return;
        }
        setValidation(v);
        setValidationError(null);
      } catch {
        setValidationError('Invalid validation schema');
      }
    },
    []
  );

  const handleUiChange = useCallback(
    (text: string, parsed: unknown | null) => {
      setUiText(text);
      if (parsed === null) {
        setUiError('Invalid JSON');
        return;
      }
      try {
        const u = parsed as FormUI;
        if (!u.formId || !u.version || !u.layout?.sections) {
          setUiError('Missing required fields: formId, version, or layout.sections');
          return;
        }
        setUi(u);
        setUiError(null);
      } catch {
        setUiError('Invalid UI schema');
      }
    },
    []
  );

  const handleSubmit = (values: Record<string, unknown>) => {
    setSubmittedData(values);
    setModalOpen(true);
  };

  const isFormReady =
    validation !== null &&
    ui !== null &&
    validationError === null &&
    uiError === null;

  const sidebar = (
    <div className="playground-sidebar">
      <div className="playground-editor-panel">
        <JsonEditor
          title="Validation Definition"
          value={validationText}
          onChange={handleValidationChange}
        />
      </div>
      <div className="playground-editor-panel">
        <JsonEditor
          title="UI Definition"
          value={uiText}
          onChange={handleUiChange}
        />
      </div>
    </div>
  );

  const preview = (
    <div className="playground-preview">
      <div className="playground-preview-header">
        <span className="playground-preview-title">Form Preview</span>
        {!isFormReady && (
          <span className="playground-preview-status">
            Fix JSON errors to preview
          </span>
        )}
      </div>
      <div className="playground-preview-content">
        {isFormReady ? (
          <FormBuilder
            validation={validation}
            ui={ui}
            renderer={defaultRenderer}
            onSubmit={handleSubmit}
          />
        ) : (
          <div className="playground-preview-placeholder">
            <p>
              {validationError || uiError || 'Waiting for valid schema...'}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="playground">
      <ResizableSplit left={sidebar} right={preview} initialSplit={45} />
      <ResultModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        data={submittedData}
      />
    </div>
  );
}

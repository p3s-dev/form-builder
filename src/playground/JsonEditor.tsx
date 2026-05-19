import { useState, useCallback } from 'react';

interface JsonEditorProps {
  title: string;
  value: string;
  onChange: (text: string, parsed: unknown | null) => void;
}

export function JsonEditor({ title, value, onChange }: JsonEditorProps) {
  const [parseError, setParseError] = useState<string | null>(null);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const text = e.target.value;
      try {
        const parsed = JSON.parse(text);
        setParseError(null);
        onChange(text, parsed);
      } catch (err) {
        setParseError(err instanceof Error ? err.message : 'Invalid JSON');
        onChange(text, null);
      }
    },
    [onChange]
  );

  return (
    <div className={`json-editor ${parseError ? 'has-error' : ''}`}>
      <div className="json-editor-header">
        <span className="json-editor-title">{title}</span>
        {parseError ? (
          <span className="json-editor-status error">Invalid JSON</span>
        ) : (
          <span className="json-editor-status valid">Valid JSON</span>
        )}
      </div>
      <textarea
        className="json-editor-textarea"
        value={value}
        onChange={handleChange}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
      />
      {parseError && (
        <div className="json-editor-error">{parseError}</div>
      )}
    </div>
  );
}

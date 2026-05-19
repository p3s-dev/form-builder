import { useMemo } from 'react';
import type { Section } from '../types/form';
import { FieldRenderer } from './FieldRenderer';
import type { FormRenderer, UseFormEngineResult } from './types';

interface SectionRendererProps {
  section: Section;
  validationFields: Map<string, import('../types/form').FieldDefinition>;
  engine: UseFormEngineResult;
  renderer: FormRenderer;
}

export function SectionRenderer({
  section,
  validationFields,
  engine,
  renderer,
}: SectionRendererProps) {
  const { evaluateConditionGroup } = engine;

  const isVisible = useMemo(
    () => evaluateConditionGroup(section.visibility),
    [evaluateConditionGroup, section.visibility]
  );

  if (!isVisible) {
    return null;
  }

  return (
    <section className="form-section" data-section-id={section.sectionId}>
      <div className="section-header">
        <h2 className="section-title">{section.title}</h2>
        {section.description && (
          <p className="section-description">{section.description}</p>
        )}
      </div>
      <div className="section-fields">
        {section.fields.map((uiField) => (
          <FieldRenderer
            key={uiField.fieldId}
            uiField={uiField}
            validationField={validationFields.get(uiField.fieldId)}
            engine={engine}
            renderer={renderer}
          />
        ))}
      </div>
    </section>
  );
}

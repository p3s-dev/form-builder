export type LayoutType = 'single-page' | 'multi-page' | 'wizard';

export type Width = 'full' | 'half' | 'third' | 'quarter';

export type ConditionOperator =
  | 'equals'
  | 'notEquals'
  | 'greaterThan'
  | 'lessThan'
  | 'greaterThanOrEqual'
  | 'lessThanOrEqual'
  | 'in'
  | 'notIn'
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'isEmpty'
  | 'isNotEmpty';

export interface Condition {
  /** The field whose value is being evaluated */
  fieldId: string;
  /** Comparison operator */
  operator: ConditionOperator;
  /** Value to compare against. Not required for isEmpty / isNotEmpty */
  value?: unknown;
}

export interface ConditionGroup {
  /** Logical operator combining the conditions */
  operator: 'and' | 'or';
  /** List of conditions or nested condition groups */
  conditions: (Condition | ConditionGroup)[];
}

export interface ComponentHint {
  /** Framework-agnostic component identifier. The renderer maps this to a concrete component. */
  type: string;
  /** Optional style variant (e.g. 'large', 'compact') */
  variant?: string;
  /** Additional properties passed through to the renderer component */
  props?: Record<string, unknown>;
}

export interface UIField {
  /** References a fieldId from the validation schema */
  fieldId: string;
  /** Human-readable label for the field */
  label?: string;
  /** Short hint displayed below or beside the label */
  hint?: string;
  /** Longer explanatory text, e.g. for a tooltip or expandable panel */
  helpText?: string;
  /** Placeholder text for input fields */
  placeholder?: string;
  /** Framework-agnostic component hint */
  component?: ComponentHint;
  /** Suggested width of the field within its container */
  width?: Width;
  /** Rules that determine whether this field is shown.
   *  Set to `"required"` to inherit visibility from the validation schema's required conditions
   *  (show when required, hide when not). */
  visibility?: ConditionGroup | 'required';
  /** Rules that determine whether this field is disabled (greyed out but visible) */
  disabled?: ConditionGroup;
  /** Custom validation error messages keyed by rule name (e.g. minLength, pattern) */
  validationMessages?: Record<string, string>;
  /** Explicit ordering index within the section */
  order?: number;
}

export interface Section {
  /** Unique identifier for this section */
  sectionId: string;
  /** Section title displayed to the user */
  title: string;
  /** Optional subtitle or introductory text */
  description?: string;
  /** Explicit ordering index */
  order?: number;
  /** Optional visibility rules for the entire section */
  visibility?: ConditionGroup;
  /** Fields displayed in this section */
  fields: UIField[];
}

export interface FormLayout {
  /** Overall layout strategy for the form */
  type?: LayoutType;
  /** Ordered list of sections (pages) containing fields */
  sections: Section[];
}

export interface FormUI {
  /** Unique identifier for this form. Must match the companion validation definition */
  formId: string;
  /** Semantic version of this form definition. Must match the companion validation definition */
  version: string;
  /** Human-readable title displayed at the top of the form */
  title?: string;
  /** Optional subtitle or introductory text */
  description?: string;
  /** Layout and field configuration */
  layout: FormLayout;
}

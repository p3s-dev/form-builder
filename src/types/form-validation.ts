export type FieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'date'
  | 'datetime'
  | 'enum'
  | 'array'
  | 'currency'
  | 'percentage'
  | 'object'
  | 'repeatingGroup';

export interface ValidationRules {
  /** Minimum character length for string fields */
  minLength?: number;
  /** Maximum character length for string fields */
  maxLength?: number;
  /** ECMA-262 regular expression pattern for string validation */
  pattern?: string;
  /** Minimum value (number) or earliest date (ISO string) */
  min?: number | string;
  /** Maximum value (number) or latest date (ISO string) */
  max?: number | string;
  /** Total number of digits for decimal numbers (e.g. 10 for DECIMAL(10,2)) */
  precision?: number;
  /** Number of digits after the decimal point (e.g. 2 for DECIMAL(10,2)) */
  scale?: number;
  /** List of allowed string values for enum or array fields */
  allowedValues?: string[];
  /** Minimum number of items for array or repeatingGroup fields */
  minItems?: number;
  /** Maximum number of items for array or repeatingGroup fields */
  maxItems?: number;
  /** Whether array items must be unique */
  uniqueItems?: boolean;
}

export interface FieldDefinition {
  /** Unique identifier for this field within the form */
  fieldId: string;
  /** Data type of the field */
  type: FieldType;
  /** Whether this field must have a value. Can be a boolean or a condition group evaluated at runtime. */
  required?: boolean | import('./form-ui').ConditionGroup;
  /** Default value for this field */
  defaultValue?: unknown;
  /** For array fields, defines the type of each array element */
  itemType?: FieldDefinition;
  /** For object or repeatingGroup fields, defines nested child fields */
  fields?: FieldDefinition[];
  /** Validation rules for this field */
  validation?: ValidationRules;
}

export interface FormValidation {
  /** Unique identifier for this form. Must match the companion UI definition */
  formId: string;
  /** Semantic version of this form definition. Must match the companion UI definition */
  version: string;
  /** Human-readable title of the form */
  title: string;
  /** Ordered list of field definitions */
  fields: FieldDefinition[];
}

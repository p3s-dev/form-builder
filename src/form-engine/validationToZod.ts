import { z } from 'zod';
import type { FieldDefinition, FormValidation, ValidationRules } from '../types/form';
import type { ConditionGroup } from '../types/form-ui';
import { evaluateConditionGroup } from './evaluateCondition';

export function validationToZodSchema(validation: FormValidation): z.ZodObject<Record<string, z.ZodTypeAny>> {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of validation.fields) {
    shape[field.fieldId] = fieldToZod(field);
  }

  // Collect top-level fields with conditional required rules
  const conditionalRequiredFields: { fieldId: string; condition: ConditionGroup }[] = [];
  for (const field of validation.fields) {
    if (field.required && typeof field.required === 'object') {
      conditionalRequiredFields.push({ fieldId: field.fieldId, condition: field.required });
    }
  }

  let schema = z.object(shape);

  if (conditionalRequiredFields.length > 0) {
    schema = schema.superRefine((data, ctx) => {
      for (const { fieldId, condition } of conditionalRequiredFields) {
        const isRequired = evaluateConditionGroup(condition, data as Record<string, unknown>);
        if (isRequired && isEmptyValue((data as Record<string, unknown>)[fieldId])) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [fieldId],
            message: 'Required',
          });
        }
      }
    });
  }

  return schema;
}

function fieldToZod(field: FieldDefinition): z.ZodTypeAny {
  const isBoolRequired = field.required === true;
  const isConditionalRequired = field.required && typeof field.required === 'object';
  const isRequired = isBoolRequired || isConditionalRequired;

  let schema = baseTypeToZod(field);
  schema = applyValidationRules(schema, field.validation, isRequired);

  // Only boolean required is handled at the schema level.
  // Condition-based required is handled by superRefine at the object level,
  // so those fields are always optional in the base schema.
  if (!isBoolRequired || isConditionalRequired) {
    schema = schema.optional();

    // Preprocess empty strings to undefined for string-based types.
    // Hidden optional fields default to '', which would fail pattern/enum checks.
    if (field.type === 'string' || field.type === 'enum' || field.type === 'date' || field.type === 'datetime') {
      schema = z.preprocess((val) => {
        if (val === '' || val === null) return undefined;
        return val;
      }, schema);
    }
  }

  return schema;
}

function baseTypeToZod(field: FieldDefinition): z.ZodTypeAny {
  switch (field.type) {
    case 'string':
      return z.string();
    case 'number':
      return z.number();
    case 'boolean':
      return z.boolean();
    case 'date':
      return z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format');
    case 'datetime':
      return z.string().datetime({ message: 'Invalid datetime format' });
    case 'enum': {
      const values = field.validation?.allowedValues;
      if (values && values.length > 0) {
        return z.enum(values as [string, ...string[]]);
      }
      return z.string();
    }
    case 'array': {
      const itemSchema = field.itemType ? fieldToZod(field.itemType) : z.unknown();
      return z.array(itemSchema);
    }
    case 'currency':
      return z.number();
    case 'percentage':
      return z.number();
    case 'object': {
      const shape: Record<string, z.ZodTypeAny> = {};
      if (field.fields) {
        for (const child of field.fields) {
          shape[child.fieldId] = fieldToZod(child);
        }
      }
      return z.object(shape);
    }
    case 'repeatingGroup': {
      const shape: Record<string, z.ZodTypeAny> = {};
      if (field.fields) {
        for (const child of field.fields) {
          shape[child.fieldId] = fieldToZod(child);
        }
      }
      return z.array(z.object(shape));
    }
    default:
      return z.unknown();
  }
}

function applyValidationRules(
  schema: z.ZodTypeAny,
  rules?: ValidationRules,
  isRequired = false
): z.ZodTypeAny {
  if (!rules) return schema;

  // String rules
  if (schema instanceof z.ZodString || schema.constructor.name === 'ZodString') {
    let s = schema as z.ZodString;
    if (rules.minLength != null) s = s.min(rules.minLength);
    if (rules.maxLength != null) s = s.max(rules.maxLength);
    if (rules.pattern) s = s.regex(new RegExp(rules.pattern));
    schema = s;
  }

  // Number rules (number, currency, percentage)
  if (
    schema instanceof z.ZodNumber ||
    schema.constructor.name === 'ZodNumber'
  ) {
    let n = schema as z.ZodNumber;
    if (rules.min != null && typeof rules.min === 'number') n = n.min(rules.min);
    if (rules.max != null && typeof rules.max === 'number') n = n.max(rules.max);
    if (rules.scale != null && rules.scale > 0) {
      const step = Math.pow(10, -rules.scale);
      n = n.multipleOf(step);
    }
    schema = n;
  }

  // Array rules
  if (schema instanceof z.ZodArray || schema.constructor.name === 'ZodArray') {
    let a = schema as z.ZodArray<z.ZodTypeAny>;
    // minItems only makes sense for required arrays.
    // Optional arrays default to [] via useFieldArray, which would fail minItems.
    if (isRequired && rules.minItems != null) a = a.min(rules.minItems);
    if (rules.maxItems != null) a = a.max(rules.maxItems);
    if (rules.uniqueItems) {
      a = a.refine((items) => new Set(items).size === items.length, {
        message: 'Items must be unique',
      }) as unknown as z.ZodArray<z.ZodTypeAny>;
    }
    schema = a;
  }

  // allowedValues for boolean (e.g. must be true)
  if (
    schema instanceof z.ZodBoolean ||
    schema.constructor.name === 'ZodBoolean'
  ) {
    if (rules.allowedValues) {
      const vals = rules.allowedValues;
      if (vals.length === 1 && vals[0] === 'true') {
        schema = (schema as z.ZodBoolean).refine((v) => v === true, {
          message: 'This field must be checked',
        });
      }
    }
  }

  return schema;
}

export function buildDefaultValues(
  validation: FormValidation
): Record<string, unknown> {
  const defaults: Record<string, unknown> = {};

  for (const field of validation.fields) {
    if (field.defaultValue !== undefined) {
      defaults[field.fieldId] = field.defaultValue;
    } else {
      defaults[field.fieldId] = getTypeDefault(field);
    }
  }

  return defaults;
}

function getTypeDefault(field: FieldDefinition): unknown {
  switch (field.type) {
    case 'string':
    case 'enum':
    case 'date':
    case 'datetime':
      return '';
    case 'number':
    case 'currency':
    case 'percentage':
      return undefined;
    case 'boolean':
      return false;
    case 'array':
    case 'repeatingGroup':
      return undefined;
    case 'object': {
      const obj: Record<string, unknown> = {};
      if (field.fields) {
        for (const child of field.fields) {
          obj[child.fieldId] =
            child.defaultValue !== undefined
              ? child.defaultValue
              : getTypeDefault(child);
        }
      }
      return obj;
    }
    default:
      return undefined;
  }
}

function isEmptyValue(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  );
}

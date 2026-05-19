import type { Condition, ConditionGroup } from '../types/form';

export function evaluateConditionGroup(
  condition: ConditionGroup | undefined,
  values: Record<string, unknown>
): boolean {
  if (!condition) return true;

  const results = condition.conditions.map((cond) => {
    if ('conditions' in cond) {
      return evaluateConditionGroup(cond as ConditionGroup, values);
    }
    return evaluateCondition(cond as Condition, values);
  });

  if (condition.operator === 'and') {
    return results.every(Boolean);
  }
  return results.some(Boolean);
}

function evaluateCondition(condition: Condition, values: Record<string, unknown>): boolean {
  const fieldValue = values[condition.fieldId];

  switch (condition.operator) {
    case 'equals':
      return fieldValue === condition.value;
    case 'notEquals':
      return fieldValue !== condition.value;
    case 'greaterThan':
      return fieldValue != null && condition.value != null && fieldValue > condition.value;
    case 'lessThan':
      return fieldValue != null && condition.value != null && fieldValue < condition.value;
    case 'greaterThanOrEqual':
      return fieldValue != null && condition.value != null && fieldValue >= condition.value;
    case 'lessThanOrEqual':
      return fieldValue != null && condition.value != null && fieldValue <= condition.value;
    case 'in':
      return (
        Array.isArray(condition.value) && condition.value.includes(fieldValue as string)
      );
    case 'notIn':
      return (
        Array.isArray(condition.value) && !condition.value.includes(fieldValue as string)
      );
    case 'contains':
      return (
        typeof fieldValue === 'string' &&
        typeof condition.value === 'string' &&
        fieldValue.includes(condition.value)
      );
    case 'startsWith':
      return (
        typeof fieldValue === 'string' &&
        typeof condition.value === 'string' &&
        fieldValue.startsWith(condition.value)
      );
    case 'endsWith':
      return (
        typeof fieldValue === 'string' &&
        typeof condition.value === 'string' &&
        fieldValue.endsWith(condition.value)
      );
    case 'isEmpty':
      return (
        fieldValue == null ||
        fieldValue === '' ||
        (Array.isArray(fieldValue) && fieldValue.length === 0)
      );
    case 'isNotEmpty':
      return (
        fieldValue != null &&
        fieldValue !== '' &&
        (!Array.isArray(fieldValue) || fieldValue.length > 0)
      );
    default:
      return true;
  }
}

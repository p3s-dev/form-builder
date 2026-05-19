import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FieldValues, UseFormReturn } from 'react-hook-form';
import type { ConditionGroup } from '../types/form';
import { validationToZodSchema, buildDefaultValues } from './validationToZod';
import { evaluateConditionGroup } from './evaluateCondition';
import type { UseFormEngineProps, UseFormEngineResult } from './types';

export function useFormEngine<TFieldValues extends FieldValues = FieldValues>(
  props: UseFormEngineProps<TFieldValues>
): UseFormEngineResult<TFieldValues> {
  const { validation, form: externalForm } = props;

  const zodSchema = useMemo(
    () => validationToZodSchema(validation),
    [validation]
  );

  const defaultValues = useMemo(
    () => buildDefaultValues(validation) as Record<string, unknown>,
    [validation]
  );

  const internalForm = useForm({
    resolver: zodResolver(zodSchema),
    defaultValues,
    mode: 'onBlur',
  });

  const form = (externalForm ?? internalForm) as UseFormReturn<TFieldValues>;

  // Watch all values so condition evaluation re-computes automatically
  const watchedValues = useWatch({ control: form.control }) as Record<
    string,
    unknown
  >;

  // Merge default values with watched values for condition evaluation
  const values = useMemo(() => {
    return { ...defaultValues, ...watchedValues };
  }, [defaultValues, watchedValues]);

  const evaluateCondition = (condition: ConditionGroup | undefined): boolean => {
    return evaluateConditionGroup(condition, values);
  };

  return {
    form,
    evaluateConditionGroup: evaluateCondition,
  };
}

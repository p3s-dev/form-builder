import type { ComponentType } from 'react';
import type { Control, FieldValues, UseFormReturn } from 'react-hook-form';
import type {
  ConditionGroup,
  FieldDefinition,
  FormUI,
  FormValidation,
  UIField,
} from '../types/form';

export interface RendererComponentProps {
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  uiField: UIField;
  validationField: FieldDefinition;
  error?: { message?: string } | null;
  disabled?: boolean;
}

export interface RepeatingGroupRendererProps {
  name: string;
  uiField: UIField;
  validationField: FieldDefinition;
  control: Control;
  error?: { message?: string } | null;
  disabled?: boolean;
}

export type RendererRegistry = Record<string, ComponentType<RendererComponentProps>>;
export type RepeatingGroupRegistry = Record<string, ComponentType<RepeatingGroupRendererProps>>;

export interface FormRenderer {
  components: RendererRegistry;
  repeatingGroups: RepeatingGroupRegistry;
}

export interface UseFormEngineProps<TFieldValues extends FieldValues = FieldValues> {
  validation: FormValidation;
  ui: FormUI;
  renderer: FormRenderer;
  form?: UseFormReturn<TFieldValues>;
  onSubmit?: (values: TFieldValues) => void;
}

export interface UseFormEngineResult<TFieldValues extends FieldValues = FieldValues> {
  form: UseFormReturn<TFieldValues>;
  evaluateConditionGroup: (condition: ConditionGroup | undefined) => boolean;
}

# Form Builder Schema Design

## Overview

The form builder uses **two separate JSON files** to define a complete form:

1. **Validation Definition** (`*.validation.json`) — field types, constraints, and validation rules
2. **UI Definition** (`*.ui.json`) — layout, labels, hints, visibility rules, and component hints

This separation gives maximum portability:
- The validation file can be consumed by **Java/Spring** for server-side validation and **Zod/TypeScript** for client-side validation.
- The UI file is **framework-agnostic** — a React 19 renderer (or Vue, Angular, Svelte) maps `component.type` strings to concrete components.

---

## File 1: Validation Definition

### Responsibilities
- Declare every field with a stable `fieldId`
- Define data types (`string`, `number`, `boolean`, `date`, `datetime`, `enum`, `array`, `currency`, `percentage`, `object`, `repeatingGroup`)
- Specify whether a field is `required`
- Provide `defaultValue`s
- Attach `validation` rules (length, range, pattern, precision, allowed values, etc.)
- Define nested structures via `fields` (for `object` / `repeatingGroup`) or `itemType` (for `array`)

### Key Design Decisions
| Decision | Rationale |
|----------|-----------|
| `fieldId` as the stable key | UI definitions reference fields by `fieldId`, so renaming a label never breaks logic. |
| `currency` / `percentage` as distinct types | Allows renderers to show currency symbols or `%` automatically, and validators to apply decimal precision rules. |
| `repeatingGroup` as a type | Common in accountancy forms ("add another expense"). The `fields` array defines the schema for each repeated row. |
| `precision` / `scale` | Maps directly to SQL `DECIMAL(precision, scale)` and Java `BigDecimal`, making backend integration trivial. |
| `pattern` uses ECMA-262 regex | Portable to JavaScript (Zod) and Java (`Pattern.compile`). |

---

## File 2: UI Definition

### Responsibilities
- Group fields into **sections** (pages)
- Provide human-facing text: `label`, `hint`, `helpText`, `placeholder`
- Assign `component` hints so the renderer knows which widget to use
- Control layout via `width` (`full`, `half`, `third`, `quarter`)
- Drive conditional logic via `visibility` and `disabled` rules
- Override validation error messages per field via `validationMessages`

### Visibility & Disabled Rules

Rules are expressed as recursive **condition groups** supporting arbitrary `AND` / `OR` nesting:

```json
{
  "visibility": {
    "operator": "and",
    "conditions": [
      { "fieldId": "hasWorkFromHome", "operator": "equals", "value": true },
      {
        "operator": "or",
        "conditions": [
          { "fieldId": "workFromHomeMethod", "operator": "equals", "value": "simplified" },
          { "fieldId": "workFromHomeMethod", "operator": "equals", "value": "actual-costs" }
        ]
      }
    ]
  }
}
```

**Supported operators:**
- `equals`, `notEquals`
- `greaterThan`, `lessThan`, `greaterThanOrEqual`, `lessThanOrEqual`
- `in`, `notIn` (value must be an array)
- `contains`, `startsWith`, `endsWith` (string operations)
- `isEmpty`, `isNotEmpty` (no `value` required)

### Component Hints

The UI schema does not embed React components. Instead it declares:

```json
{
  "component": {
    "type": "currency-input",
    "variant": "compact",
    "props": { "currency": "GBP" }
  }
}
```

A React renderer maintains a registry:

```tsx
const componentRegistry: Record<string, ComponentType> = {
  'text-input': TextInput,
  'currency-input': CurrencyInput,
  'radio': RadioGroup,
  'select': Select,
  'date-picker': DatePicker,
  'checkbox': Checkbox,
  'repeating-group': RepeatingGroup,
  // ...
};
```

This keeps the UI schema **framework-agnostic**.

---

## Linking the Two Files

Both files share `formId` and `version`. At runtime the renderer:

1. Loads both files
2. Validates that `formId` + `version` match
3. Builds a merged model: for each `uiField.fieldId`, look up the `FieldDefinition` in the validation schema
4. Uses the merged model to render fields and enforce validation

---

## TypeScript Types

TypeScript interfaces are provided in `src/types/` for type-safe renderer development and for generating Zod schemas at build time.

---

## Future Enhancements (Step 2+)

- **Cross-field validation** (e.g. "end date must be after start date")
- **Computed / derived fields** (e.g. auto-calculate totals)
- **Conditional allowed values** (e.g. dropdown options depend on another field)
- **i18n keys** alongside hardcoded `label` / `hint` text
- **Section-level validation** (require a section to be valid before progressing in wizard mode)

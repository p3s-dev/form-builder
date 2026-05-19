import type { FormRenderer } from '../form-engine';
import { TextInput } from './components/TextInput';
import { CurrencyInput } from './components/CurrencyInput';
import { RadioGroup } from './components/RadioGroup';
import { Select } from './components/Select';
import { DatePicker } from './components/DatePicker';
import { Checkbox } from './components/Checkbox';
import { RepeatingGroup } from './components/RepeatingGroup';

export const defaultRenderer: FormRenderer = {
  components: {
    'text-input': TextInput,
    'currency-input': CurrencyInput,
    'radio': RadioGroup,
    'select': Select,
    'date-picker': DatePicker,
    'checkbox': Checkbox,
  },
  repeatingGroups: {
    'repeating-group': RepeatingGroup,
  },
};

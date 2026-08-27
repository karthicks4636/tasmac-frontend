// Import components
import DateInput from './date-input-component';
import ReadOnlyInput from './read-only-component';
import NumberInput from './number-input-component';
import StringInput from './string-input-component';
import CheckboxInput from './checkbox-component';

// Create a mapping of data types to their respective components
export const inputComponents = {
    string: StringInput,
    number: NumberInput,
    date: DateInput,
    datetime: DateInput,  // You can reuse the DateInput for datetime as well
    boolean: CheckboxInput,
    readonly: ReadOnlyInput,
    // Add more mappings as required for other input types like dropdown, checkbox, etc.
};

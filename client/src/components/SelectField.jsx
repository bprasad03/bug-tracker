import { FormField } from './FormField.jsx';

/** `options` maps each value to its label. */
export function SelectField({ options, placeholder, ...fieldProps }) {
  return (
    <FormField as="select" {...fieldProps}>
      {placeholder && <option value="">{placeholder}</option>}
      {Object.entries(options).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </FormField>
  );
}

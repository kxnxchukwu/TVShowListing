import { ChevronDownIcon } from './icons';

interface SelectFieldProps {
  id: string;
  /** Read by screen readers; the selected option speaks for itself on screen. */
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}

/** A dropdown styled to match the season and country pickers. */
const SelectField = ({ id, label, value, options, onChange }: SelectFieldProps) => (
  <div className="relative">
    <label htmlFor={id} className="sr-only">
      {label}
    </label>
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="min-h-11 cursor-pointer appearance-none rounded-full border border-line-strong bg-surface pr-11 pl-4.5 text-sm font-semibold text-ink"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    <ChevronDownIcon
      size={18}
      className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-muted"
    />
  </div>
);

export default SelectField;

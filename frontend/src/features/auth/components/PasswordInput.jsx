import { useState } from 'react';
import Input from '../../../components/ui/Input.jsx';

/**
 * Accessible password input with an inline Show/Hide visibility toggle.
 */
export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  error = '',
  helperText = '',
  placeholder = '',
  autoComplete = 'current-password',
}) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      id={id}
      label={label}
      type={visible ? 'text' : 'password'}
      value={value}
      onChange={onChange}
      error={error}
      helperText={helperText}
      placeholder={placeholder}
      autoComplete={autoComplete}
      trailingAction={
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="rounded-md px-2 py-1 text-xs font-medium text-navy-soft hover:bg-surface-muted hover:text-navy"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      }
    />
  );
}

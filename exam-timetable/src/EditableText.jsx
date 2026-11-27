import { useState, useEffect } from 'react';

// Text that can be edited in place. Saves on Enter or when you click away.
export default function EditableText({ value, onCommit, className = '', label }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const commit = () => {
    const t = draft.trim();
    if (!t || t === value) return setDraft(value);
    if (onCommit(t) === false) setDraft(value);
  };

  return (
    <input
      className={'editable ' + className}
      value={draft}
      aria-label={label}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
    />
  );
}

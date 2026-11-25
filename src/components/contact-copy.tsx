'use client';
import { useState } from 'react';
export function ContactCopy({ email }: { email: string }) {
  const [status, setStatus] = useState('Copy email');
  return (
    <button
      className="copy-button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setStatus('Email copied');
        } catch {
          setStatus('Select the email above to copy');
        }
      }}
      aria-live="polite"
    >
      {status} <span aria-hidden="true">⧉</span>
    </button>
  );
}

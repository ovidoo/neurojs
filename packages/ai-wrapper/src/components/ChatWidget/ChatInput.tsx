import React, { useState, type KeyboardEvent } from 'react';

interface ChatInputProps {
  onSubmit: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({ onSubmit, disabled, placeholder }: ChatInputProps) {
  const [value, setValue] = useState('');

  function handleSubmit() {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue('');
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="aiw-flex aiw-gap-2 aiw-p-3 aiw-border-t aiw-border-gray-200">
      <textarea
        className="aiw-flex-1 aiw-resize-none aiw-rounded-lg aiw-border aiw-border-gray-300 aiw-px-3 aiw-py-2 aiw-text-sm aiw-outline-none focus:aiw-border-primary aiw-transition-colors aiw-min-h-[40px] aiw-max-h-[120px]"
        rows={1}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder ?? 'Ask a question…'}
      />
      <button
        type="button"
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        className="aiw-px-4 aiw-py-2 aiw-rounded-lg aiw-bg-primary aiw-text-white aiw-text-sm aiw-font-medium disabled:aiw-opacity-50 aiw-transition-opacity hover:aiw-opacity-90"
      >
        Send
      </button>
    </div>
  );
}

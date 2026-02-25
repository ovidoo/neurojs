import React, { useContext } from 'react';
import { observer } from 'mobx-react-lite';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { AiWrapperContext } from '../AiWrapperProvider';

interface ChatWidgetProps {
  className?: string;
}

export const ChatWidget = observer(function ChatWidget({ className }: ChatWidgetProps) {
  const store = useContext(AiWrapperContext);
  if (!store) {
    throw new Error('ChatWidget must be used within <AiWrapperProvider>');
  }

  function handleSubmit(text: string) {
    store.query(text);
  }

  function handleUpdateDefault(key: string, value: unknown) {
    store.intent.updateDefault(key, value);
  }

  return (
    <div
      className={`aiw-flex aiw-flex-col aiw-h-full aiw-bg-surface aiw-font-sans ${className ?? ''}`}
    >
      <div className="aiw-px-4 aiw-py-3 aiw-border-b aiw-border-gray-200 aiw-font-semibold aiw-text-gray-700 aiw-text-sm">
        AI Assistant
      </div>

      <MessageList
        messages={store.conversation.messages}
        isStreaming={store.conversation.isStreaming}
        streamingContent={store.conversation.streamingContent}
        onFollowUp={handleSubmit}
        onUpdateDefault={handleUpdateDefault}
      />

      {store.provider.error && (
        <div className="aiw-mx-4 aiw-mb-2 aiw-rounded-lg aiw-bg-red-50 aiw-border aiw-border-red-200 aiw-text-red-700 aiw-text-xs aiw-px-3 aiw-py-2">
          {store.provider.error}
          <button
            type="button"
            onClick={() => store.provider.clearError()}
            className="aiw-ml-2 aiw-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <ChatInput
        onSubmit={handleSubmit}
        disabled={store.provider.isBusy}
      />
    </div>
  );
});

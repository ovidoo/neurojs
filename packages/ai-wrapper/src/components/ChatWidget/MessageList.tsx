import React, { useEffect, useRef } from 'react';
import { observer } from 'mobx-react-lite';
import { MessageBubble } from './MessageBubble';
import type { ConversationMessage } from '../../types';

interface MessageListProps {
  messages: ConversationMessage[];
  isStreaming: boolean;
  streamingContent: string;
  onFollowUp?: (query: string) => void;
  onUpdateDefault?: (key: string, value: unknown) => void;
}

export const MessageList = observer(function MessageList({
  messages,
  isStreaming,
  streamingContent,
  onFollowUp,
  onUpdateDefault,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, streamingContent]);

  return (
    <div className="aiw-flex-1 aiw-overflow-y-auto aiw-p-4">
      {messages.map(msg => (
        <MessageBubble
          key={msg.id}
          message={msg}
          onFollowUp={onFollowUp}
          onUpdateDefault={onUpdateDefault}
        />
      ))}

      {isStreaming && streamingContent && (
        <div className="aiw-flex aiw-justify-start aiw-mb-3">
          <div className="aiw-max-w-[85%] aiw-rounded-2xl aiw-rounded-bl-sm aiw-px-4 aiw-py-3 aiw-text-sm aiw-bg-gray-100 aiw-text-gray-800">
            <p className="aiw-whitespace-pre-wrap">{streamingContent}</p>
          </div>
        </div>
      )}

      {isStreaming && !streamingContent && (
        <div className="aiw-flex aiw-justify-start aiw-mb-3">
          <div className="aiw-rounded-2xl aiw-rounded-bl-sm aiw-px-4 aiw-py-3 aiw-bg-gray-100">
            <span className="aiw-flex aiw-gap-1">
              {[0, 1, 2].map(i => (
                <span
                  key={i}
                  className="aiw-w-2 aiw-h-2 aiw-rounded-full aiw-bg-gray-400 aiw-animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
});

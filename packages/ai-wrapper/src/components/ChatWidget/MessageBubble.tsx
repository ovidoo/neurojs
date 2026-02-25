import React from 'react';
import { observer } from 'mobx-react-lite';
import { IntentDisplay } from '../IntentDisplay/IntentDisplay';
import { ParameterChips } from '../ParameterChips/ParameterChips';
import type { ConversationMessage } from '../../types';

interface MessageBubbleProps {
  message: ConversationMessage;
  onFollowUp?: (query: string) => void;
  onUpdateDefault?: (key: string, value: unknown) => void;
}

export const MessageBubble = observer(function MessageBubble({
  message,
  onFollowUp,
  onUpdateDefault,
}: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`aiw-flex aiw-mb-3 ${isUser ? 'aiw-justify-end' : 'aiw-justify-start'}`}>
      <div
        className={`aiw-max-w-[85%] aiw-rounded-2xl aiw-px-4 aiw-py-3 aiw-text-sm aiw-leading-relaxed ${
          isUser
            ? 'aiw-bg-primary aiw-text-white aiw-rounded-br-sm'
            : 'aiw-bg-gray-100 aiw-text-gray-800 aiw-rounded-bl-sm'
        }`}
      >
        <p className="aiw-whitespace-pre-wrap">{message.content}</p>

        {!isUser && message.response && (
          <div className="aiw-mt-3 aiw-space-y-2">
            <IntentDisplay intent={message.response.intent} />

            {message.response.defaults.length > 0 && (
              <ParameterChips
                defaults={message.response.defaults}
                onUpdate={onUpdateDefault}
              />
            )}

            {message.response.followUps.length > 0 && (
              <div className="aiw-flex aiw-flex-wrap aiw-gap-1 aiw-mt-2">
                {message.response.followUps.map(f => (
                  <button
                    key={f.query}
                    type="button"
                    onClick={() => onFollowUp?.(f.query)}
                    className="aiw-text-xs aiw-rounded-full aiw-border aiw-border-primary aiw-text-primary aiw-px-3 aiw-py-1 hover:aiw-bg-primary hover:aiw-text-white aiw-transition-colors"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

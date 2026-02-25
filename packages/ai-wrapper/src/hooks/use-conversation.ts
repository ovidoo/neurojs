import { useContext } from 'react';
import { AiWrapperContext } from '../components/AiWrapperProvider';

export function useConversation() {
  const store = useContext(AiWrapperContext);
  if (!store) {
    throw new Error('useConversation must be used within <AiWrapperProvider>');
  }

  const { conversation } = store;
  return {
    messages: conversation.messages,
    isStreaming: conversation.isStreaming,
    streamingContent: conversation.streamingContent,
    lastResponse: conversation.lastResponse,
    lastFollowUps: conversation.lastFollowUps,
  };
}

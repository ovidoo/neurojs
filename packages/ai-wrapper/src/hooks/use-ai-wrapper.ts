import { useContext } from 'react';
import { AiWrapperContext } from '../components/AiWrapperProvider';

export function useAiWrapper() {
  const store = useContext(AiWrapperContext);
  if (!store) {
    throw new Error('useAiWrapper must be used within <AiWrapperProvider>');
  }

  return {
    query: (input: string) => store.query(input),
    clearHistory: () => store.clearHistory(),
    loadHistory: () => store.loadHistory(),
    isLoading: store.provider.status === 'loading',
    isStreaming: store.provider.status === 'streaming',
    isBusy: store.provider.isBusy,
    error: store.provider.error,
    streamingContent: store.conversation.streamingContent,
  };
}

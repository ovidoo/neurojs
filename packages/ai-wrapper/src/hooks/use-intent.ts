import { useContext } from 'react';
import { AiWrapperContext } from '../components/AiWrapperProvider';

export function useIntent() {
  const store = useContext(AiWrapperContext);
  if (!store) {
    throw new Error('useIntent must be used within <AiWrapperProvider>');
  }

  const { intent } = store;
  return {
    currentIntent: intent.currentIntent,
    defaults: intent.defaults,
    isExtracting: intent.isExtracting,
    hasUnresolvedDefaults: intent.hasUnresolvedDefaults,
    resolvedInstrument: intent.resolvedInstrument,
    updateDefault: <T>(key: string, value: T) => intent.updateDefault(key, value),
  };
}

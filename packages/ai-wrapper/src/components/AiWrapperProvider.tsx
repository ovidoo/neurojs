import React, { createContext, useMemo, type ReactNode } from 'react';
import { AiWrapperService } from '../core/ai-wrapper.service';
import { AiWrapperStore } from '../stores/ai-wrapper.store';
import type { AiWrapperConfig } from '../types';

export const AiWrapperContext = createContext<AiWrapperStore | null>(null);

interface AiWrapperProviderProps {
  config: AiWrapperConfig;
  children: ReactNode;
}

export function AiWrapperProvider({ config, children }: AiWrapperProviderProps) {
  const store = useMemo(() => {
    const service = new AiWrapperService(config);
    return new AiWrapperStore(service);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AiWrapperContext.Provider value={store}>
      {children}
    </AiWrapperContext.Provider>
  );
}

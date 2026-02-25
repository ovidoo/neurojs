import { makeObservable, observable, action, computed } from 'mobx';

export type ProviderStatus = 'idle' | 'loading' | 'streaming' | 'error';

export class ProviderStore {
  status: ProviderStatus = 'idle';
  error: string | null = null;
  activeProviderName = '';

  constructor() {
    makeObservable(this, {
      status: observable,
      error: observable,
      activeProviderName: observable,
      setStatus: action,
      setError: action,
      clearError: action,
      isBusy: computed,
    });
  }

  setStatus(s: ProviderStatus): void {
    this.status = s;
    if (s !== 'error') this.error = null;
  }

  setError(msg: string): void {
    this.error = msg;
    this.status = 'error';
  }

  clearError(): void {
    this.error = null;
    this.status = 'idle';
  }

  get isBusy(): boolean {
    return this.status !== 'idle' && this.status !== 'error';
  }
}

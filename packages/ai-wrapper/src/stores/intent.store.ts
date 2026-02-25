import { makeObservable, observable, action, computed } from 'mobx';
import type { QueryIntent, DefaultParameter, Entity } from '../types';

export class IntentStore {
  currentIntent: QueryIntent | null = null;
  defaults: DefaultParameter[] = [];
  isExtracting = false;

  constructor() {
    makeObservable(this, {
      currentIntent: observable,
      defaults: observable,
      isExtracting: observable,
      setIntent: action,
      updateDefault: action,
      setExtracting: action,
      clearIntent: action,
      hasUnresolvedDefaults: computed,
      resolvedInstrument: computed,
    });
  }

  setIntent(intent: QueryIntent, defaults: DefaultParameter[]): void {
    this.currentIntent = intent;
    this.defaults = defaults;
  }

  updateDefault<T>(key: string, value: T): void {
    const idx = this.defaults.findIndex(d => d.key === key);
    if (idx >= 0) {
      this.defaults[idx] = { ...this.defaults[idx], value, isUserModified: true };
    }
  }

  setExtracting(value: boolean): void {
    this.isExtracting = value;
  }

  clearIntent(): void {
    this.currentIntent = null;
    this.defaults = [];
    this.isExtracting = false;
  }

  get hasUnresolvedDefaults(): boolean {
    return this.defaults.some(d => !d.isUserModified);
  }

  get resolvedInstrument(): Entity | undefined {
    return this.currentIntent?.instrument;
  }
}

import type { QueryIntent, DefaultParameter, DateRange, DefaultsStrategy } from '../types';

function getLastNDays(n: number): DateRange {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - n);
  return {
    from: from.toISOString().split('T')[0],
    to: to.toISOString().split('T')[0],
    label: `Last ${n} days`,
  };
}

export class DefaultsEngine {
  constructor(private strategy?: DefaultsStrategy) {}

  generate(intent: QueryIntent): DefaultParameter[] {
    const defaults: DefaultParameter[] = [];

    // Date range default: fill when the intent doesn't specify one
    if (intent.dateRange == null) {
      const key = 'dateRange';

      if (this.strategy) {
        const custom = this.strategy.resolve(key, intent);
        if (custom) {
          defaults.push(custom);
        }
      } else {
        defaults.push({
          key,
          label: 'Last 30 days',
          value: getLastNDays(30),
          isUserModified: false,
          editorType: 'daterange',
        });
      }
    }

    return defaults;
  }
}

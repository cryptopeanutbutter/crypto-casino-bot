import Decimal from 'decimal.js';

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export function toDecimal(value: string | number | Decimal): Decimal {
  if (value instanceof Decimal) {
    return value;
  }

  return new Decimal(value);
}

export function formatDecimal(value: Decimal | string | number, fractionDigits = 2): string {
  return toDecimal(value).toFixed(fractionDigits);
}

export function toMicroUnits(value: Decimal | string | number): string {
  return toDecimal(value).mul(1_000_000).toFixed(0);
}

export function fromMicroUnits(value: string | number | Decimal): Decimal {
  return toDecimal(value).div(1_000_000);
}

export function clampDecimal(value: Decimal | string | number, min: Decimal | number | string, max: Decimal | number | string): Decimal {
  const decimalValue = toDecimal(value);
  const minDec = toDecimal(min);
  const maxDec = toDecimal(max);
  if (decimalValue.lessThan(minDec)) {
    return minDec;
  }
  if (decimalValue.greaterThan(maxDec)) {
    return maxDec;
  }
  return decimalValue;
}

export function formatPEN(amount: number, showDecimals = true): string {
  const absVal = Math.abs(amount);
  const formatted = absVal.toLocaleString('en-US', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return amount < 0 ? `-S/ ${formatted}` : `S/ ${formatted}`;
}

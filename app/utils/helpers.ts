/* helper: cents-safe rounding */
export const round2 = (n: number) => {
  return Math.round((n + Number.EPSILON) * 100) / 100;
};

export const parseDiscountCode = (code: string) => {
  const m = code.match(/(\d+(\.\d+)?)/);
  if (m) {
    const parsed = Number(m[0]);
    if (!Number.isNaN(parsed) && parsed > 0) {
      setDiscountType("percentage");
      setDiscountValue(parsed);
    }
  }
};
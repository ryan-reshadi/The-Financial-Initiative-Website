export function splitBudget(income) {
  return {
    needs: income * 0.5,
    wants: income * 0.3,
    savings: income * 0.2,
  };
}

// Assumes a constant annual return, compounded monthly, with contributions
// made at the end of each month. The result is nominal, not inflation-adjusted.
export function estimateGrowth({ principal, monthly, annualRate, years }) {
  const monthlyRate = annualRate / 100 / 12;
  const months = years * 12;
  const futureValue =
    monthlyRate === 0
      ? principal + monthly * months
      : principal * (1 + monthlyRate) ** months +
        monthly * (((1 + monthlyRate) ** months - 1) / monthlyRate);
  const contributed = principal + monthly * months;

  return {
    contributed,
    growth: futureValue - contributed,
    total: futureValue,
  };
}

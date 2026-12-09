import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import HeroBanner from '../components/HeroBanner';
import Reveal from '../components/Reveal';
import usePageMeta from '../hooks/usePageMeta';
import { estimateGrowth, splitBudget } from '../lib/finance';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const formatUsd = (value) => usd.format(value);

function Disclaimer() {
  return (
    <p className="tool__disclaimer">
      This is an estimate for learning, not financial advice.
    </p>
  );
}

function BudgetTool() {
  const [income, setIncome] = useState('3000');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCalculate = (event) => {
    event.preventDefault();
    const value = Number(income);

    if (income.trim() === '' || !Number.isFinite(value) || value < 0 || value > 1000000) {
      setResult(null);
      setError('Enter an amount from 0 to 1,000,000.');
      return;
    }

    setError('');
    setResult(splitBudget(value));
  };

  return (
    <article
      className="tool"
      id="budget-tool"
      tabIndex={-1}
      aria-labelledby="budget-tool-title"
    >
      <div className="tool__head">
        <p className="eyebrow">50/30/20 rule</p>
        <h2 className="tool__title" id="budget-tool-title">
          Budget splitter
        </h2>
        <p className="tool__desc">
          See how monthly take-home pay splits across needs, wants, and savings and debt.
        </p>
      </div>

      <form className="tool__form" onSubmit={handleCalculate} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="income">
            Monthly take-home pay
          </label>
          <div className="field__control">
            <input
              id="income"
              name="income"
              type="number"
              min="0"
              max="1000000"
              step="100"
              className="field__input"
              value={income}
              onChange={(event) => {
                setIncome(event.target.value);
                setError('');
              }}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? 'income-error' : undefined}
            />
          </div>
          {error && (
            <p className="field__error" id="income-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="tool__actions">
          <button className="btn btn--primary" type="submit">
            Calculate budget
          </button>
        </div>
      </form>

      {result && (
        <div className="tool__result" aria-live="polite" data-testid="budget-result">
          <div className="tool__row">
            <span>Needs 50%</span>
            <strong>{formatUsd(result.needs)}</strong>
          </div>
          <div className="tool__row">
            <span>Wants 30%</span>
            <strong>{formatUsd(result.wants)}</strong>
          </div>
          <div className="tool__row">
            <span>Savings and debt 20%</span>
            <strong>{formatUsd(result.savings)}</strong>
          </div>
          <p className="tool__assumption">A starting point, not a rule for every budget.</p>
        </div>
      )}

      <Disclaimer />

      <div className="tool__links">
        <Link className="link-arrow" to="/programs/budgeting-saving">
          From the Budgeting &amp; Saving workshop
          <span className="link-arrow__arrow">→</span>
        </Link>
        <Link
          className="link-arrow"
          to="/get-involved?program=budgeting-saving#contact-form"
        >
          Request this workshop
          <span className="link-arrow__arrow">→</span>
        </Link>
      </div>
    </article>
  );
}

function CompoundTool() {
  const [values, setValues] = useState({
    principal: '1000',
    monthly: '100',
    annualRate: '7',
    years: '10',
  });
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});

  const updateField = (key) => (event) => {
    const { value } = event.target;
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleCalculate = (event) => {
    event.preventDefault();

    const principal = Number(values.principal);
    const monthly = Number(values.monthly);
    const annualRate = Number(values.annualRate);
    const years = Number(values.years);
    const nextErrors = {};

    if (
      values.principal.trim() === '' ||
      !Number.isFinite(principal) ||
      principal < 0 ||
      principal > 1000000
    ) {
      nextErrors.principal = 'Enter a starting amount from 0 to 1,000,000.';
    }
    if (
      values.monthly.trim() === '' ||
      !Number.isFinite(monthly) ||
      monthly < 0 ||
      monthly > 1000000
    ) {
      nextErrors.monthly = 'Enter a monthly contribution from 0 to 1,000,000.';
    }
    if (
      values.annualRate.trim() === '' ||
      !Number.isFinite(annualRate) ||
      annualRate < 0 ||
      annualRate > 15
    ) {
      nextErrors.annualRate = 'Enter an annual return from 0 to 15.';
    }
    if (
      values.years.trim() === '' ||
      !Number.isInteger(years) ||
      years < 1 ||
      years > 50
    ) {
      nextErrors.years = 'Enter a number of years from 1 to 50.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setResult(null);
      return;
    }

    setResult(estimateGrowth({ principal, monthly, annualRate, years }));
  };

  const contributedShare =
    result && result.total > 0 ? (result.contributed / result.total) * 100 : 0;
  const growthShare =
    result && result.total > 0 ? (result.growth / result.total) * 100 : 0;

  return (
    <article
      className="tool"
      id="compound-tool"
      tabIndex={-1}
      aria-labelledby="compound-tool-title"
    >
      <div className="tool__head">
        <p className="eyebrow">Compound interest</p>
        <h2 className="tool__title" id="compound-tool-title">
          Compound growth estimate
        </h2>
        <p className="tool__desc">
          See how a starting amount and monthly contributions can grow over time.
        </p>
      </div>

      <form className="tool__form" onSubmit={handleCalculate} noValidate>
        <div className="form__row">
          <div className="field">
            <label className="field__label" htmlFor="principal">
              Starting amount
            </label>
            <div className="field__control">
              <input
                id="principal"
                name="principal"
                type="number"
                min="0"
                max="1000000"
                step="100"
                className="field__input"
                value={values.principal}
                onChange={updateField('principal')}
                aria-invalid={errors.principal ? 'true' : undefined}
                aria-describedby={errors.principal ? 'principal-error' : undefined}
              />
            </div>
            {errors.principal && (
              <p className="field__error" id="principal-error" role="alert">
                {errors.principal}
              </p>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="monthly">
              Monthly contribution
            </label>
            <div className="field__control">
              <input
                id="monthly"
                name="monthly"
                type="number"
                min="0"
                max="1000000"
                step="50"
                className="field__input"
                value={values.monthly}
                onChange={updateField('monthly')}
                aria-invalid={errors.monthly ? 'true' : undefined}
                aria-describedby={errors.monthly ? 'monthly-error' : undefined}
              />
            </div>
            {errors.monthly && (
              <p className="field__error" id="monthly-error" role="alert">
                {errors.monthly}
              </p>
            )}
          </div>
        </div>

        <div className="form__row">
          <div className="field">
            <label className="field__label" htmlFor="annual-rate">
              Annual return (%)
            </label>
            <div className="field__control">
              <input
                id="annual-rate"
                name="annualRate"
                type="number"
                min="0"
                max="15"
                step="0.1"
                className="field__input"
                value={values.annualRate}
                onChange={updateField('annualRate')}
                aria-invalid={errors.annualRate ? 'true' : undefined}
                aria-describedby={errors.annualRate ? 'annual-rate-error' : undefined}
              />
            </div>
            {errors.annualRate && (
              <p className="field__error" id="annual-rate-error" role="alert">
                {errors.annualRate}
              </p>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="years">
              Years
            </label>
            <div className="field__control">
              <input
                id="years"
                name="years"
                type="number"
                min="1"
                max="50"
                step="1"
                className="field__input"
                value={values.years}
                onChange={updateField('years')}
                aria-invalid={errors.years ? 'true' : undefined}
                aria-describedby={errors.years ? 'years-error' : undefined}
              />
            </div>
            {errors.years && (
              <p className="field__error" id="years-error" role="alert">
                {errors.years}
              </p>
            )}
          </div>
        </div>

        <div className="tool__actions">
          <button className="btn btn--primary" type="submit">
            Estimate growth
          </button>
        </div>
      </form>

      {result && (
        <div className="tool__result" aria-live="polite" data-testid="compound-result">
          <div className="tool__row">
            <span>Contributed</span>
            <strong>{formatUsd(result.contributed)}</strong>
          </div>
          <div className="tool__row">
            <span>Growth</span>
            <strong>{formatUsd(result.growth)}</strong>
          </div>
          <div className="tool__row tool__row--total">
            <span>Total</span>
            <strong data-testid="compound-total">{formatUsd(result.total)}</strong>
          </div>

          {result.total > 0 && (
            <div className="tool__bar" aria-hidden="true">
              {contributedShare > 0 && (
                <span
                  className="tool__bar-segment"
                  style={{ width: `${contributedShare}%` }}
                />
              )}
              {growthShare > 0 && (
                <span
                  className="tool__bar-segment tool__bar-segment--growth"
                  style={{ width: `${growthShare}%` }}
                />
              )}
            </div>
          )}

          <p className="tool__assumption">
            Assumes a constant annual return, compounded monthly, with contributions at the
            end of each month. Returns are nominal and not adjusted for inflation. Returns
            vary. This is not a prediction.
          </p>
        </div>
      )}

      <Disclaimer />

      <div className="tool__links">
        <Link className="link-arrow" to="/programs/investing-101">
          From the Investing 101 workshop
          <span className="link-arrow__arrow">→</span>
        </Link>
        <Link className="link-arrow" to="/get-involved?program=investing-101#contact-form">
          Request this workshop
          <span className="link-arrow__arrow">→</span>
        </Link>
      </div>
    </article>
  );
}

export default function Tools() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.focus({ preventScroll: true });
  }, [hash]);

  usePageMeta(
    'Money Tools — The Financial Initiative',
    'Try a 50/30/20 budget splitter and a compound growth estimate. Free tools from The Financial Initiative.'
  );

  return (
    <PageLayout>
      <HeroBanner
        badge="Learn by Doing"
        title="Money Tools"
        subtitle="Try the ideas from our workshops with your own numbers. Nothing is saved or sent."
      />

      <section className="section" aria-label="Money tools">
        <div className="container">
          <Reveal className="tools">
            <BudgetTool />
            <CompoundTool />
          </Reveal>

          <p className="tools__disclaimer">
            These tools are for learning. They are not financial advice.
          </p>
        </div>
      </section>
    </PageLayout>
  );
}

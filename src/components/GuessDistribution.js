import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardTitle } from './styled';

const BIN_COUNT = 13;
const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

function groupGuesses(guesses, total) {
  const values = guesses.map(({ guess }) => guess);
  const min = Math.min(total, ...values);
  const max = Math.max(total, ...values);
  const lower = min === max ? Math.max(0, min - 1) : min;
  const upper = min === max ? max + 1 : max;
  const step = (upper - lower) / BIN_COUNT;
  const divisions = Array.from({ length: BIN_COUNT - 1 }, (_, index) => lower + step * (index + 1));
  const boundaries = [...new Set([lower, ...divisions, total, upper])].sort((a, b) => a - b);
  const bins = boundaries.slice(0, -1).map((start, index) => ({
    start,
    end: boundaries[index + 1],
    values: [],
  }));

  for (const { guess } of guesses) {
    if (guess === total) continue;
    const bin = bins.find(({ end }) => guess < end) ?? bins[bins.length - 1];
    bin.values.push(guess);
  }

  return { lower, upper, bins };
}

export default function GuessDistribution({ year, guesses, yearStats, total }) {
  const { lower, upper, bins } = groupGuesses(guesses, total);
  const { totalGuesses, overCount, perfectCount, medianGuess, avgGuess, meanAbsDiff } = yearStats;
  const counts = [
    { label: 'Under', value: totalGuesses - overCount - perfectCount, key: 'under' },
    { label: 'Exact', value: perfectCount, key: 'exact' },
    { label: 'Over', value: overCount, key: 'over' },
  ];
  const highestBin = Math.max(perfectCount, ...bins.map(({ values }) => values.length));
  const position = (value) => ((value - lower) / (upper - lower)) * 100;
  const targetPosition = `${position(total)}%`;
  const closestOver = overCount < totalGuesses ? guesses.find(({ over }) => over) : null;
  const nearestOvers = closestOver
    ? guesses.filter(({ over, diff }) => over && diff === closestOver.diff)
    : [];

  return (
    <Card>
      <CardTitle>{year} guess distribution</CardTitle>
      <dl className="guess-counts">
        {counts.map(({ label, value, key }) => (
          <div key={key}>
            <dt>
              <span className={`guess-key ${key}`} />
              {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div
        role="img"
        aria-label={`Guess distribution across ${formatter.format(lower)} to ${formatter.format(upper)} gifts. The actual total was ${formatter.format(total)} gifts.`}
      >
        <div className="guess-chart-guide" aria-hidden="true">
          <span>Guesses grouped by range</span>
          <span>
            <i />
            Actual total {formatter.format(total)}
          </span>
        </div>
        <div className="guess-chart-plot" aria-hidden="true">
          {bins.map(({ start, end, values }) => {
            const size = values.length;
            if (size === 0) return null;
            const first = Math.min(...values);
            const last = Math.max(...values);
            const range =
              first === last
                ? formatter.format(first)
                : `${formatter.format(first)}–${formatter.format(last)}`;
            return (
              <div
                className="guess-chart-bin"
                key={start}
                style={{
                  left: `${position(start)}%`,
                  width: `${position(end) - position(start)}%`,
                }}
              >
                <div
                  className={`guess-chart-bar ${end <= total ? 'under' : 'over'}`}
                  style={{ height: `${(size / highestBin) * 100}%` }}
                  title={`${range} gifts · ${size} ${size === 1 ? 'guess' : 'guesses'}`}
                />
              </div>
            );
          })}
          <span className="guess-chart-target" style={{ left: targetPosition }} />
          {perfectCount > 0 && (
            <span
              className="guess-chart-bar exact"
              style={{ left: targetPosition, height: `${(perfectCount / highestBin) * 100}%` }}
              title={`${formatter.format(total)} gifts · ${perfectCount} exact ${perfectCount === 1 ? 'guess' : 'guesses'}`}
            />
          )}
        </div>
        <div className="guess-chart-axis" aria-hidden="true">
          <span>{formatter.format(lower)}</span>
          <span>{formatter.format(upper)}</span>
        </div>
      </div>
      <dl className="guess-statistics">
        <div>
          <dt>Median guess</dt>
          <dd>{formatter.format(medianGuess)}</dd>
        </div>
        <div>
          <dt>Average guess</dt>
          <dd>{formatter.format(avgGuess)}</dd>
        </div>
        <div>
          <dt>Average miss</dt>
          <dd>{formatter.format(meanAbsDiff)}</dd>
        </div>
      </dl>
      {closestOver && (
        <p className="guess-insight">
          <strong>Closest over</strong>
          <span>
            {nearestOvers.map(({ person }, index) => (
              <React.Fragment key={person}>
                {index > 0 && ', '}
                <Link to={`/profile/${encodeURIComponent(person)}`}>{person}</Link>
              </React.Fragment>
            ))}
            {' · '}
            {formatter.format(closestOver.guess)} ({formatter.format(closestOver.diff)} over)
          </span>
        </p>
      )}
    </Card>
  );
}

import React from 'react';
import { Card, CardTitle, StatBoxGrid, StatBox, StatLabel, StatValue, StatMeta } from './styled';
import { Link } from 'react-router-dom';

export default function YearStats({
  totalGifts,
  personYear,
  winnerDiff,
  anyNonOver,
  yearAgg,
  year,
}) {
  return (
    <Card>
      <CardTitle>{year} at a glance</CardTitle>
      <StatBoxGrid>
        <StatBox>
          <StatLabel>Total Gifts</StatLabel>
          <StatValue>{totalGifts ?? '—'}</StatValue>
        </StatBox>
        <StatBox>
          <StatLabel>Guessers</StatLabel>
          <StatValue>{personYear.filter((p) => p.guess != null).length}</StatValue>
        </StatBox>
        <StatBox data-highlight={winnerDiff === 0}>
          <StatLabel>Winning margin</StatLabel>
          <StatValue>{winnerDiff != null ? winnerDiff : '—'}</StatValue>
          <StatMeta>
            {!anyNonOver && winnerDiff != null ? 'All guesses over' : 'Closest without going over'}
          </StatMeta>
        </StatBox>
        {yearAgg && (
          <>
            <StatBox>
              <StatLabel>Average / median</StatLabel>
              <StatValue>
                {Math.round(yearAgg.avgGuess * 10) / 10}
                <span className="stat-suffix">/ {yearAgg.medianGuess}</span>
              </StatValue>
            </StatBox>
            <StatBox>
              <StatLabel>Range</StatLabel>
              <StatValue>{yearAgg.range}</StatValue>
              <StatMeta>Lowest – Highest guess</StatMeta>
            </StatBox>
            <StatBox>
              <StatLabel>Average miss</StatLabel>
              <StatValue>{Math.round(yearAgg.meanAbsDiff * 10) / 10}</StatValue>
              <StatMeta>Average distance from total</StatMeta>
            </StatBox>
            <StatBox>
              <StatLabel>Guesses over</StatLabel>
              <StatValue>
                {yearAgg.overCount}
                <span className="stat-suffix">
                  ({Math.round((yearAgg.overCount / yearAgg.totalGuesses) * 100)}%)
                </span>
              </StatValue>
            </StatBox>
            <StatBox data-highlight={yearAgg.perfectCount > 0}>
              <StatLabel>Exact guesses</StatLabel>
              <StatValue>{yearAgg.perfectCount}</StatValue>
            </StatBox>
            <StatBox>
              <StatLabel>Furthest guess</StatLabel>
              <StatValue>{yearAgg.worstDiff}</StatValue>
              <StatMeta style={{ whiteSpace: 'normal' }}>
                Furthest:{' '}
                {yearAgg.worstPeople.slice(0, 3).map((p, idx) => (
                  <span key={p}>
                    <Link
                      to={`/profile/${encodeURIComponent(p)}`}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      {p}
                    </Link>
                    {idx < Math.min(3, yearAgg.worstPeople.length) - 1 ? ', ' : ''}
                  </span>
                ))}
                {yearAgg.worstPeople.length > 3 ? '...' : ''}
              </StatMeta>
            </StatBox>
          </>
        )}
      </StatBoxGrid>
    </Card>
  );
}

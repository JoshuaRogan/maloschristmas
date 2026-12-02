import React from 'react';
import { Link } from 'react-router-dom';
import { buildImageUrl, buildSrcSet } from '../utils/images';

export default function WinnerSection({
  year,
  winners,
  winnerDiff,
  anyNonOver,
  totalGifts,
  winnerImageMap,
  onOpenCarousel,
}) {
  const winnerNames = winners.map(({ person }) => person);
  const hasWinner = winnerNames.length > 0;
  const photo = hasWinner ? winnerImageMap[year] : null;
  const margin =
    winnerDiff == null
      ? '—'
      : winnerDiff === 0
        ? 'Exact'
        : `${winnerDiff} ${anyNonOver ? 'under' : 'over'}`;
  let result = 'No guesses recorded for this year.';
  if (hasWinner) {
    if (winnerDiff === 0) result = 'An exact guess.';
    else if (anyNonOver) result = 'Closest without going over.';
    else result = 'Closest guess in a year everyone went over.';
  }

  return (
    <section className="winner-feature" aria-labelledby="winner-heading">
      <div className="winner-feature-content">
        <span className="winner-kicker">
          <span aria-hidden="true">✦</span> {year} contest{' '}
          {winners.length > 1 ? 'winners' : 'winner'}
        </span>
        <h1 id="winner-heading">
          {hasWinner
            ? winnerNames.map((person, index) => (
                <React.Fragment key={person}>
                  {index > 0 && (index === winnerNames.length - 1 ? ' & ' : ', ')}
                  <Link to={`/profile/${encodeURIComponent(person)}`}>{person}</Link>
                </React.Fragment>
              ))
            : 'Winner to be determined'}
        </h1>
        <p className="winner-result">{result}</p>
        <dl className="winner-facts">
          <div>
            <dt>Winning guess</dt>
            <dd>{winners[0]?.guess ?? '—'}</dd>
          </div>
          <div>
            <dt>Total gifts</dt>
            <dd>{totalGifts ?? '—'}</dd>
          </div>
          <div>
            <dt>Difference</dt>
            <dd>{margin}</dd>
          </div>
        </dl>
      </div>
      {photo ? (
        <button
          type="button"
          className="winner-feature-photo"
          onClick={() => onOpenCarousel(year)}
          aria-label={`Open ${year} winner photo`}
        >
          <img
            src={buildImageUrl(photo, { w: 800, fit: 'contain', q: 80 })}
            srcSet={buildSrcSet(photo, [480, 720, 960, 1200], { fit: 'contain', q: 80 })}
            sizes="(max-width: 720px) 90vw, (max-width: 1250px) 45vw, 550px"
            alt={`${winnerNames.join(' and ')} · ${year} contest winner`}
            decoding="async"
          />
          <span className="winner-photo-action" aria-hidden="true">
            View photo
          </span>
        </button>
      ) : (
        <div className="winner-feature-placeholder">
          <span aria-hidden="true">✦</span>
          <span>No winner photo for {year}</span>
        </div>
      )}
    </section>
  );
}

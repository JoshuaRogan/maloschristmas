import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { winnerImageMap, buildImageUrl, buildSrcSet } from '../utils/images';
import { parseCsv, sanitizeRow } from '../utils/csv';
import { buildYearTotals, deriveWinnersByYear } from '../utils/data';
import usePageTitle from '../hooks/usePageTitle';
import WinnerCarousel from './WinnerCarousel';
import { Loading, Wrapper } from './styled';

export default function WinnerImagesGallery() {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState(null);
  const [carouselYear, setCarouselYear] = useState(null);
  usePageTitle('Winner photos');

  useEffect(() => {
    let cancelled = false;

    Promise.all([parseCsv('/gifts_count.csv'), parseCsv('/guess_counts.csv')])
      .then(([giftsRaw, guessesRaw]) => {
        if (cancelled) return;
        const gifts = giftsRaw.map(sanitizeRow);
        const guesses = guessesRaw.map(sanitizeRow);
        const winners = deriveWinnersByYear(gifts, guesses, buildYearTotals(gifts));
        const winnersByYear = new Map(winners.map((result) => [result.year, result.winners]));
        const recordedYears = [
          ...Object.keys(giftsRaw[0] ?? {}),
          ...Object.keys(guessesRaw[0] ?? {}),
          ...Object.keys(winnerImageMap),
        ]
          .filter((year) => /^\d{4}$/.test(year.trim()))
          .map(Number);
        const firstYear = Math.min(...recordedYears);
        const lastYear = Math.max(new Date().getFullYear(), ...recordedYears);

        setEntries(
          Array.from({ length: lastYear - firstYear + 1 }, (_, index) => {
            const year = String(lastYear - index);
            return { year, src: winnerImageMap[year], winners: winnersByYear.get(year) ?? [] };
          }),
        );
      })
      .catch((cause) => {
        if (!cancelled) setError(cause.message || 'Could not load winner photos.');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const photos = entries?.filter(({ src }) => src) ?? [];
  const missingPhotos = entries?.filter(({ src }) => !src) ?? [];

  return (
    <Wrapper>
      <div className="gallery-heading">
        <h1 className="page-heading">Winner photos</h1>
        <p className="section-intro">Prize photos from the Malos family gift-count contest.</p>
      </div>
      {error && <Loading role="alert">{error}</Loading>}
      {!entries && !error && <Loading role="status">Loading winner photos…</Loading>}
      {entries && (
        <>
          <div className="photo-grid">
            {photos.map(({ year, src, winners }) => {
              const alt = winners.length
                ? `${winners.map(({ person }) => person).join(' and ')} · ${year} contest winner`
                : `${year} contest`;
              return (
                <article className="photo-card" key={year}>
                  <button
                    type="button"
                    className="photo-card-image"
                    aria-label={`Open ${year} winner photo`}
                    onClick={() => setCarouselYear(year)}
                  >
                    <img
                      src={buildImageUrl(src, { w: 420, fit: 'contain' })}
                      srcSet={buildSrcSet(src, [320, 480, 640, 800], { fit: 'contain' })}
                      sizes="(max-width: 500px) 44vw, (max-width: 980px) 30vw, 300px"
                      alt={alt}
                      loading={year === photos[0].year ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  </button>
                  <div className="photo-card-caption">
                    <span className="photo-card-year">{year}</span>
                    <span>
                      {winners.map(({ person }, index) => (
                        <React.Fragment key={person}>
                          {index > 0 && ', '}
                          <Link to={`/profile/${encodeURIComponent(person)}`}>{person}</Link>
                        </React.Fragment>
                      ))}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
          {missingPhotos.length > 0 && (
            <details className="photo-missing">
              <summary>Years without a photo ({missingPhotos.length})</summary>
              <ul>
                {missingPhotos.map(({ year, winners }) => (
                  <li key={year}>
                    <strong>{year}</strong>
                    {winners.length > 0 && (
                      <span>{winners.map(({ person }) => person).join(', ')}</span>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
      {carouselYear && (
        <WinnerCarousel
          year={carouselYear}
          onClose={() => setCarouselYear(null)}
          winnerImageMap={winnerImageMap}
        />
      )}
    </Wrapper>
  );
}

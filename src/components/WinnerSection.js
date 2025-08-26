import React, { useState, useMemo } from 'react';
import {
  WinnerHighlight,
  WinnerImageBox,
  WinnerImage,
  WinnerTitle,
  WinnerBadge,
  WinnerNames,
  WinnerPerson,
  WinnerGuess,
  WinnerMeta,
  ImageLoadingIndicator,
} from './styled';
import { buildImageUrl, buildSrcSet } from '../utils/images';
import { Link } from 'react-router-dom';

export default function WinnerSection({
  year,
  winners,
  winnerDiff,
  anyNonOver,
  winnerImageMap,
  onOpenCarousel,
}) {
  const [orientation, setOrientation] = useState('landscape');
  const [imgLoading, setImgLoading] = useState(true);
  const imgSrc = winnerImageMap[year];
  // reset loading when image source changes
  React.useEffect(() => {
    if (imgSrc) {
      setImgLoading(true);
    }
  }, [imgSrc]);
  const optimized = useMemo(() => {
    if (!imgSrc || !winners.length) return null;
    return {
      src: buildImageUrl(imgSrc, { w: 420, fit: 'contain', q: 75 }),
      srcSet: buildSrcSet(imgSrc, [160, 240, 320, 420, 640], { fit: 'contain', q: 70 }),
      sizes: '(max-width: 600px) 60vw, 320px',
    };
  }, [imgSrc, winners]);
  const onLoad = (e) => {
    const { naturalWidth: w, naturalHeight: h } = e.target;
    if (w && h) setOrientation(h > w * 1.15 ? 'portrait' : 'landscape');
    setImgLoading(false);
  };
  return (
    <WinnerHighlight>
      <WinnerImageBox
        className={`${orientation}${!(winners.length > 0 && imgSrc) ? ' empty' : ''}`}
        onClick={() => winners.length > 0 && imgSrc && onOpenCarousel(year)}
        title={winners.length > 0 && imgSrc ? 'View winner photos' : undefined}
        aria-label={
          winners.length > 0 && imgSrc ? 'Winner photo (open carousel)' : 'Winner photo placeholder'
        }
      >
        {winners.length > 0 && imgSrc ? (
          <>
            {imgLoading && <ImageLoadingIndicator aria-label="Loading winner image" />}
            <WinnerImage
              {...optimized}
              onLoad={onLoad}
              onError={() => setImgLoading(false)}
              loading="lazy"
              decoding="async"
              alt={`${winners[0].person} winner ${year}`}
              style={imgLoading ? { visibility: 'hidden' } : undefined}
            />
          </>
        ) : (
          <div className="winner-placeholder" aria-hidden={winners.length === 0 ? 'false' : 'true'}>
            <div className="icon" role="img" aria-label="No winner photo">
              📸
            </div>
            <div style={{ fontWeight: 600 }}>
              {winners.length > 0 ? 'Add Photo' : 'Awaiting Winner'}
            </div>
            <div style={{ fontSize: '0.55rem', opacity: 0.65 }}>
              {winners.length > 0 ? 'Click to upload later' : 'Results pending'}
            </div>
          </div>
        )}
      </WinnerImageBox>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '.55rem' }}>
        <WinnerTitle>
          🏆 {year}
          {winners.length > 1 ? ' Winners' : winners.length === 1 ? ' Winner' : ' Winner (TBD)'}
        </WinnerTitle>
        <WinnerBadge>
          {winners.length === 0
            ? 'Awaiting Guesses'
            : anyNonOver
              ? winnerDiff === 0
                ? 'Exact Guess'
                : 'Closest Without Going Over'
              : 'All Over – Smallest Overage'}
        </WinnerBadge>
      </div>
      <WinnerNames>
        {winners.length > 0 ? (
          winners.map((w) => (
            <WinnerPerson key={w.person}>
              <div style={{ fontWeight: 700, letterSpacing: '.5px' }}>
                <Link
                  to={`/profile/${encodeURIComponent(w.person)}`}
                  style={{ color: 'inherit', textDecoration: 'none' }}
                >
                  {w.person}
                </Link>
              </div>
              <WinnerGuess>
                <span style={{ fontSize: '.65rem', opacity: 0.65 }}>Guess</span>
                <span>{w.guess}</span>
              </WinnerGuess>
              <WinnerMeta>
                {w.diff === 0 ? 'Perfect!' : w.over ? `Over by ${w.diff}` : `Under by ${w.diff}`}
              </WinnerMeta>
            </WinnerPerson>
          ))
        ) : (
          <div style={{ fontSize: '.75rem', opacity: 0.7 }}>No valid guesses yet.</div>
        )}
      </WinnerNames>
    </WinnerHighlight>
  );
}

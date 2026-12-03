import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import usePageTitle from '../hooks/usePageTitle';
import useWindowWidth from '../hooks/useWindowWidth';
import SlideshowCastButton from './SlideshowCastButton';
import { parseCsv, sanitizeRow } from '../utils/csv';
import {
  buildYearTotals,
  combinePersonYear,
  deriveOverallWinCounts,
  deriveWinnersByYear,
} from '../utils/data';
import { buildImageUrl, buildSrcSet, winnerImageMap } from '../utils/images';
import './Slideshow.css';

const photoOptions = { w: 1280, fit: 'contain', q: 82 };
const photoWidths = [400, 640, 960, 1280, 1600];
const photoSizes = '(orientation: portrait) 90vw, 56vw';
const formatNumber = new Intl.NumberFormat('en-US').format;

function createPresentation(gifts, guesses) {
  const totals = buildYearTotals(gifts);
  const yearTotals = new Map(totals.map(({ year, total }) => [year, total]));
  const winners = deriveWinnersByYear(gifts, guesses, totals).map((result) => {
    const { year, best, allOver, winners: people } = result;
    const total = yearTotals.get(year);
    return {
      ...result,
      total,
      guess: allOver ? total + best : total - best,
      names: people.map(({ person }) => person).join(' & '),
      photo: winnerImageMap[year],
    };
  });
  const latest = winners[winners.length - 1];
  if (!latest) return null;

  const ranking = combinePersonYear(gifts, guesses, latest.year, latest.total).filter(
    ({ guess }) => guess != null,
  );
  const peak = totals.reduce((highest, row) => (row.total > highest.total ? row : highest));
  const exactYears = winners.filter(({ best }) => best === 0).length;
  const winCounts = deriveOverallWinCounts(winners);
  const resultsByYear = new Map(winners.map((result) => [result.year, result]));
  const archive = Object.entries(winnerImageMap)
    .filter(([year, photo]) => photo && year !== latest.year)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, photo]) => ({
      id: year,
      type: 'winner',
      title: `${year} winner photo`,
      duration: 9500,
      result: resultsByYear.get(year) ?? { year, photo, winners: [] },
    }));

  const features = [
    { id: 'latest', type: 'winner', title: 'Latest winner', duration: 11000, result: latest },
    { id: 'results', type: 'results', title: `${latest.year} contest results`, duration: 11500 },
    ...archive,
  ];
  const history = { type: 'history', title: 'Total gifts over the years', duration: 12500 };
  const recent = { type: 'recent', title: 'Gifts in the last five years', duration: 12000 };
  const records = { type: 'records', title: 'Most contest wins', duration: 11500 };
  const highlights = [history, recent, history, records];
  const slides = [];
  for (let index = 0; index < features.length; index += 2) {
    const highlight = highlights[(index / 2) % highlights.length];
    slides.push(...features.slice(index, index + 2), {
      ...highlight,
      id: `${highlight.type}-${index}`,
    });
  }
  return {
    latest,
    ranking,
    totals,
    peak,
    exactYears,
    winCounts,
    slides,
    giftsCount: totals.reduce((sum, { total }) => sum + total, 0),
  };
}

function Photo({ source, description }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const preview = buildImageUrl(source, { w: 160, fit: 'contain', q: 52 });

  return (
    <figure className="tv-photo" data-ready={ready}>
      <img className="tv-photo-wash" src={preview} alt="" aria-hidden="true" />
      <img className="tv-photo-preview" src={preview} alt="" aria-hidden="true" />
      <img
        className="tv-photo-image"
        sizes={photoSizes}
        srcSet={buildSrcSet(source, photoWidths, photoOptions)}
        src={buildImageUrl(source, photoOptions)}
        alt={description}
        aria-hidden={!ready}
        decoding="async"
        onLoad={() => setReady(true)}
        onError={() => setFailed(true)}
      />
      {failed && <figcaption className="tv-photo-status">Photo unavailable</figcaption>}
    </figure>
  );
}

function WinnerSlide({ result, latest }) {
  const { year, names, guess, total, best, allOver, winners, photo } = result;
  const label = winners.length > 1 ? 'winners' : 'winner';
  return (
    <article className={`tv-slide tv-winner-slide${photo ? ' tv-has-photo' : ''}`}>
      <div className="tv-winner-copy">
        <p className="tv-kicker">
          <span aria-hidden="true">✦</span> {names ? `${year} contest ${label}` : 'Winner photo'}
        </p>
        <h1>{names || `Christmas ${year}`}</h1>
        {names && (
          <dl className="tv-winner-facts">
            <div>
              <dt>{latest ? 'Total gifts' : 'Winning guess'}</dt>
              <dd>{formatNumber(latest ? total : guess)}</dd>
            </div>
            <div>
              <dt>{best === 0 ? 'Result' : allOver ? 'Gifts over' : 'Gifts under'}</dt>
              <dd>{best === 0 ? 'Exact' : formatNumber(best)}</dd>
            </div>
          </dl>
        )}
      </div>
      {photo && <Photo source={photo} description={`${year} contest ${label} photo`} />}
    </article>
  );
}

function ResultsSlide({ latest, ranking }) {
  const medalists = ranking.slice(0, 3);
  return (
    <article className="tv-slide tv-results-slide tv-data-slide">
      <header className="tv-slide-heading">
        <p className="tv-kicker">{latest.year} contest results</p>
        <h1>How the guesses landed</h1>
      </header>
      <div className="tv-results-body">
        <div className="tv-result-total">
          <strong>{formatNumber(latest.total)}</strong>
          <span>Total gifts</span>
          <small>{formatNumber(ranking.length)} guesses entered</small>
        </div>
        <div className="tv-ranking">
          <div className="tv-ranking-label">
            <span>Top guesses</span>
            <span>Guess</span>
          </div>
          <ol>
            {medalists.map(({ person, guess, over, diff }, index) => (
              <li key={person} data-winner={over === latest.allOver && diff === latest.best}>
                <span aria-hidden="true">{index + 1}</span>
                <strong>{person}</strong>
                <b>{formatNumber(guess)}</b>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  );
}

function HistorySlide({ totals, peak, giftsCount, exactYears }) {
  const first = totals[0].year;
  const latest = totals[totals.length - 1];
  const labelMargin = Math.min(56, Math.max(25, useWindowWidth() * 0.032 + 4));

  function renderLatestTotal({ cx, cy, payload }) {
    if (payload.year !== latest.year) return null;

    return (
      <g key={payload.year} className="tv-history-latest">
        <circle cx={cx} cy={cy} r={6} fill="var(--tv-cream)" stroke="#17392e" strokeWidth={2} />
        <text
          className="tv-history-value"
          x={cx}
          y={cy}
          dy={cy < 58 ? '1em' : '-0.44em'}
          textAnchor="middle"
        >
          {formatNumber(latest.total)}
        </text>
      </g>
    );
  }

  return (
    <article className="tv-slide tv-data-slide tv-history-slide">
      <header className="tv-slide-heading">
        <p className="tv-kicker">
          {first} – {latest.year}
        </p>
        <h1>Total gifts over the years</h1>
      </header>
      <div className="tv-history-body">
        <div
          className="tv-history-chart"
          role="img"
          aria-label={`Annual gift totals from ${first} to ${latest.year}. The latest year had ${formatNumber(latest.total)} gifts. The peak was ${formatNumber(peak.total)} gifts in ${peak.year}.`}
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <AreaChart data={totals} margin={{ left: 2, right: labelMargin, top: 12, bottom: 0 }}>
              <defs>
                <linearGradient id="tv-gift-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#efc479" stopOpacity={0.39} />
                  <stop offset="100%" stopColor="#efc479" stopOpacity={0.025} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#91aa9b" strokeOpacity={0.23} />
              <XAxis
                dataKey="year"
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={30}
                tick={{ fill: '#e6d9bb' }}
              />
              <YAxis tickCount={4} axisLine={false} tickLine={false} tick={{ fill: '#e6d9bb' }} />
              <Area
                type="monotone"
                dataKey="total"
                stroke="#f4cf89"
                strokeWidth={3}
                fill="url(#tv-gift-area)"
                dot={renderLatestTotal}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <dl className="tv-history-stats">
          <div>
            <dt>Gifts all time</dt>
            <dd>{formatNumber(giftsCount)}</dd>
          </div>
          <div>
            <dt>Record year · {peak.year}</dt>
            <dd>{formatNumber(peak.total)}</dd>
          </div>
          <div>
            <dt>Years with an exact winner</dt>
            <dd>{formatNumber(exactYears)}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

function RecentGiftsSlide({ totals }) {
  const first = totals[0].year;
  const last = totals[totals.length - 1].year;
  const values = totals
    .map(({ year, total }) => `${year}, ${formatNumber(total)} gifts`)
    .join('. ');

  return (
    <article className="tv-slide tv-data-slide tv-recent-slide">
      <header className="tv-slide-heading">
        <p className="tv-kicker">
          {first} – {last}
        </p>
        <h1>Gifts in the last five years</h1>
      </header>
      <div
        className="tv-history-chart tv-recent-chart"
        role="img"
        aria-label={`Exact gift counts. ${values}.`}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <LineChart data={totals} margin={{ left: 8, right: 24, top: 40, bottom: 8 }}>
            <CartesianGrid vertical={false} stroke="#91aa9b" strokeOpacity={0.23} />
            <XAxis
              dataKey="year"
              interval={0}
              padding={{ left: 14, right: 24 }}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#e6d9bb' }}
            />
            <YAxis
              width={43}
              tickCount={4}
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#e6d9bb' }}
            />
            <Line
              dataKey="total"
              stroke="#a8d5b6"
              strokeWidth={3}
              dot={{ r: 5, fill: '#f4cf89', stroke: '#17392e', strokeWidth: 2 }}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="total"
                className="tv-recent-value"
                position="top"
                offset={10}
                formatter={formatNumber}
              />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

function RecordsSlide({ winCounts }) {
  const leaders = winCounts.slice(0, 3);
  return (
    <article className="tv-slide tv-data-slide tv-records-slide">
      <header className="tv-slide-heading">
        <p className="tv-kicker">All-time records</p>
        <h1>Most contest wins</h1>
      </header>
      <ol className="tv-record-leaders">
        {leaders.map(({ person, wins, yearsDetailed }) => {
          const top = wins === leaders[0].wins;
          return (
            <li key={person} data-leader={top}>
              <span className="tv-record-mark" aria-hidden="true">
                ✦
              </span>
              <strong>{formatNumber(wins)}</strong>
              <span className="tv-record-unit">{wins === 1 ? 'win' : 'wins'}</span>
              <h2>{person}</h2>
              <span className="tv-record-years">
                {yearsDetailed.map(({ year }) => year).join(' · ')}
              </span>
            </li>
          );
        })}
      </ol>
    </article>
  );
}

function Slide({ slide, presentation }) {
  switch (slide.type) {
    case 'winner':
      return <WinnerSlide result={slide.result} latest={slide.id === 'latest'} />;
    case 'results':
      return <ResultsSlide latest={presentation.latest} ranking={presentation.ranking} />;
    case 'history':
      return <HistorySlide {...presentation} />;
    case 'recent':
      return <RecentGiftsSlide totals={presentation.totals.slice(-5)} />;
    default:
      return <RecordsSlide winCounts={presentation.winCounts} />;
  }
}

export default function Slideshow() {
  usePageTitle('TV slideshow');
  const [tvDisplay] = useState(
    () => new URLSearchParams(window.location.search).get('display') === 'tv',
  );
  const [presentation, setPresentation] = useState(null);
  const [issue, setIssue] = useState('');
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(
    () => tvDisplay || !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [controlsHidden, setControlsHidden] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [controlIssue, setControlIssue] = useState('');
  const screen = useRef(null);
  const slides = presentation?.slides;
  const length = slides?.length ?? 0;
  const active = slides?.[position];
  const latest = presentation?.latest;
  const canCast = !tvDisplay && typeof window.PresentationRequest === 'function';
  const footerHidden = tvDisplay || controlsHidden;

  useEffect(() => {
    let cancelled = false;
    Promise.all([parseCsv('/gifts_count.csv'), parseCsv('/guess_counts.csv')])
      .then(([gifts, guesses]) => {
        if (cancelled) return;
        const next = createPresentation(gifts.map(sanitizeRow), guesses.map(sanitizeRow));
        if (next) {
          if (tvDisplay) {
            const startSlide = new URLSearchParams(window.location.search).get('slide');
            setPosition(
              Math.max(
                0,
                next.slides.findIndex(({ id }) => id === startSlide),
              ),
            );
          }
          setPresentation(next);
        } else {
          setIssue('No contest results are available.');
        }
      })
      .catch(() => {
        if (!cancelled) setIssue('The contest results couldn’t load. Try refreshing the page.');
      });
    return () => {
      cancelled = true;
    };
  }, [tvDisplay]);

  const move = useCallback(
    (step) => {
      if (length) setPosition((previous) => (previous + step + length) % length);
    },
    [length],
  );

  useLayoutEffect(() => {
    if (!playing || !active) return;
    const timer = window.setTimeout(() => move(1), active.duration);
    return () => window.clearTimeout(timer);
  }, [active, move, playing]);

  useEffect(() => {
    if (!slides) return;
    const next = [...slides.slice(position + 1), ...slides.slice(0, position)].find(
      ({ result }) => result?.photo,
    );
    if (!next) return;
    const image = new Image();
    image.fetchPriority = 'low';
    image.sizes = photoSizes;
    image.srcset = buildSrcSet(next.result.photo, photoWidths, photoOptions);
    image.src = buildImageUrl(next.result.photo, photoOptions);
  }, [position, slides]);

  useEffect(() => {
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === screen.current);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await screen.current.requestFullscreen();
      setControlIssue('');
    } catch {
      setControlsHidden(false);
      setControlIssue('Full screen is unavailable. The slideshow still fills this window.');
    }
  }, []);

  const togglePlaying = useCallback(() => {
    setPlaying((current) => !current);
    setControlsHidden(false);
  }, []);
  useEffect(() => {
    if (tvDisplay) return;
    function handleKey(event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key.toLowerCase();
      if (event.key === 'ArrowLeft') move(-1);
      else if (event.key === 'ArrowRight') move(1);
      else if (event.key === ' ' && !event.target.closest?.('button, a')) togglePlaying();
      else if (key === 'f') toggleFullscreen();
      else if (key === 'h' && playing && length && !event.repeat) {
        setControlsHidden((hidden) => !hidden);
      } else return;
      event.preventDefault();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [length, move, playing, toggleFullscreen, togglePlaying, tvDisplay]);

  return (
    <main className="tv-slideshow" data-controls-hidden={footerHidden} ref={screen}>
      <header className="tv-banner">
        <div className="tv-brand" aria-label="Malos Christmas">
          <span aria-hidden="true">✦</span>
          <strong>Malos Christmas</strong>
        </div>
        {latest && (
          <>
            <div className="tv-banner-winner">
              {latest.photo && (
                <div className="tv-banner-portrait" data-year={latest.year}>
                  <img
                    sizes="(max-height: 530px) and (orientation: landscape) 132px, (max-width: 580px) 148px, 345px"
                    srcSet={buildSrcSet(latest.photo, [400, 640, 960], photoOptions)}
                    src={buildImageUrl(latest.photo, { ...photoOptions, w: 640 })}
                    alt=""
                    decoding="async"
                  />
                </div>
              )}
              <div className="tv-banner-winner-copy">
                <span>
                  Latest {latest.winners.length > 1 ? 'winners' : 'winner'} · {latest.year}
                </span>
                <strong>{latest.names}</strong>
              </div>
            </div>
            <div className="tv-banner-guess">
              <span>Winning guess</span>
              <strong>{formatNumber(latest.guess)}</strong>
            </div>
          </>
        )}
      </header>
      <div className="tv-stage" aria-live={playing ? 'off' : 'polite'}>
        {active ? (
          <Slide key={active.id} slide={active} presentation={presentation} />
        ) : (
          <p className="tv-loading" role="status">
            {issue || 'Loading contest results…'}
          </p>
        )}
      </div>
      <footer className="tv-footer" hidden={footerHidden} data-can-cast={canCast}>
        {controlIssue && (
          <p className="tv-message" role="status">
            {controlIssue}
          </p>
        )}
        {active && (
          <div
            className="tv-position"
            role="group"
            aria-label={`Slide ${position + 1} of ${length}: ${active.title}`}
          >
            <span>
              {position + 1} / {length}
            </span>
            <div className="tv-progress" aria-hidden="true">
              {slides.map(({ id }, index) => (
                <span key={id} data-current={index === position} />
              ))}
            </div>
          </div>
        )}
        <div className="tv-controls">
          <Link to="/" className="tv-back" aria-label="Back to contest">
            Back
          </Link>
          <div className="tv-transport" role="group" aria-label="Slideshow playback">
            <button
              type="button"
              onClick={() => move(-1)}
              disabled={!active}
              aria-label="Previous slide"
            >
              Prev
            </button>
            <button type="button" onClick={togglePlaying} disabled={!active}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              disabled={!active}
              aria-label="Next slide"
            >
              Next
            </button>
          </div>
          <button
            type="button"
            onClick={() => setControlsHidden(true)}
            disabled={!active || !playing}
            aria-label="Hide slideshow controls"
            aria-keyshortcuts="H"
            title="Hide controls (H)"
          >
            <span>
              Hide<span className="tv-hide-controls-label"> controls</span>
            </span>
          </button>
          {canCast && <SlideshowCastButton slideId={active?.id} onIssue={setControlIssue} />}
          <button
            type="button"
            className="tv-fullscreen"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
          >
            <span className="tv-fullscreen-label">
              {fullscreen ? 'Exit full screen' : 'Full screen'}
            </span>
            <span className="tv-fullscreen-compact" aria-hidden="true">
              {fullscreen ? 'Exit' : '⛶'}
            </span>
          </button>
        </div>
      </footer>
      {controlsHidden && !tvDisplay && (
        <button
          type="button"
          className="tv-show-controls"
          onClick={() => setControlsHidden(false)}
          aria-label="Show slideshow controls"
          aria-keyshortcuts="H"
        >
          <span>Click, tap, or press H to show controls</span>
        </button>
      )}
    </main>
  );
}

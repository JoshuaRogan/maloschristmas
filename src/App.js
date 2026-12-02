import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrapper,
  GroupWrapper,
  YearNav,
  YearArrow,
  Select,
  YearGrid,
  Loading,
  Card,
  CardTitle,
  TableScroll,
  Table,
  RecentWinners,
  WinnerPill,
} from './components/styled';
// Data / hooks
import { parseCsv, sanitizeRow } from './utils/csv';
import {
  buildYearTotals,
  combinePersonYear,
  compareGuessRows,
  deriveYearStats,
  deriveWinnersByYear,
  deriveOverallWinCounts,
  deriveBestGuessers,
  deriveAllTimeMeta,
  deriveAverageRanks,
} from './utils/data';
import useWindowWidth from './hooks/useWindowWidth';
import usePageTitle from './hooks/usePageTitle';
// Components
import TotalGiftsLineChart from './components/TotalGiftsLineChart';
import WinnerSection from './components/WinnerSection';
import YearStats from './components/YearStats';
import YearLeaderboard from './components/YearLeaderboard';
import YearBarChart from './components/YearBarChart';
import OverallWinners from './components/OverallWinners';
import BestGuessers from './components/BestGuessers';
import WinnerCarousel from './components/WinnerCarousel';
import { winnerImageMap } from './utils/images';
import AllTimeMeta from './components/AllTimeMeta';
import AverageRankLeaderboard from './components/AverageRankLeaderboard';

function App() {
  const [gifts, setGifts] = useState(null);
  const [guesses, setGuesses] = useState(null);
  const [selectedYear, setYear] = useState(null);
  const [error, setError] = useState(null);
  const [showCarousel, setShowCarousel] = useState(false);
  const [carouselYear, setCarouselYear] = useState(null);
  const winWidth = useWindowWidth();

  usePageTitle('Home');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [giftsRaw, guessesRaw] = await Promise.all([
          parseCsv('/gifts_count.csv'),
          parseCsv('/guess_counts.csv'),
        ]);
        if (cancelled) return;
        setGifts(giftsRaw.map(sanitizeRow));
        setGuesses(guessesRaw.map(sanitizeRow));
      } catch (e) {
        if (!cancelled) setError(e.message || 'Failed to load');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const giftsYearTotals = useMemo(() => (gifts ? buildYearTotals(gifts) : []), [gifts]);
  const allTimeTotalGifts = useMemo(
    () => giftsYearTotals.reduce((sum, y) => sum + (y.total || 0), 0),
    [giftsYearTotals],
  );
  const allYears = useMemo(() => giftsYearTotals.map((d) => d.year), [giftsYearTotals]);
  const year = allYears.includes(selectedYear) ? selectedYear : allYears[allYears.length - 1];
  const totalGiftsSelectedYear = useMemo(
    () => (giftsYearTotals.find((d) => d.year === year) || {}).total ?? null,
    [giftsYearTotals, year],
  );
  const personYear = useMemo(
    () =>
      gifts && guesses && year
        ? combinePersonYear(gifts, guesses, year, totalGiftsSelectedYear || 0)
        : [],
    [gifts, guesses, year, totalGiftsSelectedYear],
  );
  const sortedPersonYear = useMemo(
    () =>
      personYear
        .filter((r) => r.guess != null)
        .slice()
        .sort(compareGuessRows),
    [personYear],
  );
  const { winnerDiff, anyNonOver } = useMemo(() => {
    const valid = personYear.filter((p) => p.guess != null);
    if (!valid.length) return { winnerDiff: null, anyNonOver: false };
    const nonOver = valid.filter((p) => !p.over);
    if (nonOver.length) {
      const d = Math.min(...nonOver.map((p) => p.diff));
      return { winnerDiff: d, anyNonOver: true };
    }
    const d = Math.min(...valid.map((p) => p.diff));
    return { winnerDiff: d, anyNonOver: false };
  }, [personYear]);
  const currentYearWinners = useMemo(() => {
    if (winnerDiff == null) return [];
    return personYear.filter(
      (p) =>
        p.guess != null &&
        ((anyNonOver && !p.over && p.diff === winnerDiff) ||
          (!anyNonOver && p.over && p.diff === winnerDiff)),
    );
  }, [personYear, winnerDiff, anyNonOver]);
  const yearAgg = useMemo(() => deriveYearStats(personYear), [personYear]);
  const winnersByYear = useMemo(
    () => deriveWinnersByYear(gifts, guesses, giftsYearTotals),
    [gifts, guesses, giftsYearTotals],
  );
  const overallWinCounts = useMemo(() => deriveOverallWinCounts(winnersByYear), [winnersByYear]);
  const bestGuessers = useMemo(
    () => deriveBestGuessers(guesses, giftsYearTotals),
    [guesses, giftsYearTotals],
  );
  // derive years that had at least one exact (non-over) guess
  const exactYearSet = useMemo(() => {
    if (!winnersByYear.length) return new Set();
    return new Set(
      winnersByYear
        .filter((y) => y.winners.some((w) => w.diff === 0 && w.over === false))
        .map((y) => y.year),
    );
  }, [winnersByYear]);
  const allTimeMeta = useMemo(
    () => deriveAllTimeMeta(winnersByYear, gifts, guesses, giftsYearTotals),
    [winnersByYear, gifts, guesses, giftsYearTotals],
  );
  const averageRanks = useMemo(
    () => deriveAverageRanks(gifts, guesses, giftsYearTotals),
    [gifts, guesses, giftsYearTotals],
  );
  // Added: build winner summary rows with guesses
  const giftsTotalMap = useMemo(
    () => Object.fromEntries(giftsYearTotals.map((g) => [g.year, g.total])),
    [giftsYearTotals],
  );
  const winnerSummaryRows = useMemo(() => {
    if (!winnersByYear.length || !guesses) return [];
    return winnersByYear
      .slice()
      .sort((a, b) => Number(b.year) - Number(a.year))
      .flatMap((y) => {
        const total = giftsTotalMap[y.year];
        return y.winners.map((w) => {
          const guessRow = guesses.find((gr) => gr.Person === w.person);
          // sanitizeRow already converted numeric values; direct access
          const guessVal = guessRow ? guessRow[y.year] : null;
          return { year: y.year, person: w.person, total, guess: guessVal };
        });
      });
  }, [winnersByYear, guesses, giftsTotalMap]);

  const yearIndex = allYears.indexOf(year);
  const prevYear = yearIndex > 0 ? allYears[yearIndex - 1] : null;
  const nextYear =
    yearIndex >= 0 && yearIndex < allYears.length - 1 ? allYears[yearIndex + 1] : null;

  const openCarouselForYear = (y) => {
    setCarouselYear(y);
    setShowCarousel(true);
  };
  const closeCarousel = () => setShowCarousel(false);
  const showChartYear = (chartYear) => {
    setYear(chartYear);
    document.getElementById('contest-results')?.scrollIntoView();
  };

  if (error)
    return (
      <Wrapper>
        <Loading>Error: {error}</Loading>
      </Wrapper>
    );
  if (!gifts || !guesses)
    return (
      <Wrapper>
        <Loading>Loading Christmas Magic...</Loading>
      </Wrapper>
    );

  return (
    <Wrapper>
      <WinnerSection
        year={year}
        winners={currentYearWinners}
        winnerDiff={winnerDiff}
        anyNonOver={anyNonOver}
        totalGifts={totalGiftsSelectedYear}
        winnerImageMap={winnerImageMap}
        onOpenCarousel={openCarouselForYear}
      />
      <section className="home-section" id="contest-results" aria-labelledby="results-heading">
        <div className="section-header">
          <div>
            <h2 className="section-heading" id="results-heading">
              Contest results
            </h2>
            <p className="section-intro">Browse the guesses and gift totals from each Christmas.</p>
          </div>
          <YearNav>
            <label htmlFor="contest-year">Year</label>
            <YearArrow
              onClick={() => prevYear && setYear(prevYear)}
              disabled={!prevYear}
              aria-label="Previous year"
            >
              Prev
            </YearArrow>
            <Select
              id="contest-year"
              value={year ?? ''}
              onChange={(e) => setYear(e.target.value)}
              aria-label="Select year"
            >
              {allYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Select>
            <YearArrow
              onClick={() => nextYear && setYear(nextYear)}
              disabled={!nextYear}
              aria-label="Next year"
            >
              Next
            </YearArrow>
          </YearNav>
        </div>
        <RecentWinners role="group" aria-label="Recent contest winners">
          {winnersByYear
            .slice()
            .reverse()
            .slice(0, 5)
            .map(({ year: recentYear, winners }) => {
              const [winner, ...otherWinners] = winners;
              return (
                <WinnerPill
                  key={recentYear}
                  onClick={() => setYear(recentYear)}
                  aria-pressed={year === recentYear}
                >
                  <span className="pill-year">{recentYear}</span>
                  <span className="pill-person">
                    {winner.person}
                    {otherWinners.length > 0 && ` + ${otherWinners.length}`}
                  </span>
                </WinnerPill>
              );
            })}
        </RecentWinners>
        <YearGrid>
          <YearLeaderboard
            sortedPersonYear={sortedPersonYear}
            winnerDiff={winnerDiff}
            anyNonOver={anyNonOver}
            year={year}
          />
          <YearStats
            totalGifts={totalGiftsSelectedYear}
            personYear={personYear}
            winnerDiff={winnerDiff}
            anyNonOver={anyNonOver}
            yearAgg={yearAgg}
            year={year}
          />
          <YearBarChart
            year={year}
            personYear={personYear}
            anyNonOver={anyNonOver}
            winnerDiff={winnerDiff}
            totalGiftsSelectedYear={totalGiftsSelectedYear}
            winWidth={winWidth}
          />
        </YearGrid>
      </section>
      <section className="home-section" id="records" aria-labelledby="records-heading">
        <div className="section-header">
          <h2 className="section-heading" id="records-heading">
            All-time records
          </h2>
          <p className="record-summary">
            <strong>{allTimeTotalGifts.toLocaleString()}</strong> gifts since {allYears[0]}
          </p>
        </div>
        <TotalGiftsLineChart
          data={giftsYearTotals}
          year={year}
          winWidth={winWidth}
          onSelectYear={showChartYear}
          exactYearSet={exactYearSet}
        />
        <GroupWrapper className="record-grid">
          <OverallWinners winnersByYear={winnersByYear} overallWinCounts={overallWinCounts} />
          <Card>
            <CardTitle>Winners by year</CardTitle>
            <TableScroll $maxHeight={420}>
              <Table>
                <thead>
                  <tr>
                    <th className="table-num" style={{ textAlign: 'right' }}>
                      Year
                    </th>
                    <th className="table-person">Winner</th>
                    <th className="table-num">Total Gifts</th>
                    <th className="table-num">Guess</th>
                  </tr>
                </thead>
                <tbody>
                  {winnerSummaryRows.map((r) => (
                    <tr key={`${r.year}-${r.person}`}>
                      <td className="table-num" style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {r.year}
                      </td>
                      <td className="table-person">
                        <Link to={`/profile/${encodeURIComponent(r.person)}`}>{r.person}</Link>
                      </td>
                      <td className="table-num">{r.total?.toLocaleString?.() ?? '-'}</td>
                      <td className="table-num">{r.guess != null ? r.guess : '-'}</td>
                    </tr>
                  ))}
                  {!winnerSummaryRows.length && (
                    <tr>
                      <td
                        className="table-text"
                        colSpan={4}
                        style={{ padding: '6px', opacity: 0.6 }}
                      >
                        No winners yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </TableScroll>
          </Card>
          <BestGuessers bestGuessers={bestGuessers} />
          <AverageRankLeaderboard averageRanks={averageRanks} />
          <div className="wide">
            <AllTimeMeta meta={allTimeMeta} />
          </div>
        </GroupWrapper>
      </section>
      {showCarousel && (
        <WinnerCarousel
          year={carouselYear}
          onClose={closeCarousel}
          winnerImageMap={winnerImageMap}
        />
      )}
    </Wrapper>
  );
}

export default App;

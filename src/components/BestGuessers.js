import React, { useState, useMemo, useCallback } from 'react';
import { Card, CardTitle, TableScroll, Table, Stat } from './styled';
import { Link } from 'react-router-dom';

export default function BestGuessers({ bestGuessers }) {
  const [sort, setSort] = useState({ key: 'index', dir: 'desc' });
  const rankMap = useMemo(() => {
    if (!bestGuessers) return {};
    const ordered = bestGuessers.slice().sort((a, b) => {
      if (b.index !== a.index) return b.index - a.index;
      // tie-breaker stability (optional): higher accuracy, then name
      if (b.baseAccuracyPct !== a.baseAccuracyPct) return b.baseAccuracyPct - a.baseAccuracyPct;
      return a.person.localeCompare(b.person);
    });
    const map = {};
    ordered.forEach((r, i) => {
      map[r.person] = i + 1; // sequential rank based on Index order
    });
    return map;
  }, [bestGuessers]);

  const sortConfig = useMemo(
    () => ({
      person: { get: (r) => r.person.toLowerCase(), defaultDir: 'asc', type: 'string' },
      index: { get: (r) => r.index, defaultDir: 'desc', type: 'number' },
      accuracy: { get: (r) => r.baseAccuracyPct, defaultDir: 'desc', type: 'number' },
      avgErr: { get: (r) => r.avgAbsError, defaultDir: 'asc', type: 'number' },
      medianErr: { get: (r) => r.medianAbsError, defaultDir: 'asc', type: 'number' },
      years: { get: (r) => r.yearsParticipated, defaultDir: 'desc', type: 'number' },
    }),
    [],
  );

  const handleSort = useCallback(
    (key) => {
      setSort((prev) => {
        if (prev.key === key) {
          return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
        }
        return { key, dir: sortConfig[key].defaultDir };
      });
    },
    [sortConfig],
  ); // sortConfig keys static

  const sorted = useMemo(() => {
    if (!bestGuessers) return [];
    const cfg = sortConfig[sort.key];
    const arr = bestGuessers.slice();
    arr.sort((a, b) => {
      const av = cfg.get(a);
      const bv = cfg.get(b);
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (cfg.type === 'number') {
        if (av !== bv) return sort.dir === 'asc' ? av - bv : bv - av;
      } else {
        if (av !== bv) return sort.dir === 'asc' ? (av > bv ? 1 : -1) : av < bv ? 1 : -1;
      }
      // tie-breaker: higher index, then name
      if (a.index !== b.index) return b.index - a.index;
      return a.person.localeCompare(b.person);
    });
    return arr;
  }, [bestGuessers, sort, sortConfig]);

  const header = (label, keyName) => (
    <th
      className="sortable-column"
      aria-sort={
        sort.key === keyName ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined
      }
    >
      <button type="button" onClick={() => handleSort(keyName)}>
        {label}
      </button>
    </th>
  );

  return (
    <Card style={{ margin: 0 }}>
      <CardTitle>Best guesser index</CardTitle>
      <Stat>
        <strong>Index</strong> = Accuracy × Participation
      </Stat>
      <Stat>Players qualify after six years. Participation is capped at ten years.</Stat>
      <TableScroll tabIndex={0} aria-label="Best guesser index table">
        <Table>
          <thead>
            <tr>
              <th className="table-rank">#</th>
              {header('Person', 'person')}
              {header('Index', 'index')}
              {header('Accuracy', 'accuracy')}
              {header('Avg. miss', 'avgErr')}
              {header('Median miss', 'medianErr')}
              {header('Years', 'years')}
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.person} className={rankMap[r.person] === 1 ? 'highlight' : ''}>
                <td className="table-rank">{rankMap[r.person]}</td>
                <td className="table-person">
                  <Link
                    to={`/profile/${encodeURIComponent(r.person)}`}
                    style={{ color: 'inherit', textDecoration: 'none' }}
                  >
                    {r.person}
                  </Link>
                  {rankMap[r.person] === 1 && ' 🥇'}
                </td>
                <td className="table-num">{r.index.toFixed(1)}</td>
                <td className="table-num">
                  {(Math.round(r.baseAccuracyPct * 10) / 10).toFixed(1)}
                </td>
                <td className="table-num">{Math.round(r.avgAbsError * 10) / 10}</td>
                <td className="table-num">{Math.round(r.medianAbsError * 10) / 10}</td>
                <td className="table-num">{r.yearsParticipated}</td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td className="table-text" colSpan={7} style={{ padding: '6px', opacity: 0.6 }}>
                  No eligible guessers (need 6+ years).
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </TableScroll>
    </Card>
  );
}

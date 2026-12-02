import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardTitle, Stat, TableScroll, Table } from './styled';

export default function YearLeaderboard({ rankedGuesses, winners, year }) {
  const [expanded, setExpanded] = useState(false);
  const [winningGuess] = winners;
  const previewCount = Math.max(5, winners.length);
  const hasMore = rankedGuesses.length > previewCount;
  const shownGuesses = expanded ? rankedGuesses : rankedGuesses.slice(0, previewCount);

  return (
    <Card>
      <div className="leaderboard-heading">
        <CardTitle id="year-leaderboard-heading">{year} leaderboard</CardTitle>
        {hasMore && (
          <button
            type="button"
            className="leaderboard-toggle"
            aria-expanded={expanded}
            aria-controls="year-leaderboard-table"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? `Show top ${previewCount}` : `Show all ${rankedGuesses.length} guesses`}
          </button>
        )}
      </div>
      {shownGuesses.length ? (
        <TableScroll
          id="year-leaderboard-table"
          $maxHeight={null}
          tabIndex={0}
          aria-label={`${year} leaderboard table`}
        >
          <Table className="year-results-table" aria-labelledby="year-leaderboard-heading">
            <thead>
              <tr>
                <th className="table-rank">#</th>
                <th className="table-person">Person</th>
                <th className="table-num">Guess</th>
                <th className="table-text">Result</th>
              </tr>
            </thead>
            <tbody>
              {shownGuesses.map((guess, index) => {
                const { person, over, diff } = guess;
                const isWinner = winners.some((winner) => winner.person === person);
                const isCloserOver =
                  winningGuess && !winningGuess.over && over && diff < winningGuess.diff;
                const rowClass = isWinner
                  ? `highlight${over ? ' over' : ''}`
                  : isCloserOver
                    ? 'highlight-closer-over'
                    : '';
                return (
                  <tr
                    key={person}
                    className={rowClass}
                    title={isCloserOver ? 'Closer than winner but went over' : undefined}
                  >
                    <td className="table-rank">{index + 1}</td>
                    <td className="table-person">
                      <div className="leaderboard-player">
                        <Link
                          to={`/profile/${encodeURIComponent(person)}`}
                          title={`View ${person} profile`}
                        >
                          {person}
                        </Link>
                        {isWinner && <span className="result-winner">Winner</span>}
                      </div>
                    </td>
                    <td className="table-num">{guess.guess}</td>
                    <td className="table-text">
                      {over ? `Over by ${diff}` : diff === 0 ? 'Exact!' : `Under by ${diff}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </TableScroll>
      ) : (
        <Stat>No guesses are recorded for this year.</Stat>
      )}
    </Card>
  );
}

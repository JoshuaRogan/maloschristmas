import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardTitle, WinnersGrid, TableScroll, Table, Stat } from './styled';

export default function OverallWinners({ winnersByYear, overallWinCounts }) {
  return (
    <WinnersGrid>
      <Card style={{ margin: 0 }}>
        <CardTitle>Most wins</CardTitle>
        <Stat>
          Total years with winners: <strong>{winnersByYear.length}</strong>
        </Stat>
        <Stat>★ Exact winning guess</Stat>
        <TableScroll $maxHeight={345} tabIndex={0} aria-label="Most wins table">
          <Table>
            <thead>
              <tr>
                <th className="table-rank">#</th>
                <th className="table-person">Person</th>
                <th className="table-num">Wins</th>
                <th className="table-text">Years</th>
              </tr>
            </thead>
            <tbody>
              {overallWinCounts.map((r, i) => (
                <tr key={r.person} className={i === 0 ? 'highlight' : ''}>
                  <td className="table-rank">{i + 1}</td>
                  <td className="table-person">
                    <Link
                      to={`/profile/${encodeURIComponent(r.person)}`}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      {r.person}
                    </Link>
                  </td>
                  <td className="table-num">{r.wins}</td>
                  <td className="table-text" style={{ whiteSpace: 'nowrap' }}>
                    {r.yearsDetailed.map((yObj, idx) => (
                      <span
                        key={yObj.year}
                        style={yObj.exact ? { color: 'var(--gold)', fontWeight: 700 } : undefined}
                      >
                        {yObj.exact && '★'}
                        {yObj.year}
                        {idx < r.yearsDetailed.length - 1 && ', '}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
              {overallWinCounts.length === 0 && (
                <tr>
                  <td className="table-text" colSpan={4} style={{ padding: '6px', opacity: 0.6 }}>
                    No winners yet.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </TableScroll>
      </Card>
    </WinnersGrid>
  );
}

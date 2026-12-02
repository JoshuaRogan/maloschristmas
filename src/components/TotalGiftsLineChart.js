import React from 'react';
import { Card, CardTitle } from './styled';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import CustomTooltip from './CustomTooltip';

export default function TotalGiftsLineChart({ data, year, winWidth, onSelectYear, exactYearSet }) {
  const selectYear = (payload) => payload?.year && onSelectYear(String(payload.year));
  const renderDot = ({ cx, cy, payload }) => {
    const active = payload.year === year;
    const exact = exactYearSet.has(payload.year);
    return (
      <circle
        key={payload.year}
        cx={cx}
        cy={cy}
        r={active ? 6 : exact ? 4 : 2.5}
        stroke={active ? 'var(--wine)' : exact ? 'var(--gold)' : 'var(--green)'}
        strokeWidth={active || exact ? 2 : 1}
        fill={active ? 'var(--wine)' : exact ? 'var(--gold-pale)' : 'var(--surface)'}
        onClick={() => selectYear(payload)}
        style={{ cursor: 'pointer' }}
      >
        <title>
          {payload.year}
          {exact ? ' · Exact winning guess' : ''}
        </title>
      </circle>
    );
  };

  return (
    <Card
      as="section"
      id="gift-history"
      className="gift-history"
      aria-labelledby="gift-history-heading"
    >
      <div className="chart-heading">
        <CardTitle id="gift-history-heading">Total gifts over the years</CardTitle>
        <span className="chart-note">
          <i className="chart-key exact" />
          Exact winning guess
        </span>
      </div>
      <div className="chart-area" style={{ height: winWidth < 600 ? 225 : 295 }}>
        <ResponsiveContainer>
          <LineChart
            data={data}
            margin={{ top: 14, right: 15, left: 0 }}
            onClick={(event) => selectYear(event?.activePayload?.[0]?.payload)}
          >
            <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 3" />
            <XAxis
              dataKey="year"
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              interval="preserveStartEnd"
              minTickGap={winWidth < 600 ? 23 : 37}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
            <YAxis
              width={35}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine x={year} stroke="var(--wine)" strokeDasharray="4 4" />
            <Line
              type="monotone"
              dataKey="total"
              name="Total gifts"
              stroke="var(--green)"
              strokeWidth={2}
              dot={renderDot}
              activeDot={{ r: 6, fill: 'var(--green)', stroke: 'var(--surface)' }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

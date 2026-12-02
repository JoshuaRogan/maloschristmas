import React, { useMemo, useRef, useState, useLayoutEffect, useEffect } from 'react';
import { Card, CardTitle } from './styled';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import CustomTooltip from './CustomTooltip';

export default function YearBarChart({
  year,
  personYear,
  anyNonOver,
  winnerDiff,
  totalGiftsSelectedYear,
  winWidth,
}) {
  const barData = useMemo(() => {
    const data = personYear
      .filter((p) => p.guess != null)
      .map((p) => ({ ...p, distance: p.diff, sortKey: p.diff }));
    return data.sort((a, b) => {
      const aWin = anyNonOver ? !a.over && a.diff === winnerDiff : a.over && a.diff === winnerDiff;
      const bWin = anyNonOver ? !b.over && b.diff === winnerDiff : b.over && b.diff === winnerDiff;
      if (aWin !== bWin) return aWin ? -1 : 1;
      if (a.over !== b.over) return a.over ? 1 : -1;
      if (a.diff !== b.diff) return a.diff - b.diff;
      return a.person.localeCompare(b.person);
    });
  }, [personYear, anyNonOver, winnerDiff]);

  const barChartHeight = winWidth < 600 ? 315 : 340;
  const xTickAngle = winWidth < 500 ? -70 : -45;
  const xTickFontSize = winWidth < 500 ? 9 : 11;
  const baseBarSlot = winWidth < 600 ? 34 : 40;
  const requiredBarWidth = barData.length * baseBarSlot + 120;
  const barOuterRef = useRef(null);
  const [barOuterWidth, setBarOuterWidth] = useState(0);
  useLayoutEffect(() => {
    const el = barOuterRef.current;
    if (!el) return;
    let frame = null;
    const update = () => {
      frame = null;
      const w = el.clientWidth;
      if (w && Math.abs(w - barOuterWidth) > 1) setBarOuterWidth(w);
    };
    const ro = new ResizeObserver(() => {
      if (frame == null) frame = requestAnimationFrame(update);
    });
    ro.observe(el);
    update();
    return () => {
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [barOuterWidth]);
  const HYST = 16;
  const needScroll = barOuterWidth ? requiredBarWidth > barOuterWidth + HYST : false;
  const canDisableScroll = barOuterWidth ? requiredBarWidth < barOuterWidth - HYST : false;
  const [scrollMode, setScrollMode] = useState(false);
  useEffect(() => {
    if (scrollMode) {
      if (canDisableScroll) setScrollMode(false);
    } else {
      if (needScroll) setScrollMode(true);
    }
  }, [needScroll, canDisableScroll, scrollMode]);
  const innerBarWidth =
    scrollMode && barOuterWidth ? Math.max(requiredBarWidth, barOuterWidth) : '100%';

  return (
    <Card style={{ gridColumn: '1 / -1' }}>
      <div className="chart-heading">
        <CardTitle>{year} guesses vs. total gifts</CardTitle>
        <span className="chart-note">
          <i className="chart-key winner" /> Winner
          <i className="chart-key under" /> Under
          <i className="chart-key over" /> Over
        </span>
      </div>
      <div
        className="chart-area"
        style={{ width: '100%', height: barChartHeight, overflowX: scrollMode ? 'auto' : 'hidden' }}
        tabIndex={scrollMode ? 0 : undefined}
        aria-label={scrollMode ? 'Guesses chart, scroll horizontally for more names' : undefined}
        ref={barOuterRef}
      >
        <div style={{ width: innerBarWidth, height: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              margin={{ top: 8, right: 12, left: 0, bottom: 32 }}
              barCategoryGap={winWidth < 600 ? '8%' : '10%'}
              barGap={-2}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis
                dataKey="person"
                axisLine={false}
                tickLine={false}
                tickMargin={5}
                angle={xTickAngle}
                textAnchor="end"
                interval={0}
                height={winWidth < 500 ? 105 : 95}
                tick={{ fill: 'var(--muted)', fontSize: xTickFontSize }}
              />
              <YAxis
                width={34}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--muted)', fontSize: xTickFontSize }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="guess"
                name="Guess"
                barSize={winWidth < 600 ? 12 : 16}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              >
                {barData.map((entry, idx) => {
                  const isWinner =
                    entry.guess != null &&
                    ((anyNonOver && !entry.over && entry.diff === winnerDiff) ||
                      (!anyNonOver && entry.over && entry.diff === winnerDiff));
                  const fill = isWinner ? 'var(--green)' : entry.over ? 'var(--wine)' : '#92a58f';
                  return <Cell key={`cell-${idx}`} fill={fill} />;
                })}
              </Bar>
              <ReferenceLine
                y={totalGiftsSelectedYear || 0}
                stroke="var(--gold)"
                strokeDasharray="5 4"
                ifOverflow="extendDomain"
                label={{
                  value: `${totalGiftsSelectedYear ?? 0} gifts`,
                  position: 'insideTopRight',
                  fill: 'var(--gold)',
                  fontSize: 11,
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}

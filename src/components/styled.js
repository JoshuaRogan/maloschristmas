import styled from 'styled-components';
import { Link } from 'react-router-dom';

export const Wrapper = styled.div`
  width: min(100% - 2 * var(--gutter), var(--content));
  margin: 0 auto;
  padding: clamp(1.25rem, 4vw, 3rem) 0 2rem;
`;

export const Title = styled.h1.attrs({ className: 'page-heading' })`
  margin-bottom: 1rem;
`;

export const Card = styled.div`
  min-width: 0;
  padding: clamp(0.95rem, 2vw, 1.45rem);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;

  & > * + * {
    margin-top: 0.8rem;
  }
`;

export const CardTitle = styled.h2`
  margin: 0;
  color: var(--forest);
  font: 600 clamp(1.22rem, 2.4vw, 1.65rem) / 1.17 var(--heading);
  letter-spacing: -0.025em;
`;

export const RecordDetails = styled(Card).attrs({ as: 'details', open: true })`
  grid-column: 1 / -1;
  padding-block: 0;

  &[open] {
    padding-bottom: clamp(0.95rem, 2vw, 1.45rem);
  }

  > summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: 52px;
    padding-block: 0.5rem;
    list-style: none;
    cursor: pointer;
    color: var(--forest);
    font: 600 1.22rem/1.25 var(--heading);
  }

  > summary::-webkit-details-marker {
    display: none;
  }

  > summary::after {
    content: '';
    flex: 0 0 0.75rem;
    height: 0.75rem;
    background:
      linear-gradient(var(--wine), var(--wine)) center / 100% 2px no-repeat,
      linear-gradient(var(--wine), var(--wine)) center / 2px 100% no-repeat;
  }

  &[open] > summary {
    border-bottom: 1px solid var(--line);
  }

  &[open] > summary::after {
    background-size:
      100% 2px,
      0 0;
  }
`;

export const Select = styled.select`
  appearance: none;
  min-height: 44px;
  width: 100%;
  max-width: 100%;
  padding: 0.45rem 2.25rem 0.45rem 0.75rem;
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--forest);
  background:
    linear-gradient(45deg, transparent 50%, var(--green) 50%) calc(100% - 17px) 52% / 5px 5px
      no-repeat,
    linear-gradient(135deg, var(--green) 50%, transparent 50%) calc(100% - 12px) 52% / 5px 5px
      no-repeat,
    var(--surface);
  font-weight: 650;
  cursor: pointer;
`;

export const YearNav = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  min-width: 0;

  label {
    margin-right: 0.35rem;
    color: var(--muted);
    font-size: 0.875rem;
    font-weight: 650;
  }

  select {
    width: 5.8rem;
  }
`;

export const YearArrow = styled.button`
  min-height: 44px;
  padding: 0.4rem 0.65rem;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--forest);
  font-size: 0.875rem;
  font-weight: 650;

  &:hover:not(:disabled) {
    background: var(--sage);
  }
  &:disabled {
    color: var(--muted);
    opacity: 0.62;
  }
`;

export const GroupWrapper = styled.div`
  display: grid;
  gap: 1rem;
  margin-top: 1rem;
`;

export const YearGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.14fr);
  align-items: start;
  gap: 1rem;

  @media (max-width: 850px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const RecentWinners = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.5rem;
  margin-bottom: 1rem;

  @media (max-width: 760px) {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: minmax(7.65rem, 1fr);
    overflow-x: auto;
    scroll-snap-type: x proximity;
    scroll-padding-inline: 4px;
    scrollbar-width: thin;
    scrollbar-color: var(--line) transparent;
    padding: 4px 4px 0.6rem;
    margin: -4px -4px 0.65rem;
  }

  @media (max-width: 360px) {
    grid-auto-columns: minmax(7rem, 1fr);
  }
`;

export const WinnerPill = styled.button`
  display: grid;
  justify-items: start;
  align-content: center;
  min-width: 0;
  min-height: 65px;
  padding: 0.55rem 0.8rem;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--forest);
  text-align: left;
  line-height: 1.25;
  scroll-snap-align: start;

  .pill-year {
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--wine);
  }
  .pill-person {
    font-size: 0.91rem;
    font-weight: 650;
    margin-top: 0.14rem;
    overflow-wrap: anywhere;
  }
  &:hover {
    border-color: var(--green);
  }
  &[aria-pressed='true'] {
    border-color: var(--green);
    background: var(--sage);
  }
`;

export const WinnersGrid = styled.div`
  min-width: 0;
`;

export const StatBoxGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(115px, 100%), 1fr));
  gap: 0.55rem;
`;

export const StatBox = styled.div`
  position: relative;
  min-width: 0;
  min-height: 94px;
  padding: 0.7rem 0.75rem;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--surface-muted);

  &[data-highlight='true'] {
    background: var(--gold-pale);
  }

  @media (max-width: 600px) {
    min-height: 76px;
    padding-inline: 0.6rem;
  }
`;

export const StatLabel = styled.div`
  color: var(--muted);
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.25;
`;

export const StatValue = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.15rem 0.35rem;
  align-items: baseline;
  margin-top: 0.3rem;
  color: var(--forest);
  font: 600 clamp(1.25rem, 2.5vw, 1.65rem) / 1.1 var(--heading);
  font-variant-numeric: lining-nums tabular-nums;
`;

export const StatMeta = styled.div`
  margin-top: 0.3rem;
  font-size: 0.79rem;
  line-height: 1.25;
  color: var(--muted);
  overflow-wrap: anywhere;
  a:hover {
    text-decoration: underline !important;
  }
`;

export const Stat = styled.div`
  color: var(--muted);
  font-size: 0.875rem;
`;

export const Loading = styled.div`
  min-height: 32vh;
  display: grid;
  place-items: center;
  color: var(--muted);
  font-size: 1.1rem;
`;

export const TableScroll = styled.div`
  overflow: auto;
  max-height: ${({ $maxHeight }) => ($maxHeight === null ? 'none' : `${$maxHeight || 340}px`)};
  border: 1px solid var(--line);
  border-radius: 9px;
  scrollbar-width: thin;
  scrollbar-color: #a5b0a2 transparent;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  color: var(--ink);
  font-size: 0.88rem;
  line-height: 1.35;

  th,
  td {
    padding: 0.64rem 0.72rem;
    vertical-align: middle;
  }
  thead th {
    position: sticky;
    top: 0;
    z-index: 1;
    background: #efeee4;
    color: var(--forest);
    font-size: 0.78rem;
    font-weight: 700;
    white-space: nowrap;
    border-bottom: 1px solid var(--line);
  }

  tbody tr + tr td {
    border-top: 1px solid #eae7dc;
  }
  tbody tr:nth-child(even) {
    background: var(--surface-muted);
  }
  tbody tr:hover {
    background: #f1f2e9;
  }
  tbody tr.highlight {
    background: var(--sage);
    font-weight: 650;
  }
  tbody tr.highlight.over {
    background: var(--wine-pale);
  }
  tbody tr.highlight-closer-over {
    background: var(--gold-pale);
  }
  a {
    color: var(--green);
  }
  a:hover {
    text-decoration: underline !important;
    text-underline-offset: 0.18em;
  }

  .table-rank,
  .rank {
    text-align: center;
  }
  .table-person,
  .table-text,
  .year,
  .result {
    text-align: left;
  }
  .table-num,
  .num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  th.sortable-column {
    padding: 0;
  }
  .sortable-column button {
    width: 100%;
    min-height: 40px;
    padding: 0.45rem 0.55rem;
    border: 0;
    color: inherit;
    background: none;
    font-weight: inherit;
    white-space: nowrap;
  }
  .sortable-column button:focus-visible {
    outline-offset: -3px;
  }
  .sortable-column button:hover,
  .sortable-column[aria-sort] {
    background: var(--sage);
  }
  &.profile-table td {
    white-space: nowrap;
  }
  &.year-results-table .table-text {
    white-space: nowrap;
  }

  @media (max-width: 600px) {
    th,
    td {
      padding: 0.56rem 0.5rem;
    }
    &.year-results-table .table-rank {
      padding-inline: 0.34rem;
    }
    &.year-results-table .table-person {
      width: 38%;
    }
    &.year-results-table .table-text {
      font-size: 0.82rem;
    }
  }

  @media (max-width: 360px) {
    &.year-results-table th,
    &.year-results-table td {
      padding-inline: 0.35rem;
    }
  }
`;

export const TooltipBox = styled.div`
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--ink);
  background: var(--surface);
  box-shadow: 0 4px 18px rgba(25, 37, 28, 0.13);
  font-size: 0.875rem;
`;

export const RankBadge = styled.div`
  position: absolute;
  top: 0.58rem;
  right: 0.65rem;
  display: inline-block;
  padding: 0.1rem 0.45rem;
  border-radius: 99px;
  color: var(--forest);
  background: var(--sage);
  font-size: 0.75rem;
  font-weight: 700;

  &.rank-1 {
    background: var(--gold-pale);
  }
  &.rank-2 {
    background: #e7ecea;
  }
  &.rank-3 {
    background: var(--wine-pale);
  }
`;

export const HomeLink = styled(Link)`
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.8rem;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--forest);
  font-size: 0.9rem;
  font-weight: 650;
  text-decoration: none;

  &:hover {
    background: var(--sage);
  }
`;

export const CarouselOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  overflow: auto;
  padding: 1rem;
  background: rgba(17, 31, 24, 0.94);
  color: #fff9ed;

  @media (max-height: 500px) {
    padding: 0.65rem;
  }
`;

export const CarouselContent = styled.div`
  display: grid;
  gap: 0.75rem;
  width: min(100%, 960px);
  margin: auto;

  .carousel-thumbnails {
    position: relative;
    display: flex;
    gap: 0.45rem;
    max-width: 100%;
    overflow-x: auto;
    padding: 0.3rem;
    scrollbar-width: thin;
  }

  @media (max-height: 500px) {
    gap: 0.45rem;
  }
`;

export const CarouselImageWrap = styled.div`
  position: relative;
  height: min(68svh, calc(100svh - 10.5rem));
  overflow: hidden;
  border: 1px solid #537064;
  border-radius: 12px;
  background: var(--forest-deep);
  touch-action: pan-y;

  .carousel-photo,
  .carousel-photo img {
    position: absolute;
    inset: 0;
  }

  .carousel-photo img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
  }

  .carousel-preview {
    filter: blur(12px);
  }

  .carousel-full-photo {
    opacity: 0;
    transition: opacity 180ms ease-out;
  }

  .carousel-photo[data-status='ready'] .carousel-full-photo {
    opacity: 1;
  }

  .carousel-photo[data-status='ready'] .carousel-preview {
    visibility: hidden;
    transition: visibility 0s 180ms;
  }

  @media (max-height: 500px) {
    height: max(90px, calc(100svh - 9rem));
  }

  @media (prefers-reduced-motion: reduce) {
    .carousel-full-photo,
    .carousel-photo[data-status='ready'] .carousel-preview {
      transition: none;
    }
  }
`;

export const CarouselNavButton = styled.button`
  min-height: 44px;
  padding: 0.45rem 0.7rem;
  border: 1px solid #b1bdb5;
  border-radius: 7px;
  background: var(--forest-deep);
  color: #fff9ed;
  font-size: 0.825rem;
  font-weight: 650;

  &:hover:not(:disabled) {
    background: var(--green);
  }
  &:disabled {
    opacity: 0.48;
  }
`;

export const CarouselCloseButton = styled(CarouselNavButton)`
  background: #fff9ed;
  border-color: #fff9ed;
  color: var(--forest-deep);

  &:hover:not(:disabled) {
    background: var(--gold-pale);
  }
`;

export const CarouselYear = styled.div`
  color: #fff9ed;
  font: 600 1.55rem/1.3 var(--heading);
`;

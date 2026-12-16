import type { ReactNode } from 'react';
import { highlightSegments } from '../services/searchService';

interface SearchHighlightProps {
  text: string;
  query: string;
  className?: string;
}

/** Renders text with case-insensitive query matches wrapped in <mark>. */
const SearchHighlight = ({ text, query, className }: SearchHighlightProps) => {
  const segments = highlightSegments(text, query);
  const nodes: ReactNode[] = segments.map((segment, index) =>
    segment.match ? (
      <mark
        key={index}
        className="rounded bg-neon-yellow/30 px-0.5 text-neon-yellow"
      >
        {segment.text}
      </mark>
    ) : (
      <span key={index}>{segment.text}</span>
    ),
  );

  return <span className={className}>{nodes}</span>;
};

export default SearchHighlight;

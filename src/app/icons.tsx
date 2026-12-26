// The only icon set of the app: simple inline SVG, drawn with the text colour.
const PATHS = {
  alert: 'M12 3 2 21h20L12 3zM12 10v5M12 18h.01',
  block: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6 6l12 12',
  building: 'M4 21V5l8-2 8 2v16M2 21h20M12 8v6M9 11h6M10 21v-4h4v4',
  check: 'M4 12l5 5L20 6',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  dot: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  drop: 'M12 3s-7 7.5-7 12a7 7 0 0 0 14 0c0-4.500-7-12-7-12zM9 15a3 3 0 0 0 3 3',
  flask: 'M9 3h6M10 3v6l-5 10a1.5 1.5 0 0 0 1.400 2h11.200a1.500 1.500 0 0 0 1.400-2L14 9V3M7.500 15h9',
  heart: 'M12 20S3 14.500 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 14.500 12 20 12 20zM6 12h3l1.500-3 3 6 1.500-3h3',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  pill: 'M10.500 20.500a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7l-10 10zM8.500 8.500l7 7',
  printer: 'M7 8V3h10v5M7 17H3V9h18v8h-4M7 14h10v7H7z',
  reset: 'M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5',
  stethoscope: 'M5 3v6a5 5 0 0 0 10 0V3M10 14v2a5 5 0 0 0 10 0v-2M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  tooth: 'M7 3C4 3 3 6 4 9c1 2.500 1 4 1.500 7s1 5 2.500 5 1.500-6 4-6 2.500 6 4 6 2-2 2.500-5 .5-4.500 1.500-7c1-3 0-6-3-6-2 0-3 1-5 1S9 3 7 3z',
  x: 'M6 6l12 12M18 6 6 18',
};
export type IconName = keyof typeof PATHS;

export const Icon = ({ name, size = 18 }: { name: IconName; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

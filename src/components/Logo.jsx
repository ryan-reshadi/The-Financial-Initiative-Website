const MARKS = {
  duo: '/brand-mark-duo.png',
  color: '/brand-emblem-color.png',
};

export function BrandMark({ size = 38, variant = 'duo' }) {
  return (
    <img
      src={MARKS[variant] ?? MARKS.duo}
      alt="The Financial Initiative Logo"
      width={size}
      height={size}
      className="brand__mark"
      decoding="async"
    />
  );
}

export default function Logo({ variant = 'duo', size = 38, plate = false }) {
  const mark = <BrandMark size={size} variant={variant} />;

  return (
    <span className="brand">
      {plate ? <span className="brand__plate">{mark}</span> : mark}
      <span className="brand__text">
        <span className="brand__name">The Financial</span>
        <span className="brand__sub">Initiative</span>
      </span>
    </span>
  );
}
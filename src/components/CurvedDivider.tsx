interface CurvedDividerProps {
  fill: string;
  variant?: 'arch' | 'wave' | 'swoop';
  flip?: boolean;
  className?: string;
}

const PATHS: Record<NonNullable<CurvedDividerProps['variant']>, string> = {
  arch: 'M0,80 C360,0 1080,0 1440,80 L1440,124 L0,124 Z',
  wave: 'M0,56 C240,116 480,4 720,56 C960,108 1200,8 1440,56 L1440,124 L0,124 Z',
  swoop: 'M0,20 C420,116 1020,116 1440,16 L1440,124 L0,124 Z',
};

export default function CurvedDivider({
  fill,
  variant = 'arch',
  flip = false,
  className = '',
}: CurvedDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative -my-px w-full overflow-hidden leading-none ${
        flip ? 'rotate-180' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block h-12 w-full sm:h-16 lg:h-24"
      >
        <path d={PATHS[variant]} fill={fill} />
      </svg>
    </div>
  );
}

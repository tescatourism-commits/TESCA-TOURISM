'use client';

interface ProtectedImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}

export default function ProtectedImage({
  src,
  alt,
  width,
  height,
  className = '',
}: ProtectedImageProps) {
  return (
    <div
      className="relative select-none"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        className={`pointer-events-none select-none ${className}`}
      />
      {/* Transparent shield prevents right-click "Open image in new tab" / "Copy image" / "Save image as" */}
      <div
        aria-hidden="true"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        className="absolute inset-0 z-10 select-none"
      />
    </div>
  );
}

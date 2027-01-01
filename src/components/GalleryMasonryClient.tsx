'use client';

import Masonry, { type MasonryItem } from './Masonry';

interface Props {
  items: MasonryItem[];
}

export default function GalleryMasonryClient({ items }: Props) {
  return (
    <div className="space-y-5">
      <p className="text-xs font-medium text-ink-muted">
        Click any photo to view full size • Drag photos on desktop to rearrange
      </p>
      <Masonry
        items={items}
        columnWidth={300}
        gap={16}
        radius={20}
        animateFrom="bottom"
        stagger={0.04}
        duration={0.58}
        bounce={0.14}
        blurToFocus
        focusOnHover
        revealOnScroll
        hoverEffect="zoom"
        captions="hover"
        parallax={0.18}
        lightbox
        draggable
      />
    </div>
  );
}

import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  CarouselOverlay,
  CarouselContent,
  CarouselImageWrap,
  CarouselNavButton,
  CarouselCloseButton,
  CarouselYear,
} from './styled';
import { buildImageUrl, buildSrcSet } from '../utils/images';

const fullImageOptions = { w: 1200, fit: 'contain', q: 75 };
const fullImageSizes = '(max-width: 992px) calc(100vw - 32px), 960px';

function CarouselPhoto({ photo }) {
  const [status, setStatus] = useState('loading');

  async function showDecodedPhoto(event) {
    const image = event.currentTarget;
    await image.decode().catch(() => {});
    if (image.isConnected && image.complete && image.naturalWidth) {
      setStatus('ready');
    }
  }

  return (
    <div className="carousel-photo" data-status={status}>
      <img className="carousel-preview" src={photo.preview} alt="" aria-hidden="true" />
      <img
        className="carousel-full-photo"
        sizes={fullImageSizes}
        srcSet={photo.srcSet}
        src={photo.src}
        alt={`Winner ${photo.year}`}
        aria-hidden={status !== 'ready'}
        decoding="async"
        onLoad={showDecodedPhoto}
        onError={() => setStatus('failed')}
      />
      {status !== 'ready' && (
        <p className="carousel-feedback" role="status">
          {status === 'failed' ? `The photo for ${photo.year} couldn’t load.` : 'Loading photo…'}
        </p>
      )}
    </div>
  );
}

export default function WinnerCarousel({ year, onClose, winnerImageMap }) {
  const images = useMemo(
    () =>
      Object.entries(winnerImageMap)
        .filter(([, src]) => !!src)
        .map(([year, src]) => ({
          year,
          src: buildImageUrl(src, fullImageOptions),
          srcSet: buildSrcSet(src, [400, 640, 800, 1000, 1200], fullImageOptions),
          preview: buildImageUrl(src, { w: 128, fit: 'contain', q: 55 }),
        }))
        .sort((a, b) => b.year.localeCompare(a.year)),
    [winnerImageMap],
  );

  const initialIndex = useMemo(() => images.findIndex((i) => i.year === year), [images, year]);
  const [index, setIndex] = useState(initialIndex >= 0 ? initialIndex : 0);
  useEffect(() => {
    if (initialIndex >= 0) setIndex(initialIndex);
  }, [initialIndex]);

  const current = images[index];
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const activeThumbnailRef = useRef(null);

  const goPrev = useCallback(() => setIndex((i) => (i > 0 ? i - 1 : i)), []);
  const goNext = useCallback(
    () => setIndex((i) => (i < images.length - 1 ? i + 1 : i)),
    [images.length],
  );

  // Swipe / drag support
  const gestureRef = useRef(null);
  const startGesture = useCallback((clientX, clientY) => {
    gestureRef.current = {
      startX: clientX,
      startY: clientY,
      used: false,
    };
  }, []);
  const moveGesture = useCallback(
    (clientX, clientY) => {
      const g = gestureRef.current;
      if (!g || g.used) return;
      const dx = clientX - g.startX;
      const dy = clientY - g.startY;
      if (Math.abs(dx) < 40) return; // threshold
      if (Math.abs(dy) > Math.abs(dx) * 0.65) return; // mostly horizontal
      if (dx > 0) {
        goPrev();
      } else {
        goNext();
      }
      g.used = true; // prevent multiple navigations per gesture
    },
    [goPrev, goNext],
  );
  const endGesture = useCallback(() => {
    gestureRef.current = null;
  }, []);

  const onTouchStart = useCallback(
    (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      startGesture(t.clientX, t.clientY);
    },
    [startGesture],
  );
  const onTouchMove = useCallback(
    (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      moveGesture(t.clientX, t.clientY);
    },
    [moveGesture],
  );
  const onTouchEnd = useCallback(() => endGesture(), [endGesture]);

  const pointerIdRef = useRef(null);
  const onPointerDown = useCallback(
    (e) => {
      if (e.pointerType === 'mouse' && e.buttons !== 1) return;
      pointerIdRef.current = e.pointerId;
      startGesture(e.clientX, e.clientY);
    },
    [startGesture],
  );
  const onPointerMove = useCallback(
    (e) => {
      if (pointerIdRef.current !== e.pointerId) return;
      moveGesture(e.clientX, e.clientY);
    },
    [moveGesture],
  );
  const onPointerUp = useCallback(
    (e) => {
      if (pointerIdRef.current !== e.pointerId) return;
      endGesture();
      pointerIdRef.current = null;
    },
    [endGesture],
  );

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'Tab') {
        const buttons = Array.from(
          dialogRef.current?.querySelectorAll('button:not(:disabled)') ?? [],
        );
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (!dialogRef.current?.contains(document.activeElement)) {
          e.preventDefault();
          first?.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, goPrev, goNext]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    const opener = document.activeElement;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prev;
      opener?.focus();
    };
  }, []);

  useEffect(() => {
    const thumbnail = activeThumbnailRef.current;
    if (!thumbnail) return;

    const strip = thumbnail.parentElement;
    const start = thumbnail.offsetLeft - 4;
    const end = thumbnail.offsetLeft + thumbnail.offsetWidth + 4;
    if (start < strip.scrollLeft) {
      strip.scrollLeft = start;
    } else if (end > strip.scrollLeft + strip.clientWidth) {
      strip.scrollLeft = end - strip.clientWidth;
    }
  }, [index]);

  // Warm the same responsive sources used when these photos are selected.
  useEffect(() => {
    const neighbors = [images[index - 1], images[index + 1]].filter(Boolean);
    neighbors.forEach((photo) => {
      const preload = new Image();
      preload.fetchPriority = 'low';
      preload.sizes = fullImageSizes;
      preload.srcset = photo.srcSet;
      preload.src = photo.src;
    });
  }, [index, images]);

  if (!images.length) return null;

  return (
    <CarouselOverlay
      ref={dialogRef}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Winner photos carousel"
    >
      <CarouselContent onClick={(e) => e.stopPropagation()}>
        <div className="carousel-toolbar">
          <CarouselYear aria-live="polite">{current.year}</CarouselYear>
          <div className="carousel-actions">
            <CarouselNavButton
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              disabled={index === 0}
            >
              Prev
            </CarouselNavButton>
            <CarouselNavButton
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              disabled={index === images.length - 1}
            >
              Next
            </CarouselNavButton>
            <CarouselCloseButton
              type="button"
              onClick={onClose}
              ref={closeButtonRef}
              aria-label="Close carousel"
            >
              Close
            </CarouselCloseButton>
          </div>
        </div>
        <CarouselImageWrap
          className="carousel-image-stage"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        >
          <CarouselPhoto key={current.year} photo={current} />
        </CarouselImageWrap>
        <div className="carousel-thumbnails" role="group" aria-label="Winner photo thumbnails">
          {images.map((img, i) => (
            <button
              type="button"
              key={img.year}
              className="carousel-thumbnail"
              ref={i === index ? activeThumbnailRef : undefined}
              onClick={() => setIndex(i)}
              aria-label={`Jump to ${img.year}`}
              aria-pressed={i === index}
            >
              <img src={img.preview} alt="" loading="lazy" decoding="async" />
              <span aria-hidden="true">{img.year}</span>
            </button>
          ))}
        </div>
      </CarouselContent>
    </CarouselOverlay>
  );
}

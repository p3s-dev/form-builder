import { useState, useCallback, useRef, useEffect } from 'react';

interface ResizableSplitProps {
  left: React.ReactNode;
  right: React.ReactNode;
  initialSplit?: number;
  minLeft?: number;
  minRight?: number;
}

export function ResizableSplit({
  left,
  right,
  initialSplit = 50,
  minLeft = 25,
  minRight = 25,
}: ResizableSplitProps) {
  const [split, setSplit] = useState(initialSplit);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback(() => {
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percent = (x / rect.width) * 100;
      const clamped = Math.max(minLeft, Math.min(100 - minRight, percent));
      setSplit(clamped);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, minLeft, minRight]);

  useEffect(() => {
    if (!isDragging) return;

    const handleTouchMove = (e: TouchEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.touches[0].clientX - rect.left;
      const percent = (x / rect.width) * 100;
      const clamped = Math.max(minLeft, Math.min(100 - minRight, percent));
      setSplit(clamped);
    };

    const handleTouchEnd = () => {
      setIsDragging(false);
    };

    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, minLeft, minRight]);

  return (
    <div
      ref={containerRef}
      className={`resizable-split ${isDragging ? 'is-dragging' : ''}`}
      style={{ '--split': `${split}%` } as React.CSSProperties}
    >
      <div className="resizable-left">{left}</div>
      <div
        className="resizable-divider"
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
        role="separator"
        aria-label="Resize panels"
      >
        <div className="resizable-handle" />
      </div>
      <div className="resizable-right">{right}</div>
    </div>
  );
}

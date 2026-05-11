'use client';

import { useState, useCallback, useRef } from 'react';

interface UseDragDropOptions {
  onDrop: (url: string) => void;
  acceptedTypes?: string[];
}

/**
 * Drag & drop URL handler for the downloader card.
 * Extracts URLs from text/plain and text/uri-list data transfers.
 */
export function useDragDrop({ onDrop }: UseDragDropOptions) {
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter = useRef(0);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current++;
    if (dragCounter.current === 1) setIsDragging(true);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setIsDragging(false);

    const text =
      e.dataTransfer.getData('text/plain') ||
      e.dataTransfer.getData('text/uri-list') ||
      e.dataTransfer.getData('URL');

    if (text?.startsWith('http')) {
      onDrop(text.trim());
    }
  }, [onDrop]);

  return {
    isDragging,
    dragProps: {
      onDragEnter: handleDragEnter,
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
    },
  };
}

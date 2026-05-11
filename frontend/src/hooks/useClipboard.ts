'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import toast from 'react-hot-toast';

interface UseClipboardOptions {
  onDetect?: (url: string) => void;
  enabled?: boolean;
}

/**
 * Auto-detects video URLs in clipboard when page regains focus.
 * Fires onDetect callback if a new valid URL is found.
 */
export function useClipboardDetect({ onDetect, enabled = true }: UseClipboardOptions = {}) {
  const lastClipboard = useRef('');

  const checkClipboard = useCallback(async () => {
    if (!enabled) return;
    try {
      const text = await navigator.clipboard.readText();
      if (
        text &&
        text !== lastClipboard.current &&
        text.startsWith('http') &&
        text.length < 2048
      ) {
        lastClipboard.current = text;
        onDetect?.(text);
      }
    } catch {
      // Clipboard permission denied — silently ignore
    }
  }, [enabled, onDetect]);

  useEffect(() => {
    const handleFocus = () => checkClipboard();
    const handleVisibility = () => {
      if (!document.hidden) checkClipboard();
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [checkClipboard]);
}

/**
 * Simple clipboard copy utility with toast notification.
 */
export function useClipboardCopy() {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async (text: string, message = 'Copied to clipboard!') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(message);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  }, []);

  return { copy, copied };
}

'use client';

import { useEffect, useRef, useCallback } from 'react';

interface SSEMessage {
  status: string;
  progress?: number;
  downloadUrl?: string;
  error?: string;
}

interface UseSSEOptions {
  jobId: string | null;
  onMessage: (data: SSEMessage) => void;
  onError?: (err: Event) => void;
  enabled?: boolean;
}

/**
 * Server-Sent Events hook for real-time download progress.
 * Automatically connects and disconnects based on jobId and enabled state.
 */
export function useSSE({ jobId, onMessage, onError, enabled = true }: UseSSEOptions) {
  const esRef = useRef<EventSource | null>(null);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const connect = useCallback(() => {
    if (!jobId || !enabled || typeof window === 'undefined') return;

    // Close existing connection
    esRef.current?.close();

    const url = `${process.env.NEXT_PUBLIC_API_URL || '/api/v1'}/status/${jobId}/sse`;
    const es = new EventSource(url);
    esRef.current = es;

    es.onmessage = (event) => {
      try {
        const data: SSEMessage = JSON.parse(event.data);
        onMessageRef.current(data);

        // Auto-close when terminal state reached
        if (data.status === 'completed' || data.status === 'failed') {
          es.close();
          esRef.current = null;
        }
      } catch {
        console.error('[SSE] Parse error:', event.data);
      }
    };

    es.onerror = (err) => {
      onError?.(err);
      es.close();
      esRef.current = null;
    };
  }, [jobId, enabled, onError]);

  useEffect(() => {
    connect();
    return () => {
      esRef.current?.close();
      esRef.current = null;
    };
  }, [connect]);

  const disconnect = useCallback(() => {
    esRef.current?.close();
    esRef.current = null;
  }, []);

  return { disconnect };
}

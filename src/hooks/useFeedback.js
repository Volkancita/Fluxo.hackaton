import { useState, useRef, useCallback, useEffect } from 'react';

export function useFeedback(duration = 3500) {
  const [feedback, setFeedback] = useState('');
  const timerRef = useRef(null);

  const showFeedback = useCallback(
    (msg) => {
      setFeedback(msg);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setFeedback(''), duration);
    },
    [duration]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return [feedback, showFeedback];
}
import { useState, useEffect, useCallback } from 'react';
import { fetchVegasEvents } from '../utils/api';

export function useEvents({ q = '', genre_id = null, page = 1 } = {}) {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchVegasEvents({ q, genre_id, page, page_size: 24 });
      setEvents(result.events);
      setTotal(result.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [q, genre_id, page]);

  useEffect(() => {
    load();
  }, [load]);

  return { events, total, loading, error, refetch: load };
}

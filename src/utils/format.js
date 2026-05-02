export function formatDate(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/Los_Angeles',
  });
}

export function formatTime(isoString, timeConfirmed = true) {
  if (!isoString || !timeConfirmed) return 'TBA';
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'America/Los_Angeles',
  });
}

export function formatPrice(minPrice) {
  if (!minPrice) return 'See tickets';
  return `From ${minPrice.display}`;
}

export function getStatusBadge(status) {
  const map = {
    Normal: null,
    Postponed: { label: 'Postponed', color: '#f59e0b' },
    Cancelled: { label: 'Cancelled', color: '#ef4444' },
    Rescheduled: { label: 'Rescheduled', color: '#f59e0b' },
  };
  return map[status] || null;
}

export function genreIcon(genre) {
  const icons = {
    Concerts: '🎵',
    Sports: '🏆',
    Theater: '🎭',
    Comedy: '😂',
    'Arts & Theater': '🎭',
  };
  return icons[genre] || '🎟️';
}

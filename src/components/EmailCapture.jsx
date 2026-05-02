import { useState } from 'react';

export default function EmailCapture({ searchTerm = '' }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');
    setErrorMsg('');

    try {
      const resp = await fetch('/.netlify/functions/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          search_term: searchTerm,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setStatus('error');
        setErrorMsg(data.error || 'Something went wrong. Try again.');
        return;
      }

      setStatus('success');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setErrorMsg('Network error. Try again.');
    }
  };

  if (status === 'success') {
    return (
      <div className="email-capture-success">
        <p className="email-capture-success-icon">✓</p>
        <p className="email-capture-success-text">
          You're on the list. We'll email you the moment matching tickets drop.
        </p>
      </div>
    );
  }

  return (
    <form className="email-capture" onSubmit={handleSubmit}>
      <p className="email-capture-headline">
        {searchTerm
          ? `Get notified when "${searchTerm}" tickets drop`
          : `Get notified when new Vegas events drop`}
      </p>
      <p className="email-capture-sub">
        Real-time alerts. No spam. Unsubscribe anytime.
      </p>
      <div className="email-capture-row">
        <input
          type="email"
          required
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'loading'}
          className="email-capture-input"
          aria-label="Email address for ticket alerts"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="email-capture-btn"
        >
          {status === 'loading' ? 'Saving...' : 'Notify Me'}
        </button>
      </div>
      {status === 'error' && (
        <p className="email-capture-error">{errorMsg}</p>
      )}
    </form>
  );
}

import React, { useState, useEffect } from 'react';
import { 
  Link2, Calendar, Eye, Copy, Check, ExternalLink, 
  RefreshCw, ChevronRight, BarChart3, Clock
} from 'lucide-react';

const API_BASE = 'http://localhost:8080';

function App() {
  const [originalUrl, setOriginalUrl] = useState('');
  const [ttlDays, setTtlDays] = useState('0'); // '0' means never expire
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null); // Tracks copy status for list
  const [copiedResult, setCopiedResult] = useState(false); // Tracks copy status for main result
  const [urls, setUrls] = useState([]);
  const [toast, setToast] = useState(null);

  // Fetch recent URLs
  const fetchUrls = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/urls`);
      if (res.ok) {
        const data = await res.json();
        // Sort newest first
        data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setUrls(data);
      }
    } catch (e) {
      console.error("Error fetching URLs", e);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  // Show Toast
  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3000);
  };

  // Shorten URL
  const handleShorten = async (e) => {
    e.preventDefault();
    if (!originalUrl.trim()) return;

    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalUrl: originalUrl.trim(),
          ttlDays: ttlDays === '0' ? null : parseInt(ttlDays)
        })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
        setOriginalUrl('');
        showToast('success', 'URL shortened successfully!');
        fetchUrls();
      } else {
        showToast('error', 'Failed to shorten URL.');
      }
    } catch (err) {
      showToast('error', 'Server offline. Run the backend.');
    } finally {
      setLoading(false);
    }
  };

  // Copy URL helpers
  const handleCopy = (code, isResult = false) => {
    const fullUrl = `${API_BASE}/${code}`;
    navigator.clipboard.writeText(fullUrl);

    if (isResult) {
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 2000);
    } else {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    }
    showToast('success', 'Link copied to clipboard!');
  };

  // Format date-time
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    }) + ' ' + date.toLocaleTimeString(undefined, { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <Link2 size={28} />
          <span>SnapLink</span>
        </div>
        <span className="badge">Base62 Engine v1.0</span>
      </header>

      {/* Main card */}
      <main className="main-card glass-card">
        <h1>Shorten Your Long Links</h1>
        <p>Paste your long URL below, choose an optional expiration time, and get a clean, exactly 6-character short code.</p>

        <form className="shortener-form" onSubmit={handleShorten}>
          <div className="input-row">
            <div className="url-input-container">
              <Link2 size={20} />
              <input 
                type="text" 
                className="url-input"
                placeholder="Paste your long URL here (e.g. https://www.google.com/search?q=springboot)"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <button type="submit" className="btn-shorten" disabled={loading}>
              {loading ? 'Processing...' : 'Shorten'}
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="options-row">
            <div className="option-group">
              <Clock size={16} style={{ color: 'var(--accent-blue)' }} />
              <span className="option-label">Link Expiry</span>
              <select 
                className="option-select"
                value={ttlDays}
                onChange={(e) => setTtlDays(e.target.value)}
                disabled={loading}
              >
                <option value="0">Never Expire</option>
                <option value="1">1 Day</option>
                <option value="7">7 Days</option>
                <option value="30">30 Days</option>
              </select>
            </div>
          </div>
        </form>

        {/* Shorten Result Display */}
        {result && (
          <div className="result-box">
            <div className="result-content">
              <div className="result-label">Shortened URL (Click to visit)</div>
              <a 
                href={`${API_BASE}/${result.shortCode}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="short-url-link"
              >
                {`${API_BASE}/${result.shortCode}`}
              </a>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>📅 Created: {formatDate(result.createdAt)}</span>
                {result.expiresAt && <span>⏳ Expires: {formatDate(result.expiresAt)}</span>}
              </div>
            </div>
            <div className="result-actions">
              <button 
                className={`btn-icon ${copiedResult ? 'copied' : ''}`}
                onClick={() => handleCopy(result.shortCode, true)}
                title="Copy Link"
              >
                {copiedResult ? <Check size={18} /> : <Copy size={18} />}
              </button>
              <a 
                href={`${API_BASE}/${result.shortCode}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn-icon"
                title="Open Link"
              >
                <ExternalLink size={18} />
              </a>
            </div>
          </div>
        )}
      </main>

      {/* History section */}
      <section className="history-section">
        <div className="history-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart3 size={20} style={{ color: 'var(--accent-pink)' }} />
            <h2>Redirection & Analytics Console</h2>
          </div>
          <button 
            className="btn-icon" 
            onClick={fetchUrls} 
            title="Refresh List"
            style={{ width: '36px', height: '36px' }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <div className="table-wrapper glass-card">
          {urls.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
              No links shortened yet. Paste a link above to get started!
            </div>
          ) : (
            <table className="url-table">
              <thead>
                <tr>
                  <th>Original Destination</th>
                  <th>Short Code</th>
                  <th>Clicks</th>
                  <th>Expires</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {urls.map(url => (
                  <tr key={url.id}>
                    <td className="orig-url-cell" title={url.originalUrl}>
                      {url.originalUrl}
                    </td>
                    <td className="short-url-cell">
                      <a 
                        href={`${API_BASE}/${url.shortCode}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                      >
                        /{url.shortCode}
                      </a>
                    </td>
                    <td>
                      <span className="clicks-badge">
                        <Eye size={12} />
                        {url.clickCount} clicks
                      </span>
                    </td>
                    <td style={{ color: url.expiresAt ? 'var(--text-muted)' : 'var(--text-link)' }}>
                      {url.expiresAt ? formatDate(url.expiresAt) : 'Never'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <button 
                          className={`btn-icon ${copiedCode === url.shortCode ? 'copied' : ''}`}
                          onClick={() => handleCopy(url.shortCode)}
                          style={{ width: '32px', height: '32px' }}
                          title="Copy Link"
                        >
                          {copiedCode === url.shortCode ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                        <a 
                          href={`${API_BASE}/${url.shortCode}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn-icon"
                          style={{ width: '32px', height: '32px' }}
                          title="Open Link"
                        >
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Floating toast notification */}
      {toast && (
        <div className="toast glass-card" style={{ 
          borderLeft: toast.type === 'success' ? '4px solid #10b981' : '4px solid #ef4444',
          background: 'rgba(10, 11, 24, 0.95)',
          bottom: '30px',
          right: '30px',
          color: '#fff'
        }}>
          <span>
            {toast.type === 'success' ? '✅' : '❌'} {toast.text}
          </span>
        </div>
      )}
    </div>
  );
}

export default App;

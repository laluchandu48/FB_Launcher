import React, { useState } from 'react';
import axios from 'axios';
import { Search, Download, Copy, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import './AdLibrary.css';

const AdLibrary = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [country, setCountry] = useState('US');
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(false);

  const countries = [
    { code: 'US', name: 'United States' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'CA', name: 'Canada' },
    { code: 'AU', name: 'Australia' },
    { code: 'IN', name: 'India' },
    { code: 'DE', name: 'Germany' },
    { code: 'FR', name: 'France' },
    { code: 'ES', name: 'Spain' }
  ];

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      toast.error('Please enter a search query');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get('/api/ad-library/search', {
        params: { query: searchQuery, country }
      });
      setAds(response.data);
      if (response.data.length === 0) {
        toast.info('No ads found');
      }
    } catch (error) {
      toast.error('Failed to search ads');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadImage = async (imageUrl, adId) => {
    try {
      const response = await axios.get('/api/ad-library/download-image', {
        params: { url: imageUrl },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ad-${adId}-image.jpg`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Image downloaded');
    } catch (error) {
      toast.error('Failed to download image');
    }
  };

  const handleCopyText = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Text copied to clipboard');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ad Library</h1>
          <p className="page-subtitle">Research competitor ads and creatives</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSearch} className="ad-library-search">
          <div className="search-inputs">
            <div className="form-group" style={{ flex: 2 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search by keyword, page name, or brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ flex: 1 }}>
              <select
                className="form-select"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                {countries.map(c => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Search size={16} />
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
      </div>

      {ads.length > 0 && (
        <div className="ad-library-results">
          {ads.map((ad) => (
            <div key={ad.id} className="ad-card">
              <div className="ad-card-header">
                <div className="ad-page-info">
                  <div className="ad-page-avatar">
                    {ad.pageName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="ad-page-name">{ad.pageName}</div>
                    <div className="ad-meta">
                      Started: {new Date(ad.startDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <span className={`status-badge status-${ad.status.toLowerCase()}`}>
                  {ad.status}
                </span>
              </div>

              {ad.imageUrl && (
                <div className="ad-creative">
                  <img src={ad.imageUrl} alt={ad.headline} />
                </div>
              )}

              <div className="ad-content">
                {ad.headline && (
                  <h3 className="ad-headline">{ad.headline}</h3>
                )}
                {ad.description && (
                  <p className="ad-description">{ad.description}</p>
                )}
                {ad.callToAction && (
                  <div className="ad-cta">
                    <button className="btn btn-secondary btn-sm">
                      {ad.callToAction}
                    </button>
                  </div>
                )}
              </div>

              <div className="ad-actions">
                {ad.imageUrl && (
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleDownloadImage(ad.imageUrl, ad.id)}
                  >
                    <Download size={14} />
                    Download Image
                  </button>
                )}
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleCopyText(`${ad.headline}\n\n${ad.description}`)}
                >
                  <Copy size={14} />
                  Copy Text
                </button>
                {ad.adUrl && (
                  <a
                    href={ad.adUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <ExternalLink size={14} />
                    View Original
                  </a>
                )}
              </div>

              <div className="ad-footer">
                <span className="ad-platform">
                  Platforms: {ad.platforms?.join(', ') || 'Facebook'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && ads.length === 0 && searchQuery && (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Search size={48} color="var(--gray-300)" style={{ marginBottom: '16px' }} />
          <h3 style={{ color: 'var(--gray-500)', marginBottom: '8px' }}>No ads found</h3>
          <p style={{ color: 'var(--gray-400)' }}>Try a different search term or country</p>
        </div>
      )}
    </div>
  );
};

export default AdLibrary;

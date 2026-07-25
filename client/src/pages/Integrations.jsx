import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Facebook, Shield, RefreshCw, LogOut, CheckCircle2,
  Briefcase, Globe, ExternalLink, AlertCircle, Monitor, Key, ChevronDown, ChevronUp
} from 'lucide-react';
import toast from 'react-hot-toast';
import './Integrations.css';

const SCOPES = 'ads_read,ads_management,business_management,pages_read_engagement,public_profile';

const Integrations = () => {
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [activeTab, setActiveTab] = useState('adaccounts');
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [appId, setAppId] = useState('');
  const [showAppIdHint, setShowAppIdHint] = useState(false);
  const popupRef = useRef(null);
  const pollRef = useRef(null);

  const [integration, setIntegration] = useState({
    isConnected: false, connectedAccountName: '', connectedAccountEmail: '',
    connectedAccountId: '', selectedAdAccounts: [], businesses: [], pages: []
  });

  useEffect(() => {
    fetchIntegration();
    return () => { clearInterval(pollRef.current); };
  }, []);

  const fetchIntegration = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/facebook-integration');
      setIntegration(res.data);
    } catch {
      toast.error('Failed to load integration');
    } finally {
      setLoading(false);
    }
  };

  // ── OAuth popup flow ───────────────────────────────────────────────────────
  const handleOAuthConnect = () => {
    const id = appId.trim();
    if (!id) {
      toast.error('Please enter your Facebook App ID first.');
      setShowAppIdHint(true);
      return;
    }

    const redirectUri = encodeURIComponent(`${window.location.origin}/oauth-callback.html`);
    const scope = encodeURIComponent(SCOPES);
    const url = `https://www.facebook.com/dialog/oauth?client_id=${id}&redirect_uri=${redirectUri}&scope=${scope}&response_type=token`;

    const w = 600, h = 650;
    const left = window.screenX + (window.outerWidth - w) / 2;
    const top = window.screenY + (window.outerHeight - h) / 2;
    popupRef.current = window.open(url, 'fb_oauth', `width=${w},height=${h},left=${left},top=${top}`);

    if (!popupRef.current) {
      toast.error('Popup was blocked. Please allow popups for this site.');
      return;
    }

    setConnecting(true);

    // Listen for postMessage from callback page
    const onMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'FB_TOKEN') {
        window.removeEventListener('message', onMessage);
        clearInterval(pollRef.current);
        popupRef.current?.close();
        connectWithToken(event.data.token);
      }
    };
    window.addEventListener('message', onMessage);

    // Also poll in case popup closes without sending message (user cancelled)
    pollRef.current = setInterval(() => {
      if (popupRef.current?.closed) {
        clearInterval(pollRef.current);
        window.removeEventListener('message', onMessage);
        setConnecting(false);
      }
    }, 500);
  };

  const connectWithToken = async (token) => {
    try {
      setConnecting(true);
      const res = await axios.post('/api/facebook-integration/connect', { accessToken: token });
      setIntegration(res.data.integration);
      toast.success(`Connected as ${res.data.integration.connectedAccountName}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Connection failed');
    } finally {
      setConnecting(false);
    }
  };

  const handleManualConnect = async (e) => {
    e.preventDefault();
    if (!tokenInput.trim()) { toast.error('Enter a token'); return; }
    setShowTokenModal(false);
    await connectWithToken(tokenInput.trim());
    setTokenInput('');
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Disconnect your Facebook account?')) return;
    try {
      const res = await axios.post('/api/facebook-integration/disconnect');
      setIntegration(res.data.integration);
      toast.success('Disconnected');
    } catch { toast.error('Failed to disconnect'); }
  };

  const handleSync = async () => {
    try {
      setSyncing(true);
      const res = await axios.post('/api/facebook-integration/sync');
      setIntegration(res.data.integration);
      toast.success('Synced!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sync failed');
    } finally { setSyncing(false); }
  };

  const handleToggleAdAccount = async (index) => {
    const updated = [...integration.selectedAdAccounts];
    updated[index].status = updated[index].status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      const res = await axios.post('/api/facebook-integration/ad-accounts', { selectedAdAccounts: updated });
      setIntegration(prev => ({ ...prev, selectedAdAccounts: res.data.integration.selectedAdAccounts }));
    } catch { toast.error('Failed to update'); }
  };

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div className="integrations-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Integrations</h1>
          <p className="page-subtitle">Connect your Facebook account to sync Ad Accounts, Business Managers and Pages</p>
        </div>
        {integration.isConnected && (
          <button className="btn btn-secondary" onClick={handleSync} disabled={syncing}>
            <RefreshCw size={15} className={syncing ? 'spin' : ''} />
            {syncing ? 'Syncing...' : 'Sync Now'}
          </button>
        )}
      </div>

      {/* ── Connection Card ── */}
      <div className="fb-connection-card">
        <div className="fb-card-left">
          <div className="fb-icon-wrap"><Facebook size={28} color="#fff" fill="#fff" /></div>
          <div>
            <div className="fb-card-title">Facebook Marketing API</div>
            <div className="fb-card-sub">
              {integration.isConnected
                ? `Connected as ${integration.connectedAccountName}`
                : 'Connect via OAuth or paste an access token'}
            </div>
          </div>
        </div>

        <div className="fb-card-right">
          {integration.isConnected ? (
            <>
              <span className="status-badge status-active">
                <CheckCircle2 size={13} style={{ marginRight: 4 }} /> Connected
              </span>
              <button className="btn-disconnect" onClick={handleDisconnect}>
                <LogOut size={14} /> Disconnect
              </button>
            </>
          ) : connecting ? (
            <button className="btn-fb-connect" disabled>
              <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></div>
              Connecting...
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-fb-connect" onClick={handleOAuthConnect}>
                <Facebook size={16} fill="#fff" /> Connect with Facebook
              </button>
              <button className="btn-token-manual" onClick={() => setShowTokenModal(true)} title="Paste access token manually">
                <Key size={15} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── App ID input (shown when not connected) ── */}
      {!integration.isConnected && (
        <div className="appid-section">
          <div className="appid-row">
            <label className="appid-label">Facebook App ID</label>
            <input
              className="appid-input"
              type="text"
              placeholder="e.g. 1234567890123456"
              value={appId}
              onChange={e => { setAppId(e.target.value); setShowAppIdHint(false); }}
            />
            <button className="appid-hint-btn" onClick={() => setShowAppIdHint(v => !v)}>
              How to get it {showAppIdHint ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
          {showAppIdHint && (
            <div className="appid-hint">
              <ol>
                <li>Go to <a href="https://developers.facebook.com/apps/" target="_blank" rel="noreferrer">developers.facebook.com/apps <ExternalLink size={11} /></a></li>
                <li>Create an app → choose <strong>Consumer</strong> type → add <strong>Facebook Login</strong> product</li>
                <li>Under Facebook Login → Settings, add <code>http://localhost:3000/oauth-callback.html</code> as a Valid OAuth Redirect URI</li>
                <li>Copy your <strong>App ID</strong> from the top of the App Dashboard and paste it above</li>
              </ol>
              <div className="help-tip" style={{ marginTop: 10 }}>
                <AlertCircle size={13} />
                <span>No App ID? Use the <button className="link-btn" onClick={() => setShowTokenModal(true)}>manual token option</button> or type <code>sandbox</code> there for demo data.</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Profile Banner ── */}
      {integration.isConnected && (
        <div className="profile-banner">
          <div className="profile-avatar-lg">
            {integration.connectedAccountName?.charAt(0).toUpperCase()}
          </div>
          <div className="profile-banner-info">
            <div className="profile-banner-name">{integration.connectedAccountName}</div>
            <div className="profile-banner-email">{integration.connectedAccountEmail}</div>
            <div className="profile-banner-id">Facebook ID: {integration.connectedAccountId}</div>
          </div>
          <div className="profile-banner-stats">
            <div className="pbs-item">
              <div className="pbs-num">{integration.selectedAdAccounts?.length || 0}</div>
              <div className="pbs-label">Ad Accounts</div>
            </div>
            <div className="pbs-item">
              <div className="pbs-num">{integration.businesses?.length || 0}</div>
              <div className="pbs-label">Business Mgrs</div>
            </div>
            <div className="pbs-item">
              <div className="pbs-num">{integration.pages?.length || 0}</div>
              <div className="pbs-label">Pages</div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tabs ── */}
      {integration.isConnected && (
        <div className="fb-tabs-section">
          <div className="fb-tabs">
            <button className={`fb-tab ${activeTab === 'adaccounts' ? 'active' : ''}`} onClick={() => setActiveTab('adaccounts')}>
              <Monitor size={15} /> Ad Accounts ({integration.selectedAdAccounts?.length || 0})
            </button>
            <button className={`fb-tab ${activeTab === 'bm' ? 'active' : ''}`} onClick={() => setActiveTab('bm')}>
              <Briefcase size={15} /> Business Managers ({integration.businesses?.length || 0})
            </button>
            <button className={`fb-tab ${activeTab === 'pages' ? 'active' : ''}`} onClick={() => setActiveTab('pages')}>
              <Globe size={15} /> Pages ({integration.pages?.length || 0})
            </button>
          </div>

          {activeTab === 'adaccounts' && (
            <div className="tab-content">
              <p className="tab-desc">Toggle which ad accounts to sync spend and campaign data from.</p>
              {!integration.selectedAdAccounts?.length && <div className="no-data-box">No ad accounts found. Click Sync Now to refresh.</div>}
              <div className="items-grid">
                {integration.selectedAdAccounts?.map((acc, idx) => (
                  <div key={acc.accountId} className="fb-item-card">
                    <div className="fb-item-icon" style={{ background: '#e7f3ff', color: '#1877f2' }}><Monitor size={18} /></div>
                    <div className="fb-item-info">
                      <div className="fb-item-name">{acc.name}</div>
                      <div className="fb-item-id">{acc.accountId}</div>
                      {acc.currency && <div className="fb-item-meta">Currency: {acc.currency}</div>}
                    </div>
                    <div className="fb-item-toggle">
                      <label className="switch">
                        <input type="checkbox" checked={acc.status === 'ACTIVE'} onChange={() => handleToggleAdAccount(idx)} />
                        <span className="slider round"></span>
                      </label>
                      <span className={`sync-label ${acc.status === 'ACTIVE' ? 'active' : ''}`}>
                        {acc.status === 'ACTIVE' ? 'Synced' : 'Off'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'bm' && (
            <div className="tab-content">
              <p className="tab-desc">Business Managers linked to your connected Facebook profile.</p>
              {!integration.businesses?.length && <div className="no-data-box">No Business Managers found on this profile.</div>}
              <div className="items-grid">
                {integration.businesses?.map((biz) => (
                  <div key={biz.businessId} className="fb-item-card">
                    <div className="fb-item-icon" style={{ background: '#fff3e0', color: '#e65100' }}><Briefcase size={18} /></div>
                    <div className="fb-item-info">
                      <div className="fb-item-name">{biz.name}</div>
                      <div className="fb-item-id">ID: {biz.businessId}</div>
                    </div>
                    <span className="status-badge status-active">Active</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'pages' && (
            <div className="tab-content">
              <p className="tab-desc">Facebook Pages you manage under this account.</p>
              {!integration.pages?.length && <div className="no-data-box">No Pages found. Make sure your token has <code>pages_read_engagement</code> permission.</div>}
              <div className="items-grid">
                {integration.pages?.map((page) => (
                  <div key={page.pageId} className="fb-item-card">
                    <div className="fb-item-icon" style={{ background: '#e8f5e9', color: '#2e7d32' }}><Globe size={18} /></div>
                    <div className="fb-item-info">
                      <div className="fb-item-name">{page.name}</div>
                      <div className="fb-item-id">ID: {page.pageId}</div>
                      {page.category && <div className="fb-item-meta">{page.category}</div>}
                    </div>
                    <span className="status-badge status-active">Connected</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Manual Token Modal ── */}
      {showTokenModal && (
        <div className="modal-overlay fb-modal-overlay" onClick={() => setShowTokenModal(false)}>
          <div className="fb-login-modal" onClick={e => e.stopPropagation()}>
            <div className="fb-modal-header">
              <div className="fb-modal-logo">f</div>
              <div>
                <div className="fb-modal-title">Paste Access Token</div>
                <div className="fb-modal-sub">From Graph API Explorer or your app</div>
              </div>
            </div>
            <form onSubmit={handleManualConnect} className="fb-modal-body">
              <div className="form-group">
                <label className="form-label">Facebook User Access Token</label>
                <textarea
                  className="form-input"
                  style={{ height: 90, resize: 'none', fontFamily: 'monospace', fontSize: 12 }}
                  value={tokenInput}
                  onChange={e => setTokenInput(e.target.value)}
                  placeholder={"Paste your EAABw... token here\n(or type 'sandbox' for demo data)"}
                  autoFocus
                  required
                />
                <div style={{ fontSize: 11, color: 'var(--gray-400)', marginTop: 4 }}>
                  Get a token from{' '}
                  <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noreferrer" style={{ color: '#1877f2' }}>
                    Graph API Explorer <ExternalLink size={10} />
                  </a>
                </div>
              </div>
              <button type="submit" className="btn-fb-blue-full">
                <Facebook size={16} fill="#fff" /> Connect
              </button>
              <button type="button" className="btn-fb-gray-full" onClick={() => setShowTokenModal(false)}>Cancel</button>
            </form>
            <div className="fb-modal-footer">Arbitrage Pro · Privacy Policy · Terms of Service</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Integrations;

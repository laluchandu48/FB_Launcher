import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RefreshCw, TrendingUp, TrendingDown, Monitor, Briefcase, Globe, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [topCampaigns, setTopCampaigns] = useState([]);
  const [stats, setStats] = useState({ totalSpend: 0, totalRevenue: 0, totalProfit: 0, avgROI: 0 });
  const [fbIntegration, setFbIntegration] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [campaignsRes, statsRes, fbRes] = await Promise.all([
        axios.get('/api/campaigns/top-spending'),
        axios.get('/api/analytics/stats'),
        axios.get('/api/facebook-integration')
      ]);
      setTopCampaigns(campaignsRes.data);
      setStats(statsRes.data);
      setFbIntegration(fbRes.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fmt = (v) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v || 0);
  const fmtROI = (v) => `${(v || 0) > 0 ? '+' : ''}${(v || 0).toFixed(2)}%`;

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  const isConnected = fbIntegration?.isConnected;
  const adAccounts = fbIntegration?.selectedAdAccounts || [];
  const businesses = fbIntegration?.businesses || [];
  const pages = fbIntegration?.pages || [];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your campaign performance</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchAll}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* ── Facebook Connection Status Banner ── */}
      {!isConnected && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: '#fff8e1', border: '1px solid #ffe082',
          borderRadius: 8, padding: '12px 18px', marginBottom: 20
        }}>
          <AlertCircle size={18} color="#f59e0b" />
          <span style={{ fontSize: 14, color: '#92400e' }}>
            Facebook account not connected. Connect in{' '}
            <span
              style={{ color: '#1877f2', fontWeight: 600, cursor: 'pointer' }}
              onClick={() => navigate('/integrations')}
            >
              Integrations
            </span>{' '}
            to see live Ad Accounts, Business Managers and Pages.
          </span>
        </div>
      )}

      {isConnected && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: '#f0fff4', border: '1px solid #86efac',
          borderRadius: 8, padding: '12px 18px', marginBottom: 20
        }}>
          <CheckCircle2 size={18} color="#16a34a" />
          <span style={{ fontSize: 14, color: '#14532d' }}>
            Connected as <strong>{fbIntegration.connectedAccountName}</strong> — {adAccounts.length} Ad Accounts · {businesses.length} Business Managers · {pages.length} Pages
          </span>
        </div>
      )}

      {/* ── Metric Cards ── */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="metric-card">
          <div className="metric-label">Total Spend</div>
          <div className="metric-value">{fmt(stats.totalSpend)}</div>
          <div className="metric-change positive"><TrendingUp size={13} /> 12.5% vs last week</div>
        </div>
        <div className="metric-card" style={{ borderLeftColor: 'var(--success)' }}>
          <div className="metric-label">Total Revenue</div>
          <div className="metric-value">{fmt(stats.totalRevenue)}</div>
          <div className="metric-change positive"><TrendingUp size={13} /> 18.2% vs last week</div>
        </div>
        <div className="metric-card" style={{ borderLeftColor: stats.totalProfit >= 0 ? 'var(--success)' : 'var(--danger)' }}>
          <div className="metric-label">Total Profit</div>
          <div className="metric-value">{fmt(stats.totalProfit)}</div>
          <div className={`metric-change ${stats.totalProfit >= 0 ? 'positive' : 'negative'}`}>
            {stats.totalProfit >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {fmtROI(stats.totalSpend > 0 ? stats.totalProfit / stats.totalSpend * 100 : 0)}
          </div>
        </div>
        <div className="metric-card" style={{ borderLeftColor: 'var(--warning)' }}>
          <div className="metric-label">Average ROI</div>
          <div className="metric-value">{fmtROI(stats.avgROI)}</div>
          <div className={`metric-change ${stats.avgROI >= 0 ? 'positive' : 'negative'}`}>
            {stats.avgROI >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            Target: 150%
          </div>
        </div>
      </div>

      {/* ── Top Campaigns + Facebook Data ── */}
      <div className="grid grid-2">
        {/* Top Campaigns */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Top 7 Spending Campaigns</h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Status</th>
                  <th>Spend</th>
                  <th>Revenue</th>
                  <th>Profit</th>
                  <th>ROI</th>
                </tr>
              </thead>
              <tbody>
                {topCampaigns.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                    <td><span className={`status-badge status-${c.status.toLowerCase()}`}>{c.status}</span></td>
                    <td>{fmt(c.spend)}</td>
                    <td>{fmt(c.revenue)}</td>
                    <td style={{ color: c.profit >= 0 ? 'var(--success)' : 'var(--danger)' }}>{fmt(c.profit)}</td>
                    <td style={{ color: c.roi >= 0 ? 'var(--success)' : 'var(--danger)' }}>{fmtROI(c.roi)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Facebook Connected Data */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Ad Accounts */}
          <div className="card" style={{ marginBottom: 0 }}>
            <div className="card-header">
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Monitor size={16} color="#1877f2" /> Ad Accounts
                {isConnected && <span style={{ fontSize: 12, background: '#e7f3ff', color: '#1877f2', padding: '2px 8px', borderRadius: 10, fontWeight: 500 }}>{adAccounts.length}</span>}
              </h2>
              {!isConnected && (
                <span
                  style={{ fontSize: 12, color: '#1877f2', cursor: 'pointer', fontWeight: 500 }}
                  onClick={() => navigate('/integrations')}
                >
                  Connect →
                </span>
              )}
            </div>
            {!isConnected ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--gray-400)', fontSize: 13 }}>
                Connect Facebook to see your Ad Accounts
              </div>
            ) : adAccounts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--gray-400)', fontSize: 13 }}>
                No ad accounts found on this profile
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {adAccounts.slice(0, 4).map(acc => (
                  <div key={acc.accountId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f7f8fa', borderRadius: 6 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1c1e21' }}>{acc.name}</div>
                      <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#8a8d91' }}>{acc.accountId}</div>
                    </div>
                    <span className={`status-badge status-${acc.status.toLowerCase()}`}>{acc.status}</span>
                  </div>
                ))}
                {adAccounts.length > 4 && (
                  <div style={{ fontSize: 12, color: '#1877f2', textAlign: 'center', cursor: 'pointer', padding: '4px' }} onClick={() => navigate('/integrations')}>
                    +{adAccounts.length - 4} more — View all
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Business Managers + Pages side by side */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

            {/* Business Managers */}
            <div className="card" style={{ marginBottom: 0 }}>
              <div className="card-header">
                <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                  <Briefcase size={14} color="#e65100" /> Business Mgrs
                  {isConnected && <span style={{ fontSize: 11, background: '#fff3e0', color: '#e65100', padding: '1px 6px', borderRadius: 8 }}>{businesses.length}</span>}
                </h2>
              </div>
              {!isConnected ? (
                <div style={{ fontSize: 12, color: 'var(--gray-400)', textAlign: 'center', padding: '12px 0' }}>Not connected</div>
              ) : businesses.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--gray-400)', textAlign: 'center', padding: '12px 0' }}>None found</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {businesses.slice(0, 3).map(biz => (
                    <div key={biz.businessId} style={{ padding: '8px 10px', background: '#fff8f0', borderRadius: 6, border: '1px solid #ffe0b2' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#1c1e21' }}>{biz.name}</div>
                      <div style={{ fontSize: 10, fontFamily: 'monospace', color: '#8a8d91' }}>ID: {biz.businessId}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pages */}
            <div className="card" style={{ marginBottom: 0 }}>
              <div className="card-header">
                <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                  <Globe size={14} color="#2e7d32" /> Pages
                  {isConnected && <span style={{ fontSize: 11, background: '#e8f5e9', color: '#2e7d32', padding: '1px 6px', borderRadius: 8 }}>{pages.length}</span>}
                </h2>
              </div>
              {!isConnected ? (
                <div style={{ fontSize: 12, color: 'var(--gray-400)', textAlign: 'center', padding: '12px 0' }}>Not connected</div>
              ) : pages.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--gray-400)', textAlign: 'center', padding: '12px 0' }}>None found</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {pages.slice(0, 3).map(page => (
                    <div key={page.pageId} style={{ padding: '8px 10px', background: '#f1f8e9', borderRadius: 6, border: '1px solid #c8e6c9' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#1c1e21' }}>{page.name}</div>
                      <div style={{ fontSize: 10, color: '#65676b' }}>{page.category || 'Page'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

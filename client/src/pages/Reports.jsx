import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, Filter, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7d');
  const [filters, setFilters] = useState({
    campaignId: '',
    revenueSourceId: ''
  });
  const [campaigns, setCampaigns] = useState([]);
  const [revenueSources, setRevenueSources] = useState([]);
  const [settings, setSettings] = useState({
    revenueSyncing: true,
    campaignTracking: true,
    revenueSourceTracking: true
  });

  useEffect(() => {
    fetchData();
  }, [dateRange, filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reportsRes, campaignsRes, revenueSourcesRes, settingsRes] = await Promise.all([
        axios.get('/api/reports', { params: { dateRange, ...filters } }),
        axios.get('/api/campaigns'),
        axios.get('/api/revenue-sources'),
        axios.get('/api/reports/settings')
      ]);
      setReports(reportsRes.data);
      setCampaigns(campaignsRes.data);
      setRevenueSources(revenueSourcesRes.data);
      setSettings(settingsRes.data);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSetting = async (key) => {
    try {
      const newSettings = { ...settings, [key]: !settings[key] };
      await axios.put('/api/reports/settings', newSettings);
      setSettings(newSettings);
      toast.success('Settings updated');
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  const handleExport = async (format) => {
    try {
      const response = await axios.get(`/api/reports/export`, {
        params: { format, dateRange, ...filters },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report-${Date.now()}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success(`Report exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export report');
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const calculateTotals = () => {
    return reports.reduce((acc, report) => ({
      spend: acc.spend + (report.spend || 0),
      revenue: acc.revenue + (report.revenue || 0),
      profit: acc.profit + (report.profit || 0),
      impressions: acc.impressions + (report.impressions || 0),
      clicks: acc.clicks + (report.clicks || 0)
    }), { spend: 0, revenue: 0, profit: 0, impressions: 0, clicks: 0 });
  };

  const totals = calculateTotals();
  const avgROI = totals.spend > 0 ? ((totals.revenue - totals.spend) / totals.spend * 100) : 0;
  const avgCTR = totals.impressions > 0 ? (totals.clicks / totals.impressions * 100) : 0;

  if (loading) {
    return (
      <div className="loader">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="page-subtitle">Track profitability and performance metrics</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary" onClick={() => handleExport('csv')}>
            <Download size={16} />
            Export CSV
          </button>
          <button className="btn btn-secondary" onClick={() => handleExport('xlsx')}>
            <Download size={16} />
            Export Excel
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Report Settings</h2>
        </div>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.revenueSyncing}
                onChange={() => handleToggleSetting('revenueSyncing')}
              />
              <span className="toggle-slider"></span>
            </label>
            <span style={{ fontSize: '14px', fontWeight: 500 }}>Revenue Syncing</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.campaignTracking}
                onChange={() => handleToggleSetting('campaignTracking')}
              />
              <span className="toggle-slider"></span>
            </label>
            <span style={{ fontSize: '14px', fontWeight: 500 }}>Campaign Tracking</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.revenueSourceTracking}
                onChange={() => handleToggleSetting('revenueSourceTracking')}
              />
              <span className="toggle-slider"></span>
            </label>
            <span style={{ fontSize: '14px', fontWeight: 500 }}>Revenue Source Tracking</span>
          </div>
        </div>
      </div>

      <div className="grid grid-4">
        <div className="metric-card">
          <div className="metric-label">Total Spend</div>
          <div className="metric-value">{formatCurrency(totals.spend)}</div>
        </div>

        <div className="metric-card" style={{ borderLeftColor: 'var(--success)' }}>
          <div className="metric-label">Total Revenue</div>
          <div className="metric-value">{formatCurrency(totals.revenue)}</div>
        </div>

        <div className="metric-card" style={{ borderLeftColor: totals.profit >= 0 ? 'var(--success)' : 'var(--danger)' }}>
          <div className="metric-label">Total Profit</div>
          <div className="metric-value">{formatCurrency(totals.profit)}</div>
        </div>

        <div className="metric-card" style={{ borderLeftColor: 'var(--warning)' }}>
          <div className="metric-label">Average ROI</div>
          <div className="metric-value">{formatPercentage(avgROI)}</div>
        </div>
      </div>

      <div className="card">
        <div className="filters-bar">
          <select
            className="form-select"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="custom">Custom Range</option>
          </select>

          <select
            className="form-select"
            value={filters.campaignId}
            onChange={(e) => setFilters({ ...filters, campaignId: e.target.value })}
          >
            <option value="">All Campaigns</option>
            {campaigns.map(campaign => (
              <option key={campaign.id} value={campaign.id}>{campaign.name}</option>
            ))}
          </select>

          <select
            className="form-select"
            value={filters.revenueSourceId}
            onChange={(e) => setFilters({ ...filters, revenueSourceId: e.target.value })}
          >
            <option value="">All Revenue Sources</option>
            {revenueSources.map(source => (
              <option key={source.id} value={source.id}>{source.name}</option>
            ))}
          </select>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Spend</th>
                <th>Revenue</th>
                <th>Profit</th>
                <th>ROI</th>
                <th>CPA</th>
                <th>CPC</th>
                <th>CTR</th>
                <th>CPM</th>
                <th>EPC</th>
                <th>Margin %</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id}>
                  <td style={{ fontWeight: 500 }}>{report.campaignName}</td>
                  <td>{formatCurrency(report.spend)}</td>
                  <td>{formatCurrency(report.revenue)}</td>
                  <td style={{ color: report.profit >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {formatCurrency(report.profit)}
                  </td>
                  <td style={{ color: report.roi >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {formatPercentage(report.roi)}
                  </td>
                  <td>{formatCurrency(report.cpa)}</td>
                  <td>{formatCurrency(report.cpc)}</td>
                  <td>{report.ctr.toFixed(2)}%</td>
                  <td>{formatCurrency(report.cpm)}</td>
                  <td>{formatCurrency(report.epc)}</td>
                  <td style={{ color: report.margin >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {report.margin.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import CampaignWizard from './CampaignWizard';

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showWizard, setShowWizard] = useState(false);
  const [adAccounts, setAdAccounts] = useState([]);
  const [pages, setPages] = useState([]);

  useEffect(() => {
    fetchCampaigns();
    fetchAdAccounts();
  }, []);

  const fetchAdAccounts = async () => {
    try {
      const res = await axios.get('/api/facebook-integration');
      if (res.data.isConnected) {
        setAdAccounts(res.data.selectedAdAccounts || []);
        setPages(res.data.pages || []);
      }
    } catch {}
  };

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/campaigns');
      setCampaigns(response.data);
    } catch (error) {
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleWizardSave = async (data, setLaunching) => {
    try {
      setLaunching(true);
      const res = await axios.post('/api/campaigns/launch', data);
      toast.success(res.data.message || 'Campaign launched!');
      setShowWizard(false);
      fetchCampaigns();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to launch campaign');
    } finally {
      setLaunching(false);
    }
  };

  const handleDuplicate = async (campaign) => {
    try {
      await axios.post('/api/campaigns', {
        ...campaign,
        name: `${campaign.name} (Copy)`,
        status: 'PAUSED'
      });
      toast.success('Campaign duplicated successfully');
      fetchCampaigns();
    } catch (error) {
      toast.error('Failed to duplicate campaign');
    }
  };

  const toggleStatus = async (campaign) => {
    try {
      const newStatus = campaign.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
      await axios.put(`/api/campaigns/${campaign.id}`, { status: newStatus });
      toast.success(`Campaign ${newStatus.toLowerCase()}`);
      fetchCampaigns();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const filteredCampaigns = campaigns.filter(campaign =>
    campaign.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
          <h1 className="page-title">Campaigns</h1>
          <p className="page-subtitle">Manage your Facebook ad campaigns</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowWizard(true)}>
          <Plus size={16} />
          Create Campaign
        </button>
      </div>

      <div className="card">
        <div className="filters-bar">
          <div className="search-bar">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Campaign Name</th>
                <th>Ad Account</th>
                <th>Status</th>
                <th>Spend</th>
                <th>Revenue</th>
                <th>Profit</th>
                <th>ROI</th>
                <th>CPA</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCampaigns.map((campaign) => (
                <tr key={campaign.id}>
                  <td style={{ fontWeight: 500 }}>{campaign.name}</td>
                  <td style={{ fontSize: 12, color: 'var(--gray-400)' }}>
                    {campaign.adAccountName
                      ? <><span style={{ fontWeight: 500, color: 'var(--gray-700)' }}>{campaign.adAccountName}</span><br/><span style={{ fontFamily: 'monospace' }}>{campaign.adAccountId}</span></>
                      : <span style={{ color: 'var(--gray-300)' }}>—</span>}
                  </td>
                  <td>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={campaign.status === 'ACTIVE'}
                        onChange={() => toggleStatus(campaign)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className={`status-badge status-${campaign.status.toLowerCase()}`} style={{ marginLeft: '8px' }}>
                      {campaign.status}
                    </span>
                  </td>
                  <td>{formatCurrency(campaign.spend || 0)}</td>
                  <td>{formatCurrency(campaign.revenue || 0)}</td>
                  <td style={{ color: (campaign.profit || 0) >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {formatCurrency(campaign.profit || 0)}
                  </td>
                  <td style={{ color: (campaign.roi || 0) >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {campaign.roi ? `${campaign.roi.toFixed(2)}%` : '0%'}
                  </td>
                  <td>{formatCurrency(campaign.cpa || 0)}</td>
                  <td>{new Date(campaign.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="icon-btn" onClick={() => toast('Edit coming soon')} title="Edit">
                        <Edit size={16} />
                      </button>
                      <button className="icon-btn" onClick={() => handleDuplicate(campaign)} title="Duplicate">
                        <Copy size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showWizard && (
        <CampaignWizard
          onClose={() => setShowWizard(false)}
          onSave={handleWizardSave}
          adAccounts={adAccounts}
          pages={pages}
        />
      )}
    </div>
  );
};

export default Campaigns;

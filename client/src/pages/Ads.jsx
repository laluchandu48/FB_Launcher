import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

const Ads = () => {
  const [ads, setAds] = useState([]);
  const [adSets, setAdSets] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    adSetId: '',
    headline: '',
    description: '',
    callToAction: 'LEARN_MORE',
    status: 'ACTIVE'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [adsRes, adSetsRes, campaignsRes] = await Promise.all([
        axios.get('/api/ads'),
        axios.get('/api/adsets'),
        axios.get('/api/campaigns')
      ]);
      setAds(adsRes.data);
      setAdSets(adSetsRes.data);
      setCampaigns(campaignsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAd) {
        await axios.put(`/api/ads/${editingAd.id}`, formData);
        toast.success('Ad updated successfully');
      } else {
        await axios.post('/api/ads', formData);
        toast.success('Ad created successfully');
      }
      setShowModal(false);
      setEditingAd(null);
      setFormData({ name: '', adSetId: '', headline: '', description: '', callToAction: 'LEARN_MORE', status: 'ACTIVE' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (ad) => {
    setEditingAd(ad);
    setFormData({
      name: ad.name,
      adSetId: ad.adSetId,
      headline: ad.headline,
      description: ad.description,
      callToAction: ad.callToAction,
      status: ad.status
    });
    setShowModal(true);
  };

  const handleDuplicate = async (ad) => {
    try {
      await axios.post('/api/ads', {
        ...ad,
        name: `${ad.name} (Copy)`,
        status: 'PAUSED'
      });
      toast.success('Ad duplicated successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to duplicate ad');
    }
  };

  const toggleStatus = async (ad) => {
    try {
      const newStatus = ad.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
      await axios.put(`/api/ads/${ad.id}`, { status: newStatus });
      toast.success(`Ad ${newStatus.toLowerCase()}`);
      fetchData();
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

  const getAdSetName = (adSetId) => {
    const adSet = adSets.find(a => a.id === adSetId);
    return adSet ? adSet.name : 'Unknown';
  };

  const getCampaignName = (adSetId) => {
    const adSet = adSets.find(a => a.id === adSetId);
    if (!adSet) return 'Unknown';
    const campaign = campaigns.find(c => c.id === adSet.campaignId);
    return campaign ? campaign.name : 'Unknown';
  };

  const filteredAds = ads.filter(ad =>
    ad.name.toLowerCase().includes(searchTerm.toLowerCase())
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
          <h1 className="page-title">Ads</h1>
          <p className="page-subtitle">Manage your ad creatives</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} />
          Create Ad
        </button>
      </div>

      <div className="card">
        <div className="filters-bar">
          <div className="search-bar">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search ads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Ad Name</th>
                <th>Ad Set</th>
                <th>Campaign</th>
                <th>Status</th>
                <th>Spend</th>
                <th>CTR</th>
                <th>CPC</th>
                <th>CPM</th>
                <th>Revenue</th>
                <th>ROI</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAds.map((ad) => (
                <tr key={ad.id}>
                  <td style={{ fontWeight: 500 }}>{ad.name}</td>
                  <td>{getAdSetName(ad.adSetId)}</td>
                  <td>{getCampaignName(ad.adSetId)}</td>
                  <td>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={ad.status === 'ACTIVE'}
                        onChange={() => toggleStatus(ad)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className={`status-badge status-${ad.status.toLowerCase()}`} style={{ marginLeft: '8px' }}>
                      {ad.status}
                    </span>
                  </td>
                  <td>{formatCurrency(ad.spend || 0)}</td>
                  <td>{ad.ctr ? `${ad.ctr.toFixed(2)}%` : '0%'}</td>
                  <td>{formatCurrency(ad.cpc || 0)}</td>
                  <td>{formatCurrency(ad.cpm || 0)}</td>
                  <td>{formatCurrency(ad.revenue || 0)}</td>
                  <td style={{ color: (ad.roi || 0) >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {ad.roi ? `${ad.roi.toFixed(2)}%` : '0%'}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="icon-btn" onClick={() => handleEdit(ad)} title="Edit">
                        <Edit size={16} />
                      </button>
                      <button className="icon-btn" onClick={() => handleDuplicate(ad)} title="Duplicate">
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

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingAd ? 'Edit Ad' : 'Create Ad'}
              </h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Ad Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Ad Set</label>
                <select
                  className="form-select"
                  value={formData.adSetId}
                  onChange={(e) => setFormData({ ...formData, adSetId: e.target.value })}
                  required
                >
                  <option value="">Select Ad Set</option>
                  {adSets.map(adSet => (
                    <option key={adSet.id} value={adSet.id}>
                      {adSet.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Headline</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.headline}
                  onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Call to Action</label>
                <select
                  className="form-select"
                  value={formData.callToAction}
                  onChange={(e) => setFormData({ ...formData, callToAction: e.target.value })}
                >
                  <option value="LEARN_MORE">Learn More</option>
                  <option value="SHOP_NOW">Shop Now</option>
                  <option value="SIGN_UP">Sign Up</option>
                  <option value="DOWNLOAD">Download</option>
                  <option value="GET_QUOTE">Get Quote</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingAd ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ads;

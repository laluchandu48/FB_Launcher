import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

const AdSets = () => {
  const [adSets, setAdSets] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAdSet, setEditingAdSet] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    campaignId: '',
    budget: '',
    bidStrategy: 'LOWEST_COST',
    status: 'ACTIVE'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [adSetsRes, campaignsRes] = await Promise.all([
        axios.get('/api/adsets'),
        axios.get('/api/campaigns')
      ]);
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
      if (editingAdSet) {
        await axios.put(`/api/adsets/${editingAdSet.id}`, formData);
        toast.success('Ad Set updated successfully');
      } else {
        await axios.post('/api/adsets', formData);
        toast.success('Ad Set created successfully');
      }
      setShowModal(false);
      setEditingAdSet(null);
      setFormData({ name: '', campaignId: '', budget: '', bidStrategy: 'LOWEST_COST', status: 'ACTIVE' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (adSet) => {
    setEditingAdSet(adSet);
    setFormData({
      name: adSet.name,
      campaignId: adSet.campaignId,
      budget: adSet.budget,
      bidStrategy: adSet.bidStrategy,
      status: adSet.status
    });
    setShowModal(true);
  };

  const handleDuplicate = async (adSet) => {
    try {
      await axios.post('/api/adsets', {
        ...adSet,
        name: `${adSet.name} (Copy)`,
        status: 'PAUSED'
      });
      toast.success('Ad Set duplicated successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to duplicate ad set');
    }
  };

  const toggleStatus = async (adSet) => {
    try {
      const newStatus = adSet.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
      await axios.put(`/api/adsets/${adSet.id}`, { status: newStatus });
      toast.success(`Ad Set ${newStatus.toLowerCase()}`);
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

  const getCampaignName = (campaignId) => {
    const campaign = campaigns.find(c => c.id === campaignId);
    return campaign ? campaign.name : 'Unknown';
  };

  const filteredAdSets = adSets.filter(adSet =>
    adSet.name.toLowerCase().includes(searchTerm.toLowerCase())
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
          <h1 className="page-title">Ad Sets</h1>
          <p className="page-subtitle">Manage your ad sets and targeting</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} />
          Create Ad Set
        </button>
      </div>

      <div className="card">
        <div className="filters-bar">
          <div className="search-bar">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search ad sets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Ad Set Name</th>
                <th>Campaign</th>
                <th>Status</th>
                <th>Spend</th>
                <th>Revenue</th>
                <th>ROI</th>
                <th>CPA</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAdSets.map((adSet) => (
                <tr key={adSet.id}>
                  <td style={{ fontWeight: 500 }}>{adSet.name}</td>
                  <td>{getCampaignName(adSet.campaignId)}</td>
                  <td>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={adSet.status === 'ACTIVE'}
                        onChange={() => toggleStatus(adSet)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className={`status-badge status-${adSet.status.toLowerCase()}`} style={{ marginLeft: '8px' }}>
                      {adSet.status}
                    </span>
                  </td>
                  <td>{formatCurrency(adSet.spend || 0)}</td>
                  <td>{formatCurrency(adSet.revenue || 0)}</td>
                  <td style={{ color: (adSet.roi || 0) >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {adSet.roi ? `${adSet.roi.toFixed(2)}%` : '0%'}
                  </td>
                  <td>{formatCurrency(adSet.cpa || 0)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="icon-btn" onClick={() => handleEdit(adSet)} title="Edit">
                        <Edit size={16} />
                      </button>
                      <button className="icon-btn" onClick={() => handleDuplicate(adSet)} title="Duplicate">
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
                {editingAdSet ? 'Edit Ad Set' : 'Create Ad Set'}
              </h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Ad Set Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Campaign</label>
                <select
                  className="form-select"
                  value={formData.campaignId}
                  onChange={(e) => setFormData({ ...formData, campaignId: e.target.value })}
                  required
                >
                  <option value="">Select Campaign</option>
                  {campaigns.map(campaign => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Daily Budget ($)</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  required
                  min="1"
                  step="0.01"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Bid Strategy</label>
                <select
                  className="form-select"
                  value={formData.bidStrategy}
                  onChange={(e) => setFormData({ ...formData, bidStrategy: e.target.value })}
                >
                  <option value="LOWEST_COST">Lowest Cost</option>
                  <option value="COST_CAP">Cost Cap</option>
                  <option value="BID_CAP">Bid Cap</option>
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
                  {editingAdSet ? 'Update' : 'Create'}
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

export default AdSets;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const RevenueSources = () => {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSource, setEditingSource] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'MEDIA_NET',
    apiKey: '',
    apiSecret: ''
  });

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/revenue-sources');
      setSources(response.data);
    } catch (error) {
      toast.error('Failed to load revenue sources');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSource) {
        await axios.put(`/api/revenue-sources/${editingSource.id}`, formData);
        toast.success('Revenue source updated');
      } else {
        await axios.post('/api/revenue-sources', formData);
        toast.success('Revenue source created');
      }
      setShowModal(false);
      setEditingSource(null);
      setFormData({ name: '', type: 'MEDIA_NET', apiKey: '', apiSecret: '' });
      fetchSources();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (source) => {
    setEditingSource(source);
    setFormData({
      name: source.name,
      type: source.type,
      apiKey: source.apiKey,
      apiSecret: source.apiSecret
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this revenue source?')) {
      return;
    }

    try {
      await axios.delete(`/api/revenue-sources/${id}`);
      toast.success('Revenue source deleted');
      fetchSources();
    } catch (error) {
      toast.error('Failed to delete revenue source');
    }
  };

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
          <h1 className="page-title">Revenue Sources</h1>
          <p className="page-subtitle">Manage your revenue tracking integrations</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} />
          Add Revenue Source
        </button>
      </div>

      <div className="grid grid-3">
        {sources.map((source) => (
          <div key={source.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '4px' }}>
                  {source.name}
                </h3>
                <span className="status-badge status-active">
                  {source.type.replace('_', ' ')}
                </span>
              </div>
              <div className="action-buttons">
                <button className="icon-btn" onClick={() => handleEdit(source)}>
                  <Edit size={16} />
                </button>
                <button className="icon-btn" onClick={() => handleDelete(source.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div style={{ fontSize: '14px', color: 'var(--gray-600)' }}>
              <div style={{ marginBottom: '8px' }}>
                <strong>Status:</strong>{' '}
                <span style={{ color: source.isActive ? 'var(--success)' : 'var(--danger)' }}>
                  {source.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div style={{ marginBottom: '8px' }}>
                <strong>Last Synced:</strong> {source.lastSyncedAt ? new Date(source.lastSyncedAt).toLocaleString() : 'Never'}
              </div>
              <div>
                <strong>Total Revenue:</strong> {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD'
                }).format(source.totalRevenue || 0)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {sources.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <h3 style={{ color: 'var(--gray-500)', marginBottom: '8px' }}>No revenue sources</h3>
          <p style={{ color: 'var(--gray-400)', marginBottom: '20px' }}>
            Add your first revenue source to start tracking earnings
          </p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} />
            Add Revenue Source
          </button>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingSource ? 'Edit Revenue Source' : 'Add Revenue Source'}
              </h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Source Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Media.net Account 1"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Type</label>
                <select
                  className="form-select"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="MEDIA_NET">Media.net</option>
                  <option value="TONIC">Tonic</option>
                  <option value="PREDICTO">Predicto</option>
                  <option value="CUSTOM">Custom</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">API Key</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  placeholder="Enter API key"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">API Secret</label>
                <input
                  type="password"
                  className="form-input"
                  value={formData.apiSecret}
                  onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                  placeholder="Enter API secret"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingSource ? 'Update' : 'Add'}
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

export default RevenueSources;

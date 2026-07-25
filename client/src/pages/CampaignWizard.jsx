import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { ChevronRight, ChevronLeft, X, Check, Facebook, Monitor, Smartphone, Globe, Loader, Image, Film, Upload, Trash2 } from 'lucide-react';
import './CampaignWizard.css';

const STEPS = ['Campaign', 'Ad Set', 'Ad'];

const OBJECTIVES = [
  { value: 'AWARENESS', label: 'Awareness', desc: 'Show ads to people most likely to remember them' },
  { value: 'TRAFFIC', label: 'Traffic', desc: 'Send people to a destination on or off Facebook' },
  { value: 'ENGAGEMENT', label: 'Engagement', desc: 'Get more messages, video views, post engagement' },
  { value: 'LEADS', label: 'Leads', desc: 'Collect leads for your business' },
  { value: 'APP_PROMOTION', label: 'App Promotion', desc: 'Find new people to install your app' },
  { value: 'SALES', label: 'Sales', desc: 'Find people likely to purchase your product' },
];

const PERFORMANCE_GOALS = {
  AWARENESS: ['REACH', 'IMPRESSIONS', 'AD_RECALL_LIFT'],
  TRAFFIC: ['LINK_CLICKS', 'LANDING_PAGE_VIEWS', 'REACH', 'IMPRESSIONS'],
  ENGAGEMENT: ['POST_ENGAGEMENT', 'PAGE_LIKES', 'EVENT_RESPONSES', 'VIDEO_VIEWS'],
  LEADS: ['LEAD_GENERATION', 'LINK_CLICKS', 'LANDING_PAGE_VIEWS'],
  APP_PROMOTION: ['APP_INSTALLS', 'APP_EVENTS', 'LINK_CLICKS'],
  SALES: ['CONVERSIONS', 'CATALOG_SALES', 'LINK_CLICKS'],
};

const BID_STRATEGIES = [
  { value: 'LOWEST_COST', label: 'Lowest cost', desc: 'Get the most results for your budget' },
  { value: 'COST_CAP', label: 'Cost cap', desc: 'Control your average cost per result' },
  { value: 'BID_CAP', label: 'Bid cap', desc: 'Set a maximum bid in auctions' },
  { value: 'MINIMUM_ROAS', label: 'Minimum ROAS', desc: 'Set a minimum return on ad spend' },
];

const PLACEMENTS = [
  { id: 'fb_feed', label: 'Facebook Feed', icon: <Facebook size={16} /> },
  { id: 'ig_feed', label: 'Instagram Feed', icon: <Monitor size={16} /> },
  { id: 'fb_stories', label: 'Facebook Stories', icon: <Smartphone size={16} /> },
  { id: 'ig_stories', label: 'Instagram Stories', icon: <Smartphone size={16} /> },
  { id: 'fb_reels', label: 'Facebook Reels', icon: <Monitor size={16} /> },
  { id: 'ig_reels', label: 'Instagram Reels', icon: <Monitor size={16} /> },
  { id: 'audience_network', label: 'Audience Network', icon: <Globe size={16} /> },
  { id: 'messenger', label: 'Messenger', icon: <Globe size={16} /> },
];

const COUNTRIES = [
  { code: 'US', name: 'United States' }, { code: 'GB', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' }, { code: 'AU', name: 'Australia' },
  { code: 'IN', name: 'India' }, { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' }, { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' }, { code: 'BR', name: 'Brazil' },
  { code: 'MX', name: 'Mexico' }, { code: 'JP', name: 'Japan' },
  { code: 'KR', name: 'South Korea' }, { code: 'SG', name: 'Singapore' },
  { code: 'AE', name: 'United Arab Emirates' }, { code: 'SA', name: 'Saudi Arabia' },
  { code: 'ZA', name: 'South Africa' }, { code: 'NG', name: 'Nigeria' },
  { code: 'EG', name: 'Egypt' }, { code: 'PK', name: 'Pakistan' },
  { code: 'ID', name: 'Indonesia' }, { code: 'PH', name: 'Philippines' },
  { code: 'TH', name: 'Thailand' }, { code: 'VN', name: 'Vietnam' },
  { code: 'MY', name: 'Malaysia' }, { code: 'NL', name: 'Netherlands' },
  { code: 'SE', name: 'Sweden' }, { code: 'NO', name: 'Norway' },
  { code: 'DK', name: 'Denmark' }, { code: 'FI', name: 'Finland' },
  { code: 'PL', name: 'Poland' }, { code: 'RU', name: 'Russia' },
  { code: 'TR', name: 'Turkey' }, { code: 'AR', name: 'Argentina' },
  { code: 'CO', name: 'Colombia' }, { code: 'CL', name: 'Chile' },
  { code: 'NZ', name: 'New Zealand' }, { code: 'CH', name: 'Switzerland' },
  { code: 'AT', name: 'Austria' }, { code: 'BE', name: 'Belgium' },
  { code: 'PT', name: 'Portugal' }, { code: 'GR', name: 'Greece' },
  { code: 'HU', name: 'Hungary' }, { code: 'CZ', name: 'Czech Republic' },
  { code: 'RO', name: 'Romania' }, { code: 'IL', name: 'Israel' },
  { code: 'BD', name: 'Bangladesh' }, { code: 'LK', name: 'Sri Lanka' },
  { code: 'KE', name: 'Kenya' }, { code: 'GH', name: 'Ghana' },
];

const CountrySelector = ({ selected, onChange }) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (code) => {
    const arr = selected.includes(code) ? selected.filter(c => c !== code) : [...selected, code];
    onChange(arr);
  };

  const selectedNames = selected.map(c => COUNTRIES.find(x => x.code === c)?.name || c);

  return (
    <div className="country-selector" ref={ref}>
      <div className="cs-trigger" onClick={() => setOpen(o => !o)}>
        {selected.length === 0
          ? <span className="cs-placeholder">Search countries...</span>
          : <div className="cs-tags">
              {selected.map(c => (
                <span key={c} className="cs-tag">
                  {c}
                  <button onClick={e => { e.stopPropagation(); toggle(c); }}>×</button>
                </span>
              ))}
            </div>}
        <span className="cs-arrow">{open ? '▲' : '▼'}</span>
      </div>
      {open && (
        <div className="cs-dropdown">
          <div className="cs-search-wrap">
            <input
              autoFocus
              className="cs-search"
              placeholder="Search country..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onClick={e => e.stopPropagation()}
            />
          </div>
          <div className="cs-list">
            {filtered.length === 0 && <div className="cs-empty">No countries found</div>}
            {filtered.map(c => (
              <div key={c.code} className={`cs-item ${selected.includes(c.code) ? 'selected' : ''}`} onClick={() => toggle(c.code)}>
                <span className="cs-flag">{c.code}</span>
                <span className="cs-cname">{c.name}</span>
                {selected.includes(c.code) && <Check size={13} className="cs-check" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const CTA_OPTIONS = ['SHOP_NOW', 'LEARN_MORE', 'SIGN_UP', 'BOOK_NOW', 'CONTACT_US', 'DOWNLOAD', 'GET_OFFER', 'SUBSCRIBE', 'WATCH_MORE'];

const empty = {
  // Campaign
  adAccountId: '', adAccountName: '',
  campaignName: '', objective: 'SALES',
  budgetType: 'ABO', budget: '', budgetPeriod: 'DAILY',
  bidStrategy: 'LOWEST_COST', bidAmount: '',
  campaignStatus: 'ACTIVE',
  // Ad Set
  adSetName: '', conversionType: 'WEBSITE',
  performanceGoal: 'CONVERSIONS', pixel: '', pixelEvent: 'PURCHASE',
  // Targeting
  ageMin: '18', ageMax: '65', genders: 'ALL',
  countries: [], interests: '', customAudiences: '',
  // Placements
  placementType: 'AUTOMATIC',
  placements: ['fb_feed', 'ig_feed', 'fb_stories', 'ig_stories'],
  adSetBudget: '', adSetStatus: 'ACTIVE',
  // Ad
  adName: '', pageId: '', pageName: '',
  adFormat: 'SINGLE_IMAGE',
  mediaPreview: '', mediaName: '', mediaType: '', mediaHash: '', mediaVideoId: '',
  destinationType: 'WEBSITE', destinationUrl: '',
  primaryText: '', headline: '', description: '',
  callToAction: 'LEARN_MORE', adStatus: 'ACTIVE',
};

const CampaignWizard = ({ onClose, onSave, adAccounts, pages }) => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ ...empty });
  const [errors, setErrors] = useState({});
  const [pixels, setPixels] = useState([]);
  const [pixelsLoading, setPixelsLoading] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const imageRef = useRef();
  const videoRef = useRef();

  const set = (field, value) => setData(prev => ({ ...prev, [field]: value }));
  const err = (field, msg) => setErrors(prev => ({ ...prev, [field]: msg }));
  const clearErr = (field) => setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });

  const update = (field, value) => { set(field, value); clearErr(field); };

  // Fetch pixels when ad account is selected
  useEffect(() => {
    if (!data.adAccountId) { setPixels([]); return; }
    setPixelsLoading(true);
    axios.get(`/api/facebook/pixels/${data.adAccountId}`)
      .then(r => { setPixels(r.data); if (r.data.length > 0) update('pixel', r.data[0].id); })
      .catch(() => setPixels([]))
      .finally(() => setPixelsLoading(false));
  }, [data.adAccountId]);

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!data.adAccountId) e.adAccountId = 'Select an ad account';
      if (!data.campaignName.trim()) e.campaignName = 'Campaign name is required';
      if (data.budgetType === 'CBO' && !data.budget) e.budget = 'Budget is required';
    }
    if (step === 1) {
      if (!data.adSetName.trim()) e.adSetName = 'Ad set name is required';
      if (data.budgetType === 'ABO' && !data.adSetBudget) e.adSetBudget = 'Ad set budget is required';
      if (data.conversionType === 'WEBSITE' && !data.pixel.trim()) e.pixel = 'Pixel ID is required';
    }
    if (step === 2) {
      if (!data.adName.trim()) e.adName = 'Ad name is required';
      if (!data.pageId) e.pageId = 'Select a Facebook Page';
      if (!data.primaryText.trim()) e.primaryText = 'Primary text is required';
      if (!data.headline.trim()) e.headline = 'Headline is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validateStep()) setStep(s => s + 1); };
  const back = () => setStep(s => s - 1);

  const handleSubmit = () => {
    if (!validateStep()) return;
    onSave(data, setLaunching);
  };

  const handleMediaSelect = async (file, type) => {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setData(p => ({ ...p, mediaPreview: preview, mediaName: file.name, mediaType: type, mediaHash: '', mediaVideoId: '', adFormat: type === 'video' ? 'SINGLE_VIDEO' : 'SINGLE_IMAGE' }));
    try {
      setUploading(true);
      const form = new FormData();
      form.append('file', file);
      form.append('adAccountId', data.adAccountId);
      form.append('mediaType', type);
      const res = await axios.post('/api/facebook/upload-media', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setData(p => ({ ...p, mediaHash: res.data.hash || '', mediaVideoId: res.data.videoId || '' }));
    } catch { /* preview stays, hash empty */ }
    finally { setUploading(false); }
  };

  const clearMedia = () => setData(p => ({ ...p, mediaPreview: '', mediaName: '', mediaType: '', mediaHash: '', mediaVideoId: '', adFormat: 'SINGLE_IMAGE' }));

  const togglePlacement = (id) => {
    const cur = data.placements;
    set('placements', cur.includes(id) ? cur.filter(p => p !== id) : [...cur, id]);
  };

  const perfGoals = PERFORMANCE_GOALS[data.objective] || [];

  return (
    <div className="wizard-overlay" onClick={onClose}>
      <div className="wizard-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="wizard-header">
          <div className="wizard-title">Create Campaign</div>
          <button className="wizard-close" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Steps */}
        <div className="wizard-steps">
          {STEPS.map((s, i) => (
            <div key={s} className={`wizard-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
              <div className="wizard-step-circle">
                {i < step ? <Check size={13} /> : i + 1}
              </div>
              <span>{s}</span>
              {i < STEPS.length - 1 && <div className="wizard-step-line" />}
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="wizard-body">

          {/* ── STEP 0: CAMPAIGN ── */}
          {step === 0 && (
            <div className="wizard-section">
              <div className="wsec-title">Campaign Settings</div>

              <div className="wfield">
                <label>Ad Account <span className="req">*</span></label>
                <select value={data.adAccountId} onChange={e => {
                  const acc = adAccounts.find(a => a.accountId === e.target.value);
                  setData(p => ({ ...p, adAccountId: e.target.value, adAccountName: acc?.name || '' }));
                  clearErr('adAccountId');
                }}>
                  <option value="">— Select Ad Account —</option>
                  {adAccounts.filter(a => a.status === 'ACTIVE').map(a => (
                    <option key={a.accountId} value={a.accountId}>{a.name} ({a.accountId})</option>
                  ))}
                </select>
                {errors.adAccountId && <div className="werr">{errors.adAccountId}</div>}
                {adAccounts.length === 0 && <div className="whint">No ad accounts. Connect Facebook in Integrations first.</div>}
              </div>

              <div className="wfield">
                <label>Campaign Name <span className="req">*</span></label>
                <input value={data.campaignName} onChange={e => update('campaignName', e.target.value)} placeholder="e.g. Summer Sale 2025" />
                {errors.campaignName && <div className="werr">{errors.campaignName}</div>}
              </div>

              <div className="wfield">
                <label>Campaign Objective</label>
                <div className="objective-grid">
                  {OBJECTIVES.map(obj => (
                    <div key={obj.value}
                      className={`objective-card ${data.objective === obj.value ? 'selected' : ''}`}
                      onClick={() => {
                        update('objective', obj.value);
                        // reset performance goal when objective changes
                        const goals = PERFORMANCE_GOALS[obj.value] || [];
                        update('performanceGoal', goals[0] || '');
                      }}>
                      <div className="obj-label">{obj.label}</div>
                      <div className="obj-desc">{obj.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="wfield">
                <label>Budget Type</label>
                <div className="radio-group">
                  <label className={`radio-card ${data.budgetType === 'CBO' ? 'selected' : ''}`}>
                    <input type="radio" name="budgetType" value="CBO" checked={data.budgetType === 'CBO'} onChange={e => update('budgetType', e.target.value)} />
                    <div>
                      <div className="rc-title">Campaign Budget Optimisation (CBO)</div>
                      <div className="rc-desc">Facebook distributes budget across ad sets automatically</div>
                    </div>
                  </label>
                  <label className={`radio-card ${data.budgetType === 'ABO' ? 'selected' : ''}`}>
                    <input type="radio" name="budgetType" value="ABO" checked={data.budgetType === 'ABO'} onChange={e => update('budgetType', e.target.value)} />
                    <div>
                      <div className="rc-title">Ad Set Budget (ABO)</div>
                      <div className="rc-desc">Set individual budgets per ad set</div>
                    </div>
                  </label>
                </div>
              </div>

              {data.budgetType === 'CBO' && (
                <div className="wrow">
                  <div className="wfield">
                    <label>Budget Amount ($) <span className="req">*</span></label>
                    <input type="number" min="1" step="0.01" value={data.budget} onChange={e => update('budget', e.target.value)} placeholder="0.00" />
                    {errors.budget && <div className="werr">{errors.budget}</div>}
                  </div>
                  <div className="wfield">
                    <label>Budget Period</label>
                    <select value={data.budgetPeriod} onChange={e => update('budgetPeriod', e.target.value)}>
                      <option value="DAILY">Daily</option>
                      <option value="LIFETIME">Lifetime</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="wfield">
                <label>Campaign Bid Strategy</label>
                <div className="bid-list">
                  {BID_STRATEGIES.map(b => (
                    <label key={b.value} className={`radio-card ${data.bidStrategy === b.value ? 'selected' : ''}`}>
                      <input type="radio" name="bidStrategy" value={b.value} checked={data.bidStrategy === b.value} onChange={e => update('bidStrategy', e.target.value)} />
                      <div>
                        <div className="rc-title">{b.label}</div>
                        <div className="rc-desc">{b.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
                {(data.bidStrategy === 'COST_CAP' || data.bidStrategy === 'BID_CAP') && (
                  <div className="wfield" style={{ marginTop: 10 }}>
                    <label>{data.bidStrategy === 'COST_CAP' ? 'Cost Cap ($)' : 'Bid Cap ($)'}</label>
                    <input type="number" min="0.01" step="0.01" value={data.bidAmount} onChange={e => update('bidAmount', e.target.value)} placeholder="0.00" />
                  </div>
                )}
              </div>

              <div className="wfield">
                <label>Campaign Status</label>
                <select value={data.campaignStatus} onChange={e => update('campaignStatus', e.target.value)}>
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                </select>
              </div>
            </div>
          )}

          {/* ── STEP 1: AD SET ── */}
          {step === 1 && (
            <div className="wizard-section">
              <div className="wsec-title">Ad Set Settings</div>

              <div className="wfield">
                <label>Ad Set Name <span className="req">*</span></label>
                <input value={data.adSetName} onChange={e => update('adSetName', e.target.value)} placeholder="e.g. US Women 25-45" />
                {errors.adSetName && <div className="werr">{errors.adSetName}</div>}
              </div>

              <div className="wfield">
                <label>Conversion Type</label>
                <div className="radio-group">
                  {['WEBSITE', 'APP', 'MESSENGER', 'WHATSAPP'].map(ct => (
                    <label key={ct} className={`radio-card compact ${data.conversionType === ct ? 'selected' : ''}`}>
                      <input type="radio" name="conversionType" value={ct} checked={data.conversionType === ct} onChange={e => update('conversionType', e.target.value)} />
                      <div className="rc-title">{ct.charAt(0) + ct.slice(1).toLowerCase()}</div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="wfield">
                <label>Performance Goal</label>
                <select value={data.performanceGoal} onChange={e => update('performanceGoal', e.target.value)}>
                  {perfGoals.map(g => (
                    <option key={g} value={g}>{g.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>

              {data.conversionType === 'WEBSITE' && (
                <>
                  <div className="wfield">
                    <label>Pixel <span className="req">*</span></label>
                    {pixelsLoading ? (
                      <div className="pixel-loading"><Loader size={14} className="spin" /> Loading pixels...</div>
                    ) : pixels.length > 0 ? (
                      <select value={data.pixel} onChange={e => update('pixel', e.target.value)}>
                        <option value="">— Select Pixel —</option>
                        {pixels.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
                        ))}
                      </select>
                    ) : (
                      <input value={data.pixel} onChange={e => update('pixel', e.target.value)} placeholder="Enter Pixel ID manually" />
                    )}
                    {errors.pixel && <div className="werr">{errors.pixel}</div>}
                    {!pixelsLoading && pixels.length === 0 && data.adAccountId && (
                      <div className="whint">No pixels found for this ad account. Enter ID manually.</div>
                    )}
                  </div>
                  <div className="wfield">
                    <label>Pixel Event</label>
                    <select value={data.pixelEvent} onChange={e => update('pixelEvent', e.target.value)}>
                      {['PURCHASE', 'ADD_TO_CART', 'INITIATE_CHECKOUT', 'LEAD', 'COMPLETE_REGISTRATION', 'VIEW_CONTENT', 'SEARCH'].map(ev => (
                        <option key={ev} value={ev}>{ev.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className="wsec-title" style={{ marginTop: 24 }}>Targeting</div>

              <div className="wrow">
                <div className="wfield">
                  <label>Min Age</label>
                  <select value={data.ageMin} onChange={e => update('ageMin', e.target.value)}>
                    {Array.from({ length: 48 }, (_, i) => i + 18).map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <div className="wfield">
                  <label>Max Age</label>
                  <select value={data.ageMax} onChange={e => update('ageMax', e.target.value)}>
                    {[...Array.from({ length: 47 }, (_, i) => i + 18), '65+'].map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <div className="wfield">
                  <label>Gender</label>
                  <select value={data.genders} onChange={e => update('genders', e.target.value)}>
                    <option value="ALL">All</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>
              </div>

              <div className="wfield">
                <label>Countries</label>
                <CountrySelector selected={data.countries} onChange={v => update('countries', v)} />
                {data.countries.length === 0 && <div className="whint">No country selected — defaults to Worldwide</div>}
              </div>

              <div className="wfield">
                <label>Interests (comma separated)</label>
                <input value={data.interests} onChange={e => update('interests', e.target.value)} placeholder="e.g. Online shopping, Fashion" />
              </div>

              <div className="wfield">
                <label>Custom Audiences</label>
                <input value={data.customAudiences} onChange={e => update('customAudiences', e.target.value)} placeholder="e.g. Website visitors, Lookalike" />
              </div>

              <div className="wsec-title" style={{ marginTop: 24 }}>Placements</div>

              <div className="wfield">
                <div className="radio-group">
                  <label className={`radio-card ${data.placementType === 'AUTOMATIC' ? 'selected' : ''}`}>
                    <input type="radio" name="placementType" value="AUTOMATIC" checked={data.placementType === 'AUTOMATIC'} onChange={e => update('placementType', e.target.value)} />
                    <div>
                      <div className="rc-title">Advantage+ Placements (Automatic)</div>
                      <div className="rc-desc">Facebook automatically finds the best placements</div>
                    </div>
                  </label>
                  <label className={`radio-card ${data.placementType === 'MANUAL' ? 'selected' : ''}`}>
                    <input type="radio" name="placementType" value="MANUAL" checked={data.placementType === 'MANUAL'} onChange={e => update('placementType', e.target.value)} />
                    <div>
                      <div className="rc-title">Manual Placements</div>
                      <div className="rc-desc">Choose where your ads appear</div>
                    </div>
                  </label>
                </div>
              </div>

              {data.placementType === 'MANUAL' && (
                <div className="placement-grid">
                  {PLACEMENTS.map(p => (
                    <label key={p.id} className={`placement-card ${data.placements.includes(p.id) ? 'selected' : ''}`}>
                      <input type="checkbox" checked={data.placements.includes(p.id)} onChange={() => togglePlacement(p.id)} />
                      {p.icon}
                      <span>{p.label}</span>
                    </label>
                  ))}
                </div>
              )}

              {data.budgetType === 'ABO' && (
                <div className="wrow" style={{ marginTop: 16 }}>
                  <div className="wfield">
                    <label>Ad Set Budget ($) <span className="req">*</span></label>
                    <input type="number" min="1" step="0.01" value={data.adSetBudget} onChange={e => update('adSetBudget', e.target.value)} placeholder="0.00" />
                    {errors.adSetBudget && <div className="werr">{errors.adSetBudget}</div>}
                  </div>
                  <div className="wfield">
                    <label>Budget Period</label>
                    <select value={data.budgetPeriod} onChange={e => update('budgetPeriod', e.target.value)}>
                      <option value="DAILY">Daily</option>
                      <option value="LIFETIME">Lifetime</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="wfield" style={{ marginTop: 8 }}>
                <label>Ad Set Status</label>
                <select value={data.adSetStatus} onChange={e => update('adSetStatus', e.target.value)}>
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                </select>
              </div>
            </div>
          )}

          {/* ── STEP 2: AD ── */}
          {step === 2 && (
            <div className="wizard-section">
              <div className="wsec-title">Ad Settings</div>

              <div className="wfield">
                <label>Ad Name <span className="req">*</span></label>
                <input value={data.adName} onChange={e => update('adName', e.target.value)} placeholder="e.g. Summer Sale - Image Ad" />
                {errors.adName && <div className="werr">{errors.adName}</div>}
              </div>

              <div className="wfield">
                <label>Facebook Page <span className="req">*</span></label>
                <select value={data.pageId} onChange={e => {
                  const pg = pages.find(p => p.pageId === e.target.value);
                  setData(prev => ({ ...prev, pageId: e.target.value, pageName: pg?.name || '' }));
                  clearErr('pageId');
                }}>
                  <option value="">— Select Page —</option>
                  {pages.map(p => (
                    <option key={p.pageId} value={p.pageId}>{p.name}</option>
                  ))}
                </select>
                {errors.pageId && <div className="werr">{errors.pageId}</div>}
                {pages.length === 0 && <div className="whint">No pages found. Make sure your Facebook account has pages.</div>}
              </div>

              {/* ── Media Upload ── */}
              <div className="wfield">
                <label>Ad Media <span className="req">*</span></label>
                {!data.mediaPreview ? (
                  <div className="media-pick-row">
                    <div className="media-pick-card" onClick={() => imageRef.current.click()}>
                      <Image size={28} color="#1877f2" />
                      <div className="mpc-title">Upload Image</div>
                      <div className="mpc-sub">JPG, PNG, GIF · Max 30MB</div>
                    </div>
                    <div className="media-pick-card" onClick={() => videoRef.current.click()}>
                      <Film size={28} color="#1877f2" />
                      <div className="mpc-title">Upload Video</div>
                      <div className="mpc-sub">MP4, MOV · Max 100MB</div>
                    </div>
                    <input ref={imageRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleMediaSelect(e.target.files[0], 'image')} />
                    <input ref={videoRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={e => handleMediaSelect(e.target.files[0], 'video')} />
                  </div>
                ) : (
                  <div className="media-preview-box">
                    {data.mediaType === 'video'
                      ? <video src={data.mediaPreview} controls className="media-preview-img" />
                      : <img src={data.mediaPreview} alt="preview" className="media-preview-img" />}
                    <div className="media-preview-info">
                      <div className="media-preview-name">{data.mediaName}</div>
                      {uploading
                        ? <div className="media-uploading"><Loader size={13} className="spin" /> Uploading to Facebook...</div>
                        : data.mediaHash || data.mediaVideoId
                          ? <div className="media-uploaded"><Check size={13} /> Uploaded to Facebook</div>
                          : <div className="media-upload-warn">⚠ Upload pending — will retry on launch</div>}
                      <button className="media-remove-btn" onClick={clearMedia}><Trash2 size={13} /> Remove</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="wfield">
                <label>Ad Destination</label>
                <div className="radio-group">
                  {[
                    { value: 'WEBSITE', label: 'Website' },
                    { value: 'MESSENGER', label: 'Messenger' },
                    { value: 'WHATSAPP', label: 'WhatsApp' },
                    { value: 'APP', label: 'App' },
                  ].map(d => (
                    <label key={d.value} className={`radio-card compact ${data.destinationType === d.value ? 'selected' : ''}`}>
                      <input type="radio" name="destinationType" value={d.value} checked={data.destinationType === d.value} onChange={e => update('destinationType', e.target.value)} />
                      <div className="rc-title">{d.label}</div>
                    </label>
                  ))}
                </div>
              </div>

              {data.destinationType === 'WEBSITE' && (
                <div className="wfield">
                  <label>Destination URL</label>
                  <input value={data.destinationUrl} onChange={e => update('destinationUrl', e.target.value)} placeholder="https://yourwebsite.com/landing-page" />
                </div>
              )}

              <div className="wsec-title" style={{ marginTop: 24 }}>Ad Creative</div>

              <div className="wfield">
                <label>Primary Text <span className="req">*</span></label>
                <textarea
                  rows={3}
                  value={data.primaryText}
                  onChange={e => update('primaryText', e.target.value)}
                  placeholder="Write the main body text of your ad..."
                />
                {errors.primaryText && <div className="werr">{errors.primaryText}</div>}
                <div className="wchar">{data.primaryText.length} / 125 recommended</div>
              </div>

              <div className="wfield">
                <label>Headline <span className="req">*</span></label>
                <input value={data.headline} onChange={e => update('headline', e.target.value)} placeholder="e.g. Shop the Summer Sale Now" />
                {errors.headline && <div className="werr">{errors.headline}</div>}
                <div className="wchar">{data.headline.length} / 40 recommended</div>
              </div>

              <div className="wfield">
                <label>Description</label>
                <input value={data.description} onChange={e => update('description', e.target.value)} placeholder="e.g. Up to 50% off — limited time only" />
                <div className="wchar">{data.description.length} / 30 recommended</div>
              </div>

              <div className="wfield">
                <label>Call to Action</label>
                <select value={data.callToAction} onChange={e => update('callToAction', e.target.value)}>
                  {CTA_OPTIONS.map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
                </select>
              </div>

              <div className="wfield">
                <label>Ad Status</label>
                <select value={data.adStatus} onChange={e => update('adStatus', e.target.value)}>
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                </select>
              </div>

              {/* Summary */}
              <div className="wizard-summary">
                <div className="wsummary-title">Summary</div>
                <div className="wsummary-row"><span>Ad Account</span><span>{data.adAccountName || '—'}</span></div>
                <div className="wsummary-row"><span>Campaign</span><span>{data.campaignName || '—'}</span></div>
                <div className="wsummary-row"><span>Objective</span><span>{data.objective}</span></div>
                <div className="wsummary-row"><span>Budget</span><span>{data.budgetType === 'CBO' ? `$${data.budget} ${data.budgetPeriod}` : 'ABO (per ad set)'}</span></div>
                <div className="wsummary-row"><span>Ad Set</span><span>{data.adSetName || '—'}</span></div>
                <div className="wsummary-row"><span>Targeting</span><span>{data.countries} · {data.ageMin}–{data.ageMax} · {data.genders}</span></div>
                <div className="wsummary-row"><span>Page</span><span>{data.pageName || '—'}</span></div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="wizard-footer">
          <button className="btn btn-secondary" onClick={step === 0 ? onClose : back}>
            {step === 0 ? <><X size={14} /> Cancel</> : <><ChevronLeft size={14} /> Back</>}
          </button>
          {step < 2 ? (
            <button className="btn btn-primary" onClick={next}>
              Next: {STEPS[step + 1]} <ChevronRight size={14} />
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleSubmit} disabled={launching}>
              {launching ? <><Loader size={14} className="spin" /> Launching...</> : <><Check size={14} /> Launch Campaign</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignWizard;

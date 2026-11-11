import { useState, useRef } from 'react'

const AVATAR_SRC =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDNzAiAp8FU4PwCxGWQtm4P_DX91bhVgh2SFavPKPRFU8E0chAGN-L1AeWRB6mLFhf6Q7MufRB_YRg0OalYkRXQNTQbxYPWoB5Mcv-EsLicSiZEqjpe2DlXErHLCTEmu7Dk72zLhhZ4JQdOjjwPULL6XseNQV3dklNc6dVhYZ-eWFEe7QSWONyP4tvFxdWi1twV9gQCrftH-Lfjwi8fF42X-7ZzHKUsrgCKLdPt_WJ68F4Q1xaovcFAuA'

const NAV = [
  { id: 'profile-section', icon: 'badge', label: 'User Profile' },
  { id: 'regional-section', icon: 'public', label: 'Regional Defaults' },
  { id: 'units-section', icon: 'straighten', label: 'Units & Metrics' },
  { id: 'inference-section', icon: 'memory', label: 'Model Inference' },
  { id: 'notifications-section', icon: 'notifications_active', label: 'Notifications' },
]

const DEFAULTS = {
  state: 'maharashtra',
  crop: 'rice',
  season: 'kharif',
  yieldUnit: 't/ha',
  retrain: true,
  outliers: true,
  ministry: true,
}

const NAV_BASE = 'settings-nav-btn flex items-center gap-space-sm px-space-md py-space-sm rounded-lg text-left font-body-md text-body-md transition-all whitespace-nowrap'
const NAV_ACTIVE = 'font-semibold bg-primary text-on-primary shadow-sm'
const NAV_INACTIVE = 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'

export default function Settings() {
  const [activeNav, setActiveNav] = useState('profile-section')
  const [form, setForm] = useState(DEFAULTS)
  const [saveLabel, setSaveLabel] = useState('Save Preferences')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState('Last saved: 12 minutes ago by Dr. Sarah Chen')
  const timers = useRef([])

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const scrollToSection = (id) => {
    setActiveNav(id)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSavePreferences = () => {
    setSaving(true)
    setSaveLabel('Saving...')
    timers.current.push(
      setTimeout(() => {
        setSaving(false)
        setSaved(true)
        setSaveLabel('Preferences Saved!')
        const now = new Date()
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        setLastSaved(`Last saved: Just now (${timeStr}) by Dr. Sarah Chen`)
        timers.current.push(
          setTimeout(() => {
            setSaveLabel('Save Preferences')
            setSaved(false)
          }, 2500),
        )
      }, 600),
    )
  }

  const resetToDefaults = () => {
    setForm(DEFAULTS)
    setSaveLabel('Reset Done')
    timers.current.push(setTimeout(() => setSaveLabel('Save Preferences'), 1500))
  }

  return (
    <div className="flex flex-col w-full max-w-7xl mx-auto pb-space-3xl">
      {/* Header with telemetry meta tags */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-2xl">
        <div>
          <div className="flex items-center gap-space-xs text-secondary mb-space-2xs">
            <span className="material-symbols-outlined text-sm">tune</span>
            <span className="font-label-md text-label-md tracking-wider font-semibold">System Configuration</span>
          </div>
          <h1 className="font-display-sm text-display-sm text-primary tracking-tight">Settings</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mt-space-2xs">
            Manage application preferences, measurement units, and diagnostic defaults.
          </p>
        </div>
        {/* Live Sync Pill & Quick Preset Info */}
        <div className="flex items-center gap-space-sm bg-surface-container-low px-space-md py-space-xs rounded-xl shadow-sm self-start md:self-auto">
          <div className="flex flex-col items-start">
            <span className="font-label-md text-label-md text-on-surface-variant">Active Model Instance</span>
            <span className="font-body-sm text-body-sm font-semibold text-primary">RF-Prod-v1.4</span>
          </div>
          <div className="h-6 w-px bg-surface-variant mx-space-2xs"></div>
          <div className="flex items-center gap-space-2xs text-secondary font-label-md text-label-md font-semibold">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
            Synced (UTC+05:30)
          </div>
        </div>
      </div>
      {/* Main Settings Asymmetric Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
        {/* Left Navigation Rail / Section Jump */}
        <div className="lg:col-span-3 flex flex-col gap-space-xs sticky top-20">
          <nav className="bg-surface-container-lowest p-space-xs rounded-xl shadow-sm flex flex-row lg:flex-col overflow-x-auto gap-space-2xs">
            {NAV.map((item) => (
              <button
                key={item.id}
                className={`${NAV_BASE} ${activeNav === item.id ? NAV_ACTIVE : NAV_INACTIVE}`}
                onClick={() => scrollToSection(item.id)}
              >
                <span className="material-symbols-outlined text-sm">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          {/* Soil / Field Telemetry Mini-card */}
          <div className="hidden lg:flex flex-col bg-surface-container-low p-space-md rounded-xl mt-space-md">
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-semibold">Telemetry Feed Status</span>
            <div className="mt-space-xs flex items-center justify-between">
              <span className="font-body-sm text-body-sm text-on-surface">Sub-meter Mesh</span>
              <span className="px-space-xs py-space-3xs rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-md text-label-md font-semibold">Optimal</span>
            </div>
            <div className="mt-space-2xs flex items-center justify-between">
              <span className="font-body-sm text-body-sm text-on-surface">Agri-Cloud Ingestion</span>
              <span className="font-label-md text-label-md text-secondary font-semibold">99.94%</span>
            </div>
          </div>
        </div>
        {/* Right Configuration Stack */}
        <div className="lg:col-span-9 flex flex-col gap-space-xl">
          {/* Section 1: User Profile */}
          <section className="bg-surface-container-lowest p-space-lg lg:p-space-xl rounded-xl shadow-sm transition-all" id="profile-section">
            <div className="flex items-center justify-between pb-space-md mb-space-lg">
              <div>
                <span className="font-label-md text-label-md text-secondary uppercase font-semibold">Section 01</span>
                <h2 className="font-headline-sm text-headline-sm text-primary">Identity &amp; Organization</h2>
              </div>
              <span className="inline-flex items-center gap-space-2xs px-space-sm py-space-2xs rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md">
                <span className="material-symbols-outlined text-xs text-secondary">verified_user</span>
                Verified Seat
              </span>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-space-lg bg-surface-container-low p-space-md sm:p-space-lg rounded-xl">
              <div className="relative shrink-0">
                <img alt="Dr. Sarah Chen" className="w-24 h-24 rounded-xl object-cover shadow-sm ring-4 ring-surface-container-lowest" src={AVATAR_SRC} />
                <div className="absolute -bottom-1 -right-1 bg-secondary text-on-secondary w-6 h-6 rounded-full flex items-center justify-center shadow-md">
                  <span className="material-symbols-outlined text-xs">biotech</span>
                </div>
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-space-xs">
                  <h3 className="font-headline-sm text-headline-sm text-primary">Dr. Sarah Chen</h3>
                  <span className="px-space-xs py-space-3xs rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md font-semibold">
                    Lead Data Scientist
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant font-medium mt-space-3xs">
                  Senior Agronomist / Agricultural Data Scientist
                </p>
                <div className="flex flex-wrap items-center gap-x-space-md gap-y-space-2xs mt-space-xs text-on-surface-variant font-body-sm text-body-sm">
                  <span className="inline-flex items-center gap-space-2xs">
                    <span className="material-symbols-outlined text-xs text-secondary">mail</span>
                    sarah.chen@agrivision.ai
                  </span>
                  <span className="inline-flex items-center gap-space-2xs">
                    <span className="material-symbols-outlined text-xs text-secondary">corporate_fare</span>
                    Agronomic Research &amp; Advisory Group
                  </span>
                </div>
              </div>
            </div>
            {/* Read-only Prototype Callout */}
            <div className="mt-space-md flex items-start gap-space-sm bg-surface-container p-space-md rounded-lg">
              <span className="material-symbols-outlined text-secondary shrink-0 mt-0.5">info</span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                <strong className="font-semibold text-on-surface">Prototype Environment Notice:</strong> Authentication and user access controls will be managed via OAuth2 in future releases. Single Sign-On (SSO) and multi-factor hardware keys remain locked to read-only mode for this research build.
              </p>
            </div>
          </section>
          {/* Section 2: Regional Defaults */}
          <section className="bg-surface-container-lowest p-space-lg lg:p-space-xl rounded-xl shadow-sm" id="regional-section">
            <div className="pb-space-md mb-space-lg">
              <span className="font-label-md text-label-md text-secondary uppercase font-semibold">Section 02</span>
              <h2 className="font-headline-sm text-headline-sm text-primary">Preferences &amp; Regional Defaults</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-3xs">
                Preset the spatial and phenological initialization criteria for quick model forecasting.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
              {/* State Selector */}
              <div className="flex flex-col gap-space-2xs">
                <label className="font-label-md text-label-md font-semibold text-on-surface flex items-center gap-space-2xs" htmlFor="default-state">
                  <span className="material-symbols-outlined text-xs text-secondary">map</span>
                  Default State / Region
                </label>
                <div className="relative">
                  <select className="w-full bg-surface-container-low px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface appearance-none focus:outline-none focus:bg-surface-container-lowest shadow-sm pr-10 cursor-pointer" id="default-state" value={form.state} onChange={(e) => setField('state', e.target.value)}>
                    <option value="maharashtra">Maharashtra</option>
                    <option value="punjab">Punjab</option>
                    <option value="karnataka">Karnataka</option>
                    <option value="madhya-pradesh">Madhya Pradesh</option>
                    <option value="uttar-pradesh">Uttar Pradesh</option>
                    <option value="tamil-nadu">Tamil Nadu</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface-variant">Zone: Western Peninsular Plateau</span>
              </div>
              {/* Crop Selector */}
              <div className="flex flex-col gap-space-2xs">
                <label className="font-label-md text-label-md font-semibold text-on-surface flex items-center gap-space-2xs" htmlFor="default-crop">
                  <span className="material-symbols-outlined text-xs text-secondary">grass</span>
                  Default Crop Specimen
                </label>
                <div className="relative">
                  <select className="w-full bg-surface-container-low px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface appearance-none focus:outline-none focus:bg-surface-container-lowest shadow-sm pr-10 cursor-pointer" id="default-crop" value={form.crop} onChange={(e) => setField('crop', e.target.value)}>
                    <option value="rice">Rice (Oryza sativa)</option>
                    <option value="wheat">Wheat (Triticum aestivum)</option>
                    <option value="cotton">Cotton (Gossypium hirsutum)</option>
                    <option value="sugarcane">Sugarcane (Saccharum officinarum)</option>
                    <option value="maize">Maize (Zea mays)</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface-variant">High-water transpiration cultivar</span>
              </div>
              {/* Season Selector */}
              <div className="flex flex-col gap-space-2xs">
                <label className="font-label-md text-label-md font-semibold text-on-surface flex items-center gap-space-2xs" htmlFor="default-season">
                  <span className="material-symbols-outlined text-xs text-secondary">calendar_month</span>
                  Default Season
                </label>
                <div className="relative">
                  <select className="w-full bg-surface-container-low px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface appearance-none focus:outline-none focus:bg-surface-container-lowest shadow-sm pr-10 cursor-pointer" id="default-season" value={form.season} onChange={(e) => setField('season', e.target.value)}>
                    <option value="kharif">Kharif (Monsoon Cycle)</option>
                    <option value="rabi">Rabi (Winter Cycle)</option>
                    <option value="zaid">Zaid (Summer Cycle)</option>
                    <option value="annual">Whole Year Continuous</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface-variant">Sowing: Jun–Jul | Harvest: Sep–Oct</span>
              </div>
            </div>
          </section>
          {/* Section 3: Units & Metrics */}
          <section className="bg-surface-container-lowest p-space-lg lg:p-space-xl rounded-xl shadow-sm" id="units-section">
            <div className="pb-space-md mb-space-lg">
              <span className="font-label-md text-label-md text-secondary uppercase font-semibold">Section 03</span>
              <h2 className="font-headline-sm text-headline-sm text-primary">Units &amp; Measurement Standards</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-3xs">
                Set mathematical scales for predictive yields, chemical application metrics, and weather sensors.
              </p>
            </div>
            <div className="flex flex-col gap-space-lg">
              {/* Crop Yield Unit Radio Selection */}
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md font-semibold text-on-surface">
                  Crop Yield Normalization Unit
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-space-sm">
                  <label className="flex items-center gap-space-sm p-space-md bg-surface-container-low rounded-lg cursor-pointer hover:bg-surface-container transition-colors group">
                    <input className="w-4 h-4 text-secondary accent-primary focus:ring-secondary" name="yield_unit" type="radio" value="t/ha" checked={form.yieldUnit === 't/ha'} onChange={(e) => setField('yieldUnit', e.target.value)} />
                    <div className="flex flex-col">
                      <span className="font-body-md text-body-md font-semibold text-on-surface">Metric Tonnes / ha</span>
                      <span className="font-label-md text-label-md text-on-surface-variant">t/ha (Standard FAO Index)</span>
                    </div>
                  </label>
                  <label className="flex items-center gap-space-sm p-space-md bg-surface-container-low rounded-lg cursor-pointer hover:bg-surface-container transition-colors group">
                    <input className="w-4 h-4 text-secondary accent-primary focus:ring-secondary" name="yield_unit" type="radio" value="kg/ha" checked={form.yieldUnit === 'kg/ha'} onChange={(e) => setField('yieldUnit', e.target.value)} />
                    <div className="flex flex-col">
                      <span className="font-body-md text-body-md font-semibold text-on-surface">Kilograms / ha</span>
                      <span className="font-label-md text-label-md text-on-surface-variant">kg/ha (Microplot precision)</span>
                    </div>
                  </label>
                  <label className="flex items-center gap-space-sm p-space-md bg-surface-container-low rounded-lg cursor-pointer hover:bg-surface-container transition-colors group">
                    <input className="w-4 h-4 text-secondary accent-primary focus:ring-secondary" name="yield_unit" type="radio" value="q/ac" checked={form.yieldUnit === 'q/ac'} onChange={(e) => setField('yieldUnit', e.target.value)} />
                    <div className="flex flex-col">
                      <span className="font-body-md text-body-md font-semibold text-on-surface">Quintals / Acre</span>
                      <span className="font-label-md text-label-md text-on-surface-variant">q/ac (Regional commerce)</span>
                    </div>
                  </label>
                </div>
              </div>
              {/* Secondary Metric Tiles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs">
                {/* NPK Units */}
                <div className="p-space-md bg-surface-container-low rounded-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-label-md text-label-md font-semibold text-on-surface-variant">Fertilizer Nutrients (N, P, K)</span>
                      <span className="material-symbols-outlined text-secondary text-sm">science</span>
                    </div>
                    <div className="mt-space-xs font-headline-sm text-headline-sm text-primary">kg/ha</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-3xs">Kilograms per hectare</p>
                  </div>
                  <span className="inline-block mt-space-sm text-secondary font-label-md text-label-md font-semibold">Active Calibrated Default</span>
                </div>
                {/* Temperature Scale */}
                <div className="p-space-md bg-surface-container-low rounded-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-label-md text-label-md font-semibold text-on-surface-variant">Atmospheric Temperature</span>
                      <span className="material-symbols-outlined text-secondary text-sm">thermostat</span>
                    </div>
                    <div className="mt-space-xs font-headline-sm text-headline-sm text-primary">Celsius (°C)</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-3xs">WMO Surface Station standard</p>
                  </div>
                  <span className="inline-block mt-space-sm text-secondary font-label-md text-label-md font-semibold">Locked to Metric SI</span>
                </div>
                {/* Rainfall Scale */}
                <div className="p-space-md bg-surface-container-low rounded-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-label-md text-label-md font-semibold text-on-surface-variant">Pluviometric Precipitation</span>
                      <span className="material-symbols-outlined text-secondary text-sm">water_drop</span>
                    </div>
                    <div className="mt-space-xs font-headline-sm text-headline-sm text-primary">Millimeters (mm)</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-3xs">Cumulative seasonal depth</p>
                  </div>
                  <span className="inline-block mt-space-sm text-secondary font-label-md text-label-md font-semibold">Sensor Array Aligned</span>
                </div>
              </div>
            </div>
          </section>
          {/* Section 4: Model Inference Defaults */}
          <section className="bg-surface-container-lowest p-space-lg lg:p-space-xl rounded-xl shadow-sm" id="inference-section">
            <div className="pb-space-md mb-space-lg">
              <span className="font-label-md text-label-md text-secondary uppercase font-semibold">Section 04</span>
              <h2 className="font-headline-sm text-headline-sm text-primary">Machine Learning Inference Engine</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-3xs">
                Model weights, architecture targets, and dataset partitioning parameters.
              </p>
            </div>
            <div className="flex flex-col gap-space-md">
              {/* Active Regressor Spec Card */}
              <div className="p-space-md bg-surface-container-low rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
                <div className="flex items-start gap-space-md">
                  <div className="w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-lg">account_tree</span>
                  </div>
                  <div>
                    <span className="font-label-md text-label-md text-on-surface-variant font-semibold uppercase">Active Regressor Architecture</span>
                    <h3 className="font-body-lg text-body-lg font-semibold text-primary">Random Forest Regressor (v1.4 - 300 Estimators)</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Ensemble bagging regressor with Gini impurity feature importance</p>
                  </div>
                </div>
                <span className="px-space-sm py-space-xs rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md font-semibold self-start sm:self-auto">
                  R² Score: 0.854
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                {/* Training Partitioning */}
                <div className="p-space-md bg-surface-container-low rounded-lg flex flex-col gap-space-2xs">
                  <div className="flex items-center gap-space-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-sm">history_toggle_off</span>
                    <span className="font-label-md text-label-md font-semibold">Fallback Dataset Partitioning</span>
                  </div>
                  <div className="font-body-md text-body-md font-semibold text-primary">
                    1997–2018 Training / 2019 Validation
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Temporal holdout split isolating climactic variability to prevent cross-epoch leakage.
                  </p>
                </div>
                {/* API Target */}
                <div className="p-space-md bg-surface-container-low rounded-lg flex flex-col gap-space-2xs">
                  <div className="flex items-center gap-space-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-sm">hub</span>
                    <span className="font-label-md text-label-md font-semibold">API Endpoint Target</span>
                  </div>
                  <div className="font-body-md text-body-md font-semibold text-primary flex items-center gap-space-xs">
                    <span>FastAPI Production Cluster (/predict)</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    gRPC / HTTP2 low-latency inference endpoint running on NVIDIA Triton clusters.
                  </p>
                </div>
              </div>
            </div>
          </section>
          {/* Section 5: Notifications & Webhooks */}
          <section className="bg-surface-container-lowest p-space-lg lg:p-space-xl rounded-xl shadow-sm" id="notifications-section">
            <div className="pb-space-md mb-space-lg">
              <span className="font-label-md text-label-md text-secondary uppercase font-semibold">Section 05</span>
              <h2 className="font-headline-sm text-headline-sm text-primary">Automated Intelligence Notifications</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-3xs">
                Threshold warnings, seasonal recalculations, and ministerial agronomic updates.
              </p>
            </div>
            <div className="flex flex-col gap-space-md">
              {/* Item 1 */}
              <div className="flex items-center justify-between p-space-md bg-surface-container-low rounded-lg">
                <div className="flex items-start gap-space-md pr-space-md">
                  <span className="material-symbols-outlined text-secondary mt-0.5">model_training</span>
                  <div>
                    <h3 className="font-body-md text-body-md font-semibold text-primary">Seasonal data model retrain alerts</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Notify via telemetry push when newer crop-yield regression weights become available.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input checked={form.retrain} onChange={(e) => setField('retrain', e.target.checked)} className="sr-only peer" type="checkbox" />
                  <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-surface peer-checked:bg-secondary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
              </div>
              {/* Item 2 */}
              <div className="flex items-center justify-between p-space-md bg-surface-container-low rounded-lg">
                <div className="flex items-start gap-space-md pr-space-md">
                  <span className="material-symbols-outlined text-secondary mt-0.5">warning_amber</span>
                  <div>
                    <h3 className="font-body-md text-body-md font-semibold text-primary">Outlier yield deviation notifications</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Immediate alert when field sensory readings deviate &gt;20% from historical moving average.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input checked={form.outliers} onChange={(e) => setField('outliers', e.target.checked)} className="sr-only peer" type="checkbox" />
                  <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-surface peer-checked:bg-secondary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
              </div>
              {/* Item 3 */}
              <div className="flex items-center justify-between p-space-md bg-surface-container-low rounded-lg">
                <div className="flex items-start gap-space-md pr-space-md">
                  <span className="material-symbols-outlined text-secondary mt-0.5">cloud_sync</span>
                  <div>
                    <h3 className="font-body-md text-body-md font-semibold text-primary">Dataset updates from Ministry of Agriculture</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Stream newly published rainfall, MSP, and acreage gazette bulletins straight into feature space.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input checked={form.ministry} onChange={(e) => setField('ministry', e.target.checked)} className="sr-only peer" type="checkbox" />
                  <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-surface peer-checked:bg-secondary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
              </div>
            </div>
          </section>
          {/* Bottom Save Dock */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm">
            <div className="flex items-center gap-space-xs text-on-surface-variant">
              <span className="material-symbols-outlined text-sm">schedule</span>
              <span className="font-body-sm text-body-sm">{lastSaved}</span>
            </div>
            <div className="flex items-center gap-space-sm w-full sm:w-auto">
              <button className="w-full sm:w-auto px-space-lg py-2.5 rounded-lg bg-surface-container text-on-surface font-body-md text-body-md font-medium hover:bg-surface-container-high transition-colors text-center" type="button" onClick={resetToDefaults}>
                Discard Changes
              </button>
              <button
                className={`w-full sm:w-auto px-space-xl py-2.5 rounded-lg text-on-primary font-body-md text-body-md font-semibold transition-all shadow-sm flex items-center justify-center gap-space-xs group ${
                  saved ? 'bg-secondary' : 'bg-primary hover:bg-primary-container'
                } ${saving ? 'opacity-80' : ''}`}
                type="button"
                disabled={saving}
                onClick={handleSavePreferences}
              >
                <span className="material-symbols-outlined text-sm transition-transform group-hover:scale-110">save</span>
                <span>{saveLabel}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

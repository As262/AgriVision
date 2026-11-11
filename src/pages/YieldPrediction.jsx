import { useState, useRef } from 'react'
import { BUTTON_ICON, BUTTON_PRIMARY, BUTTON_SECONDARY, BUTTON_TEXT } from '../components/buttonStyles.js'

const FIELD_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBOLph4a98lpB4uwZqSnv41FSehM5zNmfpaZU7XtLW4NJ7NQUUKSlARFrZfnIBrULNOqwfqN1VjFb9C1rEIXKCS-4C8awNCwe7AfTEuMaXgtLw3HMZChCNSLHG-_U2v7pnJA3OekKddCSLXMLkS64fcKobHzD_mZaY7ATMormEic66KeFPvt3LEacINFbs_ZAz9JlMQJBIZ7aHZdBv5X1CnlKAw8K1NnpGyymlXSBdjhtd5Ju6aEGUIzg'

const DEFAULTS = {
  crop: 'Rice',
  state: 'Maharashtra',
  season: 'Kharif',
  year: '2024',
  n: '140',
  p: '45',
  k: '50',
  ph: '6.5',
  temp: '27.5',
  rain: '1150',
  humidity: '78',
}
// Literal initial progress widths from the Stitch export (hand-set, static first paint).
const DEFAULT_PROGRESS = { n: '45%', p: '32%', k: '28%' }

const cropStatus = (crop) => (crop === 'Rice' ? 'C3 Photosynthetic Profile' : 'C3 Cereal Grass Profile')

export default function YieldPrediction() {
  const [form, setForm] = useState(DEFAULTS)
  const [progress, setProgress] = useState(DEFAULT_PROGRESS)
  const [resultState, setResultState] = useState('idle') // idle | loading | computed
  const [predictedYield, setPredictedYield] = useState('3.84')
  const [toast, setToast] = useState({ msg: 'Sample telemetry preset applied successfully.', visible: false })
  const toastTimer = useRef(null)

  const showToast = (message) => {
    setToast({ msg: message, visible: true })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3000)
  }

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const applyPreset = () => {
    setForm({
      crop: 'Rice', state: 'Maharashtra', season: 'Kharif', year: '2024',
      n: '140', p: '45', k: '50', ph: '6.5', temp: '27.5', rain: '1150', humidity: '78',
    })
    setProgress({
      n: Math.min(100, (140 / 300) * 100) + '%',
      p: Math.min(100, (45 / 150) * 100) + '%',
      k: Math.min(100, (50 / 200) * 100) + '%',
    })
    showToast('Sample preset loaded: Rice (Kharif) in Maharashtra')
  }

  const resetForm = () => {
    setForm(DEFAULTS)
    setProgress(DEFAULT_PROGRESS)
    showToast('Form inputs cleared to baseline')
  }

  const onCropChange = (e) => {
    const val = e.target.value
    setForm((f) => ({ ...f, crop: val, season: val === 'Wheat' ? 'Rabi' : 'Kharif' }))
  }

  const onNutrient = (key, divisor, value) => {
    setField(key, value)
    const pct = Math.min(100, (parseFloat(value) / divisor) * 100) || 0
    setProgress((pr) => ({ ...pr, [key]: pct + '%' }))
  }

  const triggerPrediction = () => {
    setResultState('loading')
    setTimeout(() => {
      const baseYield = form.crop === 'Rice' ? 3.4 : 4.1
      const n = parseFloat(form.n) || 120
      const rain = parseFloat(form.rain) || 1000
      const delta = (n - 100) * 0.003 + (rain - 900) * 0.0006
      const estimated = Math.max(1.8, Math.min(6.5, baseYield + delta)).toFixed(2)
      setPredictedYield(estimated)
      setResultState('computed')
      showToast(`Inference concluded: ${estimated} t/ha estimated`)
    }, 950)
  }

  return (
    <div className="flex flex-col w-full pb-space-3xl">
      {/* Dynamic Notification / Toast Layer */}
      <div
        className={`fixed top-20 right-6 z-50 transform transition-all duration-300 flex items-center gap-space-sm px-space-md py-space-sm rounded-xl bg-primary text-on-primary shadow-xl ${
          toast.visible ? '' : 'translate-y-[-20px] opacity-0 pointer-events-none'
        }`}
      >
        <span className="material-symbols-outlined text-secondary-fixed text-lg">check_circle</span>
        <span className="font-body-sm text-body-sm font-medium">{toast.msg}</span>
      </div>
      {/* Page Header Area */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md mb-space-xl">
        <div className="flex flex-col gap-space-2xs max-w-2xl">
          <div className="flex items-center gap-space-xs mb-space-3xs">
            <span className="inline-flex items-center gap-space-3xs px-space-xs py-space-3xs rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
              Random Forest Regression • 11 Input Features
            </span>
            <span className="inline-flex items-center px-space-xs py-space-3xs rounded-full bg-surface-container font-label-md text-label-md text-on-surface-variant">
              Model ID: RFR-v4.2-IND
            </span>
          </div>
          <h1 className="font-display-sm text-display-sm text-primary tracking-tight">Predict Crop Yield</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Enter crop, soil and weather information to estimate expected yield with high-dimensional statistical confidence intervals.
          </p>
        </div>
        {/* Quick Preset CTA Top Right */}
        <div className="flex items-center gap-space-xs shrink-0">
          <button
            className={`group inline-flex items-center gap-space-xs ${BUTTON_SECONDARY}`}
            type="button"
            onClick={applyPreset}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-secondary group-hover:rotate-12 transition-transform text-base">auto_fix_high</span>
            <span>Fill Sample Data <span className="text-on-surface-variant font-medium">(Rice / Kharif)</span></span>
          </button>
          <button
            aria-label="View feature weights and correlation documentation"
            className={BUTTON_ICON}
            title="View Feature Weights &amp; Correlation Documentation"
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-base">help_outline</span>
          </button>
        </div>
      </div>
      {/* Main Grid Layout: Form (8-Col) + Context Panel (4-Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* Core Form Column (8-Col) */}
        <div className="lg:col-span-8 flex flex-col gap-space-lg">
          <form
            className="flex flex-col gap-space-lg"
            onSubmit={(e) => {
              e.preventDefault()
              triggerPrediction()
            }}
          >
            {/* SECTION 1: Crop & Location */}
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm transition-all">
              <div className="flex items-center justify-between pb-space-sm mb-space-md bg-surface-container-low -mx-space-lg -mt-space-lg px-space-lg pt-space-md rounded-t-xl">
                <div className="flex items-center gap-space-sm">
                  <span className="w-7 h-7 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-metric-num text-base">01</span>
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-primary">Crop &amp; Geographic Demographics</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Macro spatial indicators and planting timeline</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-secondary">explore</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
                {/* Crop Select */}
                <div className="flex flex-col gap-space-2xs">
                  <label className="flex items-center justify-between font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="cropSelect">
                    <span>Crop Specimen <span className="text-error">*</span></span>
                  </label>
                  <div className="relative">
                    <select
                      className="w-full h-11 pl-space-sm pr-space-lg rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container appearance-none transition-colors"
                      id="cropSelect"
                      required
                      value={form.crop}
                      onChange={onCropChange}
                    >
                      <option value="Rice">Rice (Oryza sativa)</option>
                      <option value="Wheat">Wheat (Triticum aestivum)</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-space-xs top-3 text-on-surface-variant pointer-events-none text-base">expand_more</span>
                  </div>
                  <div className="flex items-center gap-space-3xs mt-space-3xs text-secondary font-label-md text-label-md">
                    <span className="material-symbols-outlined text-xs">eco</span>
                    <span>{cropStatus(form.crop)}</span>
                  </div>
                </div>
                {/* State Select */}
                <div className="flex flex-col gap-space-2xs">
                  <label className="flex items-center justify-between font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="stateSelect">
                    <span>State / Region <span className="text-error">*</span></span>
                  </label>
                  <div className="relative">
                    <select
                      className="w-full h-11 pl-space-sm pr-space-lg rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container appearance-none transition-colors"
                      id="stateSelect"
                      required
                      value={form.state}
                      onChange={(e) => setField('state', e.target.value)}
                    >
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Punjab">Punjab</option>
                      <option value="Uttar Pradesh">Uttar Pradesh</option>
                      <option value="Haryana">Haryana</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Madhya Pradesh">Madhya Pradesh</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="West Bengal">West Bengal</option>
                      <option value="Gujarat">Gujarat</option>
                      <option value="Rajasthan">Rajasthan</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-space-xs top-3 text-on-surface-variant pointer-events-none text-base">expand_more</span>
                  </div>
                  <span className="text-on-surface-variant font-label-md text-label-md mt-space-3xs">Zone: Central Plateau &amp; Hills</span>
                </div>
                {/* Season Select */}
                <div className="flex flex-col gap-space-2xs">
                   <label className="flex items-center justify-between font-label-md text-label-md text-on-surface-variant tracking-wider" htmlFor="seasonSelect">
                    <span>Cultivation Cycle <span className="text-error">*</span></span>
                  </label>
                  <div className="relative">
                    <select
                      className="w-full h-11 pl-space-sm pr-space-lg rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container appearance-none transition-colors"
                      id="seasonSelect"
                      required
                      value={form.season}
                      onChange={(e) => setField('season', e.target.value)}
                    >
                      <option value="Kharif">Kharif (Monsoon)</option>
                      <option value="Rabi">Rabi (Winter/Spring)</option>
                      <option value="Summer">Summer (Zaid)</option>
                      <option value="Autumn">Autumn</option>
                      <option value="Winter">Winter</option>
                      <option value="Whole Year">Whole Year</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-space-xs top-3 text-on-surface-variant pointer-events-none text-base">expand_more</span>
                  </div>
                  <span className="text-on-surface-variant font-label-md text-label-md mt-space-3xs">Sowing: Jun–Jul • Harvest: Oct–Nov</span>
                </div>
                {/* Target Crop Year */}
                <div className="flex flex-col gap-space-2xs">
                  <label className="flex items-center justify-between font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="yearInput">
                    <span>Crop Year <span className="text-error">*</span></span>
                    <span className="material-symbols-outlined text-xs cursor-help text-on-surface-variant" title="Target agricultural crop year for weather normalization index">info</span>
                  </label>
                  <div className="relative">
                    <input
                      className="w-full h-11 px-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                      id="yearInput"
                      max="2030"
                      min="1997"
                      placeholder="e.g. 2024"
                      required
                      type="number"
                      value={form.year}
                      onChange={(e) => setField('year', e.target.value)}
                    />
                    <span className="absolute right-space-sm top-3 font-label-md text-label-md text-on-surface-variant pointer-events-none">AD</span>
                  </div>
                  <span className="text-on-surface-variant font-label-md text-label-md mt-space-3xs">Baseline reference: 2019 test split</span>
                </div>
              </div>
            </div>
            {/* SECTION 2: Soil Conditions */}
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm transition-all">
              <div className="flex items-center justify-between pb-space-sm mb-space-md bg-surface-container-low -mx-space-lg -mt-space-lg px-space-lg pt-space-md rounded-t-xl">
                <div className="flex items-center gap-space-sm">
                  <span className="w-7 h-7 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-metric-num text-base">02</span>
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-primary">Pedological &amp; Soil Chemistry</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">State-level soil characteristics from agricultural laboratory datasets</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-secondary">science</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
                {/* Nitrogen */}
                <div className="flex flex-col gap-space-2xs">
                  <div className="flex items-center justify-between">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="nitrogenInput">Nitrogen (N) <span className="text-error">*</span></label>
                    <span className="material-symbols-outlined text-xs cursor-help text-on-surface-variant" title="Available nitrogen content in soil determined via alkaline permanganate method">help_outline</span>
                  </div>
                  <div className="relative">
                    <input
                      className="w-full h-11 pl-space-sm pr-16 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                      id="nitrogenInput"
                      max="600"
                      min="0"
                      placeholder="e.g. 140"
                      required
                      step="1"
                      type="number"
                      value={form.n}
                      onChange={(e) => onNutrient('n', 300, e.target.value)}
                    />
                    <span className="absolute right-2 top-2 px-space-xs py-space-3xs rounded bg-surface text-on-surface-variant font-label-md text-label-md uppercase pointer-events-none">kg/ha</span>
                  </div>
                  <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden mt-space-3xs">
                    <div className="bg-secondary h-full transition-all duration-300" style={{ width: progress.n }}></div>
                  </div>
                </div>
                {/* Phosphorus */}
                <div className="flex flex-col gap-space-2xs">
                  <div className="flex items-center justify-between">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="phosphorusInput">Phosphorus (P) <span className="text-error">*</span></label>
                    <span className="material-symbols-outlined text-xs cursor-help text-on-surface-variant" title="Available P2O5 estimated using Olsen's extracting reagent">help_outline</span>
                  </div>
                  <div className="relative">
                    <input
                      className="w-full h-11 pl-space-sm pr-16 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                      id="phosphorusInput"
                      max="250"
                      min="0"
                      placeholder="e.g. 45"
                      required
                      step="1"
                      type="number"
                      value={form.p}
                      onChange={(e) => onNutrient('p', 150, e.target.value)}
                    />
                    <span className="absolute right-2 top-2 px-space-xs py-space-3xs rounded bg-surface text-on-surface-variant font-label-md text-label-md uppercase pointer-events-none">kg/ha</span>
                  </div>
                  <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden mt-space-3xs">
                    <div className="bg-secondary h-full transition-all duration-300" style={{ width: progress.p }}></div>
                  </div>
                </div>
                {/* Potassium */}
                <div className="flex flex-col gap-space-2xs">
                  <div className="flex items-center justify-between">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="potassiumInput">Potassium (K) <span className="text-error">*</span></label>
                    <span className="material-symbols-outlined text-xs cursor-help text-on-surface-variant" title="Exchangeable potassium quantified through neutral 1N ammonium acetate">help_outline</span>
                  </div>
                  <div className="relative">
                    <input
                      className="w-full h-11 pl-space-sm pr-16 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                      id="potassiumInput"
                      max="500"
                      min="0"
                      placeholder="e.g. 50"
                      required
                      step="1"
                      type="number"
                      value={form.k}
                      onChange={(e) => onNutrient('k', 200, e.target.value)}
                    />
                    <span className="absolute right-2 top-2 px-space-xs py-space-3xs rounded bg-surface text-on-surface-variant font-label-md text-label-md uppercase pointer-events-none">kg/ha</span>
                  </div>
                  <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden mt-space-3xs">
                    <div className="bg-secondary h-full transition-all duration-300" style={{ width: progress.k }}></div>
                  </div>
                </div>
                {/* Soil pH */}
                <div className="flex flex-col gap-space-2xs">
                  <div className="flex items-center justify-between">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="phInput">Soil pH <span className="text-error">*</span></label>
                    <span className="material-symbols-outlined text-xs cursor-help text-on-surface-variant" title="Soil reaction in 1:2.5 soil-water suspension">help_outline</span>
                  </div>
                  <div className="relative">
                    <input
                      className="w-full h-11 pl-space-sm pr-14 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                      id="phInput"
                      max="11.0"
                      min="3.0"
                      placeholder="e.g. 6.5"
                      required
                      step="0.1"
                      type="number"
                      value={form.ph}
                      onChange={(e) => setField('ph', e.target.value)}
                    />
                    <span className="absolute right-2 top-2 px-space-xs py-space-3xs rounded bg-surface text-on-surface-variant font-label-md text-label-md uppercase pointer-events-none">pH</span>
                  </div>
                  <span className="text-on-surface-variant font-label-md text-label-md mt-space-3xs">Optimal neutral: 6.0–7.5</span>
                </div>
              </div>
            </div>
            {/* SECTION 3: Weather Conditions */}
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm transition-all">
              <div className="flex items-center justify-between pb-space-sm mb-space-md bg-surface-container-low -mx-space-lg -mt-space-lg px-space-lg pt-space-md rounded-t-xl">
                <div className="flex items-center gap-space-sm">
                  <span className="w-7 h-7 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-metric-num text-base">03</span>
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-primary">Meteorological &amp; Climate Regimes</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Annual aggregated regional meteorological telemetry indicators</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-secondary">cloud_sync</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
                {/* Avg Temperature */}
                <div className="flex flex-col gap-space-2xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="tempInput">Average Temperature <span className="text-error">*</span></label>
                  <div className="relative">
                    <input
                      className="w-full h-11 pl-space-sm pr-14 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                      id="tempInput"
                      max="55"
                      min="5"
                      placeholder="e.g. 27.5"
                      required
                      step="0.1"
                      type="number"
                      value={form.temp}
                      onChange={(e) => setField('temp', e.target.value)}
                    />
                    <span className="absolute right-2 top-2 px-space-xs py-space-3xs rounded bg-surface text-on-surface-variant font-label-md text-label-md uppercase pointer-events-none">°C</span>
                  </div>
                  <span className="text-on-surface-variant font-label-md text-label-md mt-space-3xs">Mean growing seasonal range</span>
                </div>
                {/* Rainfall */}
                <div className="flex flex-col gap-space-2xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="rainInput">Total Rainfall <span className="text-error">*</span></label>
                  <div className="relative">
                    <input
                      className="w-full h-11 pl-space-sm pr-14 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                      id="rainInput"
                      max="6000"
                      min="0"
                      placeholder="e.g. 1150"
                      required
                      step="1"
                      type="number"
                      value={form.rain}
                      onChange={(e) => setField('rain', e.target.value)}
                    />
                    <span className="absolute right-2 top-2 px-space-xs py-space-3xs rounded bg-surface text-on-surface-variant font-label-md text-label-md uppercase pointer-events-none">mm</span>
                  </div>
                  <span className="text-on-surface-variant font-label-md text-label-md mt-space-3xs">Accumulated precipitation</span>
                </div>
                {/* Avg Humidity */}
                <div className="flex flex-col gap-space-2xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="humidityInput">Average Humidity <span className="text-error">*</span></label>
                  <div className="relative">
                    <input
                      className="w-full h-11 pl-space-sm pr-14 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                      id="humidityInput"
                      max="100"
                      min="10"
                      placeholder="e.g. 78"
                      required
                      step="1"
                      type="number"
                      value={form.humidity}
                      onChange={(e) => setField('humidity', e.target.value)}
                    />
                    <span className="absolute right-2 top-2 px-space-xs py-space-3xs rounded bg-surface text-on-surface-variant font-label-md text-label-md uppercase pointer-events-none">%</span>
                  </div>
                  <span className="text-on-surface-variant font-label-md text-label-md mt-space-3xs">Mean relative atmospheric vapor</span>
                </div>
              </div>
            </div>
            {/* Sticky / Grounded Action Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-lowest shadow-sm">
              <div className="flex items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-secondary text-base">verified_user</span>
                <span>All 11 agronomic features validated</span>
              </div>
              <div className="flex flex-wrap items-center gap-space-sm">
                 <button className={`inline-flex items-center ${BUTTON_SECONDARY}`} type="button" onClick={resetForm}>
                  Reset Form
                </button>
                 <button className={`hidden sm:inline-flex items-center ${BUTTON_SECONDARY}`} type="button" onClick={applyPreset}>
                  Fill Sample (Rice)
                </button>
                 <button className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-space-xs ${BUTTON_PRIMARY}`} type="submit" disabled={resultState === 'loading'}>
                   <span aria-hidden="true" className="material-symbols-outlined text-secondary-fixed text-lg">bolt</span>
                  <span>Predict Yield</span>
                </button>
              </div>
            </div>
            {/* Inline Developer / API Contract Spec */}
            <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
              <div className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
                <span className="material-symbols-outlined text-base">terminal</span>
                <span className="font-semibold text-primary">POST /predict payload:</span>
                 <code className="px-space-2xs py-space-3xs rounded bg-surface font-mono text-label-md text-on-surface truncate max-w-xs sm:max-w-md lg:max-w-xl">
                  {'{ crop, state, season, year, N, P, K, pH, avg_temp_c, total_rainfall_mm, avg_humidity_percent }'}
                </code>
              </div>
              <span className="font-label-md text-label-md text-secondary font-semibold shrink-0">Latency: ~28ms</span>
            </div>
          </form>
        </div>
        {/* Live Telemetry & Result Panel (4-Col) */}
        <div className="lg:col-span-4 flex flex-col gap-space-lg">
          {/* Prediction State Container */}
          <div className="relative bg-surface-container-lowest rounded-xl p-space-lg shadow-sm overflow-hidden min-h-[380px] flex flex-col justify-between">
            {/* Idle State (Initial) */}
            <div className={`${resultState === 'idle' ? 'flex' : 'hidden'} flex-col items-center justify-center text-center my-auto py-space-xl`}>
              <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center text-secondary mb-space-md">
                 <span className="material-symbols-outlined text-2xl">psychology</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-space-2xs">Model Standby</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-xs mb-space-md">
                Execute the prediction engine to synthesize multi-variable soil analysis and weather vectors.
              </p>
               <button className={BUTTON_TEXT} type="button" onClick={triggerPrediction}>
                <span>Run quick simulation</span>
                <span aria-hidden="true" className="material-symbols-outlined text-xs">arrow_forward</span>
              </button>
            </div>
            {/* Computing / Loading State */}
            <div className={`${resultState === 'loading' ? 'flex' : 'hidden'} flex-col items-center justify-center text-center my-auto py-space-xl`}>
              <div className="relative w-20 h-20 mb-space-md flex items-center justify-center">
                {/* Animated circular telemetry ring */}
                <svg className="animate-spin w-full h-full text-secondary-container" viewBox="0 0 100 100">
                  <circle className="opacity-25" cx="50" cy="50" fill="none" r="42" stroke="currentColor" strokeWidth="8"></circle>
                  <circle className="text-primary" cx="50" cy="50" fill="none" r="42" stroke="currentColor" strokeDasharray="260" strokeDashoffset="180" strokeLinecap="round" strokeWidth="8"></circle>
                </svg>
               <span className="material-symbols-outlined absolute text-secondary text-2xl animate-pulse">grain</span>
              </div>
              <h4 className="font-headline-sm text-headline-sm text-primary mb-space-3xs">Analyzing Agricultural Matrix...</h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Processing 100 Decision Trees via RFR engine</p>
              <div className="mt-space-md flex items-center gap-space-2xs px-space-sm py-space-3xs rounded-full bg-surface-container font-label-md text-label-md text-primary">
                <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
                <span>Evaluating feature nodes: 2,450 branches</span>
              </div>
            </div>
            {/* Computed Result View */}
            <div className={`${resultState === 'computed' ? 'flex' : 'hidden'} flex-col gap-space-md`}>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-space-3xs px-space-xs py-space-3xs rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Estimation Ready
                </span>
                <span className="font-label-md text-label-md text-on-surface-variant">Confidence: 94.2%</span>
              </div>
              <div className="bg-primary text-on-primary rounded-xl p-space-md relative overflow-hidden">
                <div className="relative z-10">
                  <span className="font-label-md text-label-md text-on-primary-container uppercase tracking-wider">Predicted Crop Yield</span>
                  <div className="flex items-baseline gap-space-2xs mt-space-2xs">
                    <span className="font-display-lg text-display-lg font-bold tracking-tight">{predictedYield}</span>
                    <span className="font-headline-sm text-headline-sm text-secondary-fixed">Tonnes / Hectare</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-primary-container mt-space-2xs">
                    Expected range: <strong className="text-on-primary">3.62 – 4.08 t/ha</strong> (95% CI)
                  </p>
                </div>
                {/* Decorative leaf/tree watermark */}
                <span className="material-symbols-outlined absolute -right-4 -bottom-6 text-8xl text-surface-tint opacity-20 pointer-events-none select-none">energy_savings_leaf</span>
              </div>
              {/* Comparative Benchmarks */}
              <div className="space-y-space-xs">
                <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                  <span>State Benchmark (Maharashtra Rice)</span>
                  <span className="font-semibold text-on-surface">3.10 t/ha</span>
                </div>
                <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                  <span>Model Differential</span>
                  <span className="font-semibold text-secondary flex items-center gap-space-3xs">
                    <span className="material-symbols-outlined text-xs">trending_up</span>
                    +23.8% above avg
                  </span>
                </div>
              </div>
              {/* Feature Influence Mini Breakdown */}
              <div className="pt-space-xs">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider block mb-space-xs">Primary Yield Influencers</span>
                <div className="space-y-space-2xs font-body-sm text-body-sm">
                  <div>
                 <div className="flex justify-between text-label-md mb-1">
                      <span className="text-on-surface">Rainfall &amp; Moisture (42%)</span>
                      <span className="text-secondary font-semibold">Favorable</span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-secondary rounded-full" style={{ width: '84%' }}></div>
                    </div>
                  </div>
                  <div>
                 <div className="flex justify-between text-label-md mb-1">
                      <span className="text-on-surface">Soil Nitrogen Ratio (28%)</span>
                      <span className="text-secondary font-semibold">Optimal</span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-secondary rounded-full" style={{ width: '72%' }}></div>
                    </div>
                  </div>
                  <div>
                 <div className="flex justify-between text-label-md mb-1">
                      <span className="text-on-surface">Growing Season Temp (18%)</span>
                      <span className="text-tertiary-container font-semibold">Mild Stress (+1.2°C)</span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-tertiary-container rounded-full" style={{ width: '58%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Re-simulate CTA */}
              <div className="pt-space-xs flex gap-space-xs">
                 <button className={`inline-flex items-center justify-center w-full ${BUTTON_SECONDARY}`} type="button" onClick={triggerPrediction}>
                  Recompute with current inputs
                </button>
              </div>
            </div>
            {/* Footer Card Note */}
            <div className="pt-space-md mt-space-md border-t-0 bg-surface-container-low -mx-space-lg -mb-space-lg p-space-md flex items-center justify-between text-on-surface-variant font-label-md text-label-md">
              <div className="flex items-center gap-space-3xs">
                <span className="material-symbols-outlined text-xs">database</span>
                <span>Historical baseline: 1997–2018</span>
              </div>
              <span>Validation R²: 0.854</span>
            </div>
          </div>
          {/* Field Context Imagery & GIS Metadata */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
            <div className="relative h-36 rounded-lg overflow-hidden">
              <img className="w-full h-full object-cover" alt="Agricultural rice paddy field in Maharashtra" src={FIELD_IMG} />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent flex items-end p-space-sm">
                <div className="flex items-center justify-between w-full text-on-primary">
                   <span className="font-headline-sm text-body-md font-semibold flex items-center gap-space-3xs">
                     <span className="material-symbols-outlined text-secondary-fixed text-base">satellite_alt</span>
                    Sentinel-2 Crop Mask
                  </span>
                  <span className="px-space-xs py-space-3xs rounded bg-surface-container-lowest/20 backdrop-blur-md font-label-md text-label-md">
                    10m Resolution
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between text-on-surface-variant font-label-md text-label-md px-space-2xs">
              <span>NDVI Index: <strong className="text-primary">0.74 (Healthy)</strong></span>
              <span>Soil Type: <strong className="text-primary">Vertisols (Black)</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

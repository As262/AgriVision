import { Link } from 'react-router-dom'

export default function PredictionResult() {
  return (
    <>
<div className="flex flex-col w-full gap-space-xl">
{/* Page Header & Run Metadata */}
<section className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
<div className="flex flex-col gap-space-2xs">
<div className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant tracking-wider uppercase">
<span className="hover:text-primary transition-colors cursor-pointer">Yield Prediction</span>
<span className="material-symbols-outlined text-xs">chevron_right</span>
<span className="text-secondary font-semibold">Result #PR-2024-8842</span>
</div>
<h1 className="font-display-sm text-display-sm text-primary tracking-tight">Prediction Result</h1>
<p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
        Estimated crop yield generated from your provided agricultural parameters.
      </p>
</div>
{/* Quick Action / Diagnostic Status */}
<div className="flex items-center gap-space-xs flex-wrap">
<div className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full bg-surface-container-low shadow-sm">
<span className="w-2 h-2 rounded-full bg-secondary"></span>
<span className="font-label-md text-label-md text-on-surface-variant">Model: Random Forest Regressor</span>
</div>
<button className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container-lowest text-primary font-body-sm text-body-sm shadow-sm hover:bg-surface-container-high transition-colors">
<span className="material-symbols-outlined text-sm">picture_as_pdf</span>
<span>Export Report</span>
</button>
</div>
</section>
{/* Primary Result Hero Card */}
<section className="relative overflow-hidden rounded-xl bg-surface-container-lowest shadow-md p-space-lg md:p-space-2xl">
{/* Subtle Agronomic Atmospheric Vector Grid Backdrop */}
<div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#1b4332_1px,transparent_1px)] [background-size:24px_24px]"></div>
<div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none"></div>
<div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto">
{/* High-Fidelity Tag */}
<span className="inline-flex items-center gap-space-xs px-space-md py-space-2xs rounded-full bg-surface-container-low text-primary font-label-md text-label-md tracking-widest uppercase">
<span className="material-symbols-outlined text-secondary text-sm">psychology</span>
        PREDICTED CROP YIELD
      </span>
{/* Prominent Hero Metric Typography */}
<div className="mt-space-md mb-space-xs flex items-baseline justify-center gap-space-xs">
<span className="font-display-lg text-display-lg text-primary tracking-tight">3.21</span>
<span className="font-headline-lg text-headline-lg text-secondary font-semibold">t/ha</span>
</div>
<p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mb-space-xl">
        Estimated crop yield based on the provided agricultural conditions.
      </p>
{/* Yield Gauge / Range Interactive Visualization */}
<div className="w-full bg-surface-container-low rounded-xl p-space-md md:p-space-lg shadow-sm text-left flex flex-col gap-space-md">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="font-headline-sm text-headline-sm text-primary">Yield Distribution Scale</span>
<span className="text-on-surface-variant font-label-md text-label-md">(Metric Tonnes / Hectare)</span>
</div>
<span className="font-label-md text-label-md px-space-sm py-space-3xs rounded-full bg-primary-fixed text-on-primary-fixed font-semibold">
            Status: Moderate-High
          </span>
</div>
{/* Visual Horizontal Gauge Container */}
<div className="relative pt-space-xl pb-space-sm">
{/* Active Marker Pin & Callout Pill */}
<div className="absolute -top-2 left-[53.5%] -translate-x-1/2 flex flex-col items-center z-20 transition-all duration-700">
<div className="inline-flex items-center gap-space-2xs px-space-sm py-space-3xs rounded-full bg-primary text-on-primary shadow-md font-label-md text-label-md whitespace-nowrap">
<span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed"></span>
<span>Expected: 3.21 t/ha</span>
<span className="text-surface-variant font-normal hidden sm:inline">(Typical state range: 2.8 – 3.6 t/ha)</span>
</div>
<div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-primary mt-space-3xs"></div>
</div>
{/* Gauge Track with 3 Contextual Reference Bands */}
<div className="h-4 w-full rounded-full flex overflow-hidden shadow-inner bg-surface-container">
{/* Band 1: Low (< 2.0 t/ha = 33.33%) */}
<div className="h-full bg-outline-variant/60 relative group" style={{ width: '33.33%' }}>
<div className="absolute inset-0 bg-error/10"></div>
</div>
{/* Band 2: Moderate (2.0 - 3.5 t/ha = 25%) */}
<div className="h-full bg-secondary-container relative" style={{ width: '25%' }}></div>
{/* Band 3: High (> 3.5 t/ha = 41.67%) */}
<div className="h-full bg-primary/20 relative" style={{ width: '41.67%' }}></div>
</div>
{/* Target Marker Notch Line intersecting track */}
<div className="absolute top-10 left-[53.5%] -translate-x-1/2 w-1.5 h-6 bg-primary rounded-full shadow-sm z-10"></div>
{/* Scale Axis Labels */}
<div className="flex justify-between items-center text-on-surface-variant font-label-md text-label-md mt-space-sm">
<span>0.0 t/ha</span>
<span className="relative -left-2">2.0 t/ha</span>
<span className="relative -left-1">3.5 t/ha</span>
<span>6.0 t/ha</span>
</div>
</div>
{/* Contextual Range Band Legend */}
<div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm pt-space-xs border-t-0">
<div className="flex items-center gap-space-xs p-space-xs rounded-lg bg-surface-container-lowest">
<span className="w-3 h-3 rounded bg-surface-variant"></span>
<div className="flex flex-col">
<span className="font-label-md text-label-md font-semibold text-on-surface">Low Yield</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">&lt; 2.0 t/ha (Deficit risks)</span>
</div>
</div>
<div className="flex items-center gap-space-xs p-space-xs rounded-lg bg-surface-container-lowest">
<span className="w-3 h-3 rounded bg-secondary-container"></span>
<div className="flex flex-col">
<span className="font-label-md text-label-md font-semibold text-secondary">Moderate (Active Zone)</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">2.0 – 3.5 t/ha (Standard harvest)</span>
</div>
</div>
<div className="flex items-center gap-space-xs p-space-xs rounded-lg bg-surface-container-lowest">
<span className="w-3 h-3 rounded bg-primary-container"></span>
<div className="flex flex-col">
<span className="font-label-md text-label-md font-semibold text-on-surface">Optimal High</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">&gt; 3.5 t/ha (Peak potential)</span>
</div>
</div>
</div>
</div>
</div>
</section>
{/* Input Summary Card & Visual Context Layout */}
<section className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
{/* Left Column: Input Summary Matrix (8 Cols) */}
<div className="lg:col-span-8 flex flex-col gap-space-md bg-surface-container-lowest rounded-xl p-space-lg md:p-space-xl shadow-sm">
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
<div>
<h2 className="font-headline-sm text-headline-sm text-primary">Input Parameter Summary</h2>
<p className="font-body-sm text-body-sm text-on-surface-variant">Verified feature vector mapped directly to the inference pipeline.</p>
</div>
<span className="inline-flex items-center gap-space-2xs text-secondary font-label-md text-label-md bg-secondary-container/40 px-space-sm py-space-3xs rounded-full self-start sm:self-auto">
<span className="material-symbols-outlined text-xs">verified</span>
          Inputs Validated
        </span>
</div>
{/* 3 Structured Categorical Modules */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-space-md mt-space-xs">
{/* Module 1: Agricultural Profile */}
<div className="flex flex-col gap-space-sm p-space-md rounded-lg bg-surface-container-low">
<div className="flex items-center gap-space-xs text-primary font-headline-sm text-headline-sm">
<span className="material-symbols-outlined text-secondary">eco</span>
<span>Crop &amp; Locale</span>
</div>
<dl className="flex flex-col gap-space-xs divide-y-0">
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Crop</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">Rice</dd>
</div>
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">State</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">Maharashtra</dd>
</div>
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Season</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">Kharif</dd>
</div>
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Target Year</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">2024</dd>
</div>
</dl>
</div>
{/* Module 2: Soil Nutrients */}
<div className="flex flex-col gap-space-sm p-space-md rounded-lg bg-surface-container-low">
<div className="flex items-center gap-space-xs text-primary font-headline-sm text-headline-sm">
<span className="material-symbols-outlined text-secondary">science</span>
<span>Soil Matrix</span>
</div>
<dl className="flex flex-col gap-space-xs">
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Nitrogen (N)</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">140 kg/ha</dd>
</div>
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Phosphorus (P)</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">45 kg/ha</dd>
</div>
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Potassium (K)</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">50 kg/ha</dd>
</div>
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Soil Reaction</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">6.4 pH</dd>
</div>
</dl>
</div>
{/* Module 3: Weather Indicators */}
<div className="flex flex-col gap-space-sm p-space-md rounded-lg bg-surface-container-low">
<div className="flex items-center gap-space-xs text-primary font-headline-sm text-headline-sm">
<span className="material-symbols-outlined text-secondary">cyclone</span>
<span>Climate Regimes</span>
</div>
<dl className="flex flex-col gap-space-xs">
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Avg Temp</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">27.5 °C</dd>
</div>
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Total Rainfall</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">1,150 mm</dd>
</div>
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Avg Humidity</dt>
<dd className="font-body-sm text-body-sm font-semibold text-on-surface">78%</dd>
</div>
<div className="flex justify-between py-space-2xs">
<dt className="font-body-sm text-body-sm text-on-surface-variant">Field Moisture</dt>
<dd className="font-body-sm text-body-sm font-semibold text-secondary">Optimal</dd>
</div>
</dl>
</div>
</div>
{/* Feature Vector Visual Spark-Bars */}
<div className="p-space-md rounded-lg bg-surface-container-lowest shadow-sm flex flex-col gap-space-xs mt-space-xs">
<span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Soil Nutrient Balance Index</span>
<div className="grid grid-cols-3 gap-space-md pt-space-xs">
<div className="flex flex-col gap-space-2xs">
<div className="flex justify-between text-label-md font-label-md text-on-surface-variant">
<span>Nitrogen (140)</span>
<span className="text-secondary font-semibold">Elevated</span>
</div>
<div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
<div className="h-full bg-secondary rounded-full" style={{ width: '78%' }}></div>
</div>
</div>
<div className="flex flex-col gap-space-2xs">
<div className="flex justify-between text-label-md font-label-md text-on-surface-variant">
<span>Phosphorus (45)</span>
<span className="text-primary font-semibold">Adequate</span>
</div>
<div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
<div className="h-full bg-primary rounded-full" style={{ width: '60%' }}></div>
</div>
</div>
<div className="flex flex-col gap-space-2xs">
<div className="flex justify-between text-label-md font-label-md text-on-surface-variant">
<span>Potassium (50)</span>
<span className="text-primary font-semibold">Adequate</span>
</div>
<div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
<div className="h-full bg-primary rounded-full" style={{ width: '65%' }}></div>
</div>
</div>
</div>
</div>
</div>
{/* Right Column: Contextual Imagery & Field Photo (4 Cols) */}
<div className="lg:col-span-4 flex flex-col gap-space-md">
<div className="relative h-full rounded-xl overflow-hidden shadow-sm bg-surface-container-lowest flex flex-col">
<div className="relative h-48 w-full overflow-hidden">
<img className="w-full h-full object-cover" data-alt="Expansive lush green rice paddy fields in Maharashtra during Kharif monsoon season with deep emerald vegetation under soft overcast sky and morning mist." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCeJXg4DUprve-j3Ow8u9KLJDE4zPV6NEX9Mg38MqwP0kPCHGHZtxwx-md1zMMeekS2Q0MF-3n40hY8zyvljPf-lO2nwXwh4IAM6E4vT-gcMnrZ3-Uo8CzJQKIfFKuB0aAcfiYYvkhPsGpPzMgvMinS2AbNWyvYN1XEGQgulB5pbvjL-KCv6I3Anopbmmg4SThTd5YzLqpTGpQ9k_ODEK66mtxEn6E4noLP1x1DNyTCggd0QPZbm6pGlg" />
<div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent"></div>
<div className="absolute bottom-space-sm left-space-md right-space-md text-on-primary">
<span className="font-label-md text-label-md uppercase tracking-wider text-secondary-fixed">Target Topography</span>
<p className="font-headline-sm text-headline-sm font-semibold">Maharashtra Paddy Basin</p>
</div>
</div>
<div className="p-space-md flex flex-col justify-between flex-grow gap-space-sm">
<p className="font-body-sm text-body-sm text-on-surface-variant">
            Monsoon Kharif conditions in Maharashtra typically experience a seasonal variance of ±0.38 t/ha driven predominantly by precipitation distribution during the flowering stage.
          </p>
<div className="flex items-center gap-space-xs p-space-xs rounded-lg bg-surface-container-low text-on-surface">
<span className="material-symbols-outlined text-secondary text-sm">calendar_month</span>
<span className="font-label-md text-label-md">Harvest window: Nov 15 – Dec 05</span>
</div>
</div>
</div>
</div>
</section>
{/* Prediction Context & Methodology Card */}
<section className="rounded-xl bg-surface-container-lowest p-space-lg md:p-space-xl shadow-sm flex flex-col gap-space-md">
<div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-xs">
<div className="p-space-2xs rounded-lg bg-surface-container-high text-primary">
<span className="material-symbols-outlined">analytics</span>
</div>
<h2 className="font-headline-sm text-headline-sm text-primary">How this prediction was generated</h2>
</div>
{/* Methodology Metrics Pill */}
<div className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container-low text-primary font-label-md text-label-md">
<span className="w-2 h-2 rounded-full bg-secondary"></span>
<span>MAE: 0.2421 t/ha</span>
<span className="text-outline-variant">•</span>
<span>RMSE: 0.3651 t/ha</span>
<span className="text-outline-variant">•</span>
<span className="font-semibold text-secondary">R²: 0.8502</span>
</div>
</div>
{/* Body Explanation Text */}
<p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
      The estimate is generated by a Random Forest regression model trained on historical crop, soil, weather, state, season and year information. Random Forest aggregates predictions across an ensemble of decision trees to evaluate nonlinear combinations of nutrient and climatic indicators without assuming linear causation.
    </p>
{/* Visual Architecture Snapshot */}
<div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md pt-space-xs">
<div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col gap-space-3xs">
<span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Historical Training</span>
<span className="font-headline-sm text-headline-sm text-primary">21 Seasons</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">Validated against 1997–2018 datasets with 2019 blind test holdout.</span>
</div>
<div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col gap-space-3xs">
<span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Ensemble Architecture</span>
<span className="font-headline-sm text-headline-sm text-primary">300 Estimators</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">Sub-sampling bootstraps mitigating overfitting across microclimates.</span>
</div>
<div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col gap-space-3xs">
<span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Leading Feature Influence</span>
<span className="font-headline-sm text-headline-sm text-secondary">Rainfall (34.2%)</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">Followed closely by Soil Nitrogen (21.4%) and Mean Temperature.</span>
</div>
</div>
</section>
{/* Navigation / Next Steps Actions */}
<section className="flex flex-col sm:flex-row items-center justify-between gap-space-md pt-space-sm pb-space-lg">
{/* Secondary / Model Exploration Links */}
<div className="flex items-center gap-space-sm w-full sm:w-auto flex-wrap">
<Link to="/yield-prediction" className="inline-flex items-center justify-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container-lowest text-primary hover:bg-surface-container-high transition-colors font-body-md text-body-md shadow-sm w-full sm:w-auto">
<span className="material-symbols-outlined text-sm">refresh</span>
<span>Run Another Prediction</span>
</Link>
<button className="inline-flex items-center justify-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors font-body-md text-body-md w-full sm:w-auto">
<span className="material-symbols-outlined text-sm">print</span>
<span>Print Summary</span>
</button>
</div>
{/* Action-Forward Primary Buttons */}
<div className="flex items-center gap-space-sm w-full sm:w-auto flex-wrap">
<Link to="/insights" className="inline-flex items-center justify-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container-lowest text-primary hover:bg-surface-container-high transition-colors font-body-md text-body-md shadow-sm w-full sm:w-auto">
<span>Explore Model Insights</span>
<span className="material-symbols-outlined text-sm">bar_chart</span>
</Link>
<Link to="/recommendations" className="inline-flex items-center justify-center gap-space-xs px-space-lg py-space-sm rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors font-body-md text-body-md shadow-md w-full sm:w-auto">
<span>View Decision Recommendations</span>
<span className="material-symbols-outlined text-sm">arrow_forward</span>
</Link>
</div>
</section>
</div>
    </>
  )
}

import { Link } from 'react-router-dom'

export default function Dashboard() {
  return (
    <>
<div className="flex flex-col w-full gap-space-xl">
{/* Page Header & Greeting */}
<section className="flex flex-col md:flex-row md:items-center md:justify-between gap-space-md">
<div className="flex flex-col gap-space-3xs">
<div className="flex items-center gap-space-xs">
<span className="inline-flex items-center gap-1.5 px-space-xs py-space-3xs rounded-full bg-secondary/10 text-secondary font-label-md text-label-md">
<span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
          Random Forest Model v1.4 Active
        </span>
<span className="text-on-surface-variant font-label-md text-label-md hidden sm:inline">• Test Baseline 2019</span>
</div>
<h1 className="font-display-sm text-display-sm text-primary tracking-tight">Good morning, Dr. Sarah</h1>
<p className="font-body-md text-body-md text-on-surface-variant">Your agricultural intelligence overview and calibrated decision-support indicators.</p>
</div>
<div className="flex items-center gap-space-sm self-start md:self-auto">
<Link to="/yield-prediction" className="inline-flex items-center gap-space-xs px-space-md py-space-sm bg-primary hover:bg-primary-container text-on-primary rounded-lg font-body-md text-body-md font-semibold transition-all shadow-sm hover:shadow-md">
<span>Predict Yield</span>
<span className="material-symbols-outlined text-sm">arrow_forward</span>
</Link>
</div>
</section>
{/* Prototype Advisory Banner */}
<div className="flex items-center justify-between p-space-sm bg-surface-container-high text-on-surface-variant rounded-lg shadow-sm">
<div className="flex items-center gap-space-sm">
<span className="material-symbols-outlined text-secondary text-sm">science</span>
<p className="font-body-sm text-body-sm">
<strong className="font-semibold text-on-surface">Prototype Evaluation Environment:</strong> Demonstration values calibrated for model validation. Calculations reflect multi-variate statistical regressions.
      </p>
</div>
<span className="hidden lg:inline-flex font-label-md text-label-md text-on-surface-variant bg-surface-container-lowest px-space-xs py-space-3xs rounded">ID: RF-REG-2019</span>
</div>
{/* Top Summary Cards (4-column grid) */}
<section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
{/* Card 1: Latest Predicted Yield */}
<div className="flex flex-col justify-between p-space-lg bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md tracking-wider text-on-surface-variant">Latest Predicted Yield</span>
<span className="inline-flex items-center px-space-xs py-space-3xs rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md">
          Benchmark
        </span>
</div>
<div className="my-space-sm">
<div className="flex items-baseline gap-space-2xs">
<span className="font-metric-num text-metric-num text-primary">3.21</span>
<span className="font-body-md text-body-md text-on-surface-variant">t/ha</span>
</div>
</div>
<div className="flex items-center justify-between pt-space-xs">
<span className="font-body-sm text-body-sm text-on-surface-variant">Baseline crop reference</span>
<span className="material-symbols-outlined text-secondary text-base">eco</span>
</div>
</div>
{/* Card 2: Selected Crop */}
<div className="flex flex-col justify-between p-space-lg bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md tracking-wider text-on-surface-variant">Selected Crop</span>
<span className="material-symbols-outlined text-secondary text-lg">spa</span>
</div>
<div className="my-space-sm">
<span className="font-metric-num text-metric-num text-primary">Rice</span>
</div>
<div className="pt-space-xs">
<span className="font-body-sm text-body-sm text-on-surface-variant">Paddy grain variety (Oryza)</span>
</div>
</div>
{/* Card 3: Selected Season */}
<div className="flex flex-col justify-between p-space-lg bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md tracking-wider text-on-surface-variant">Selected Season</span>
<span className="material-symbols-outlined text-secondary text-lg">calendar_month</span>
</div>
<div className="my-space-sm">
<span className="font-metric-num text-metric-num text-primary">Kharif</span>
</div>
<div className="pt-space-xs">
<span className="font-body-sm text-body-sm text-on-surface-variant">Monsoon cycle cultivation</span>
</div>
</div>
{/* Card 4: Last Prediction */}
<div className="flex flex-col justify-between p-space-lg bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md tracking-wider text-on-surface-variant">Last Prediction</span>
<span className="material-symbols-outlined text-secondary text-lg">schedule</span>
</div>
<div className="my-space-sm">
<span className="font-metric-num text-metric-num text-primary">Today</span>
</div>
<div className="pt-space-xs">
<span className="font-body-sm text-body-sm text-on-surface-variant">10:42 AM • Session Demo</span>
</div>
</div>
</section>
{/* Main Content: Historical Chart + Model Metrics */}
<section className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
{/* Left Card: Yield Overview & Historical Trends (60% ~ 7 cols) */}
<div className="lg:col-span-7 flex flex-col p-space-lg bg-surface-container-lowest rounded-xl shadow-sm">
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs pb-space-md">
<div>
<h2 className="font-headline-sm text-headline-sm text-primary">Yield Overview &amp; Historical Trends</h2>
<p className="font-body-sm text-body-sm text-on-surface-variant">Historical yield patterns across dataset cycles (1997–2019).</p>
</div>
<div className="flex items-center gap-space-xs">
<span className="inline-flex items-center gap-1 font-label-md text-label-md text-secondary bg-secondary/10 px-space-xs py-space-3xs rounded">
<span className="w-2 h-2 rounded-full bg-secondary"></span> Actual Observed
          </span>
<span className="inline-flex items-center gap-1 font-label-md text-label-md text-primary bg-surface-container px-space-xs py-space-3xs rounded">
<span className="w-2 h-2 rounded-full bg-primary"></span> 2019 Holdout
          </span>
</div>
</div>
{/* Area Chart Visualization */}
<div className="relative w-full h-72 my-space-xs select-none">
<svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 540 220">
<defs>
<linearGradient id="yieldAreaGrad" x1="0" x2="0" y1="0" y2="1">
<stop offset="0%" stopColor="#006c48" stopOpacity="0.25"></stop>
<stop offset="100%" stopColor="#006c48" stopOpacity="0.00"></stop>
</linearGradient>
</defs>
{/* Horizontal Grid lines & y-axis values */}
<g className="text-outline-variant font-label-md" opacity="0.6">
<line stroke="currentColor" strokeDasharray="3 3" x1="35" x2="520" y1="20" y2="20"></line>
<text className="text-label-md" fill="#717973" textAnchor="end" x="30" y="24">4.0</text>
<line stroke="currentColor" strokeDasharray="3 3" x1="35" x2="520" y1="70" y2="70"></line>
<text className="text-label-md" fill="#717973" textAnchor="end" x="30" y="74">3.5</text>
<line stroke="currentColor" strokeDasharray="3 3" x1="35" x2="520" y1="120" y2="120"></line>
<text className="text-label-md" fill="#717973" textAnchor="end" x="30" y="124">3.0</text>
<line stroke="currentColor" strokeDasharray="3 3" x1="35" x2="520" y1="170" y2="170"></line>
<text className="text-label-md" fill="#717973" textAnchor="end" x="30" y="174">2.5</text>
<line stroke="#c1c8c2" x1="35" x2="520" y1="200" y2="200"></line>
<text className="text-label-md" fill="#717973" textAnchor="end" x="30" y="204">2.0</text>
</g>
{/* Area under curve */}
<path d="M 45 160 
                   C 110 155, 140 142, 180 135 
                   C 220 128, 260 148, 310 115 
                   C 360 85, 410 95, 450 82 
                   C 480 72, 500 75, 515 76 
                   L 515 200 L 45 200 Z" fill="url(#yieldAreaGrad)"></path>
{/* Trend line */}
<path d="M 45 160 
                   C 110 155, 140 142, 180 135 
                   C 220 128, 260 148, 310 115 
                   C 360 85, 410 95, 450 82 
                   C 480 72, 500 75, 515 76" fill="none" stroke="#006c48" strokeLinecap="round" strokeWidth="2.5"></path>
{/* Key Data Markers */}
<circle cx="45" cy="160" fill="#ffffff" r="3.5" stroke="#006c48" strokeWidth="2"></circle>
<circle cx="120" cy="150" fill="#006c48" r="3"></circle>
<circle cx="180" cy="135" fill="#006c48" r="3"></circle>
<circle cx="250" cy="132" fill="#006c48" r="3"></circle>
<circle cx="310" cy="115" fill="#006c48" r="3"></circle>
<circle cx="380" cy="92" fill="#006c48" r="3"></circle>
<circle cx="450" cy="82" fill="#ffffff" r="3.5" stroke="#006c48" strokeWidth="2"></circle>
{/* Highlighted Test Point 2019 */}
<line stroke="#012d1d" strokeDasharray="2 2" strokeWidth="1.5" x1="515" x2="515" y1="20" y2="200"></line>
<circle cx="515" cy="76" fill="#012d1d" r="6"></circle>
<circle cx="515" cy="76" fill="#006c48" fillOpacity="0.2" r="11"></circle>
</svg>
{/* Tooltip Pill over 2019 Test Point */}
<div className="absolute top-8 right-0 sm:right-4 bg-primary text-on-primary px-space-sm py-space-2xs rounded-lg shadow-md flex flex-col pointer-events-none">
<div className="flex items-center gap-1 font-label-md text-label-md text-secondary-fixed">
<span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed"></span>
            Holdout Observation
          </div>
<span className="font-headline-sm text-headline-sm leading-tight text-surface-container-lowest font-bold">3.24 t/ha</span>
<span className="font-label-md text-label-md text-on-primary-container">Season 2019 Test</span>
</div>
{/* X-axis Labels */}
<div className="flex justify-between pl-8 pr-1 pt-space-2xs text-on-surface-variant font-label-md text-label-md">
<span>1998</span>
<span>2002</span>
<span>2006</span>
<span>2010</span>
<span>2014</span>
<span>2018</span>
<span className="font-bold text-primary">2019 (Test)</span>
</div>
</div>
<div className="mt-space-md pt-space-sm flex items-center justify-between text-on-surface-variant">
<p className="font-body-sm text-body-sm">Historical yield patterns from the available agricultural dataset.</p>
<span className="font-label-md text-label-md text-secondary hidden sm:inline">Unit: metric tonnes / hectare</span>
</div>
</div>
{/* Right Card: Model Overview (40% ~ 5 cols) */}
<div className="lg:col-span-5 flex flex-col justify-between p-space-lg bg-surface-container-lowest rounded-xl shadow-sm">
<div>
<div className="flex items-start justify-between pb-space-md">
<div>
<span className="font-label-md text-label-md tracking-wider text-secondary">Algorithm Architecture</span>
<h2 className="font-headline-sm text-headline-sm text-primary pt-space-3xs">Random Forest Regression</h2>
</div>
<span className="inline-flex items-center px-space-xs py-space-3xs rounded bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold">
            v1.4.0
          </span>
</div>
{/* Model Telemetry Metrics Rows */}
<div className="flex flex-col gap-space-xs">
{/* MAE */}
<div className="flex items-center justify-between p-space-sm bg-surface-container-low rounded-lg">
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant uppercase">Mean Absolute Error (MAE)</span>
<span className="font-body-sm text-body-sm text-on-surface">Average absolute variance</span>
</div>
<span className="font-headline-sm text-headline-sm font-semibold text-primary">0.2421 <span className="text-body-sm font-normal text-on-surface-variant">t/ha</span></span>
</div>
{/* RMSE */}
<div className="flex items-center justify-between p-space-sm bg-surface-container-low rounded-lg">
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant uppercase">Root Mean Squared Error (RMSE)</span>
<span className="font-body-sm text-body-sm text-on-surface">Penalized outlier measure</span>
</div>
<span className="font-headline-sm text-headline-sm font-semibold text-primary">0.3651 <span className="text-body-sm font-normal text-on-surface-variant">t/ha</span></span>
</div>
{/* R² */}
<div className="flex items-center justify-between p-space-sm bg-surface-container-low rounded-lg">
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant uppercase">Coefficient of Det. (R²)</span>
<span className="font-body-sm text-body-sm text-on-surface">Variance explained</span>
</div>
<span className="font-headline-sm text-headline-sm font-semibold text-secondary">0.8502</span>
</div>
{/* Test Period */}
<div className="flex items-center justify-between p-space-sm bg-surface-container-low rounded-lg">
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant uppercase">Evaluation Cohort</span>
<span className="font-body-sm text-body-sm text-on-surface">Unseen partition</span>
</div>
<span className="font-body-md text-body-md font-semibold text-primary">2019 Unseen Dataset</span>
</div>
</div>
</div>
{/* Explanatory Context Box */}
<div className="mt-space-md p-space-sm bg-surface-container rounded-lg">
<div className="flex items-start gap-space-xs">
<span className="material-symbols-outlined text-secondary text-base mt-0.5">info</span>
<p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
            Evaluated on an unseen 2019 test set. R² of 0.8502 represents variance explained by the model across test observations (not a percentage accuracy claim).
          </p>
</div>
</div>
</div>
</section>
{/* Bottom Section: Quick Actions (3 interactive cards) */}
<section className="flex flex-col gap-space-md">
<div className="flex flex-col gap-space-3xs">
<h2 className="font-headline-sm text-headline-sm text-primary">Quick Actions</h2>
<p className="font-body-sm text-body-sm text-on-surface-variant">Direct navigation into quantitative modules and agronomic parameter analyzers.</p>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
{/* Action 1: Predict Crop Yield */}
<div className="flex flex-col justify-between p-space-lg bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-all group">
<div>
<div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-space-md text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
<span className="material-symbols-outlined">trending_up</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-primary mb-space-2xs">Predict Crop Yield</h3>
<p className="font-body-md text-body-md text-on-surface-variant">
            Input soil nutrients, weather, state, and season parameters to calculate estimated yield in t/ha.
          </p>
</div>
<div className="pt-space-lg">
<Link to="/yield-prediction" className="inline-flex items-center gap-space-xs text-primary font-body-md text-body-md font-semibold hover:text-secondary transition-colors">
<span>Start Prediction</span>
<span className="material-symbols-outlined text-sm">arrow_forward</span>
</Link>
</div>
</div>
{/* Action 2: View Recommendations */}
<div className="flex flex-col justify-between p-space-lg bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-all group">
<div>
<div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center mb-space-md text-secondary group-hover:bg-secondary group-hover:text-on-secondary transition-colors">
<span className="material-symbols-outlined">lightbulb</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-primary mb-space-2xs">View Recommendations</h3>
<p className="font-body-md text-body-md text-on-surface-variant">
            Decision-support observations tailored to nitrogen, climate, and yield variances.
          </p>
</div>
<div className="pt-space-lg">
<Link to="/recommendations" className="inline-flex items-center gap-space-xs text-primary font-body-md text-body-md font-semibold hover:text-secondary transition-colors">
<span>Open Recommendations</span>
<span className="material-symbols-outlined text-sm">arrow_forward</span>
</Link>
</div>
</div>
{/* Action 3: Explore Insights */}
<div className="flex flex-col justify-between p-space-lg bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-all group">
<div>
<div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center mb-space-md text-on-surface-variant group-hover:bg-primary group-hover:text-on-primary transition-colors">
<span className="material-symbols-outlined">bar_chart</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-primary mb-space-2xs">Explore Insights</h3>
<p className="font-body-md text-body-md text-on-surface-variant">
            Analyze feature importance rankings, actual vs predicted diagnostics, and transparency limits.
          </p>
</div>
<div className="pt-space-lg">
<Link to="/insights" className="inline-flex items-center gap-space-xs text-primary font-body-md text-body-md font-semibold hover:text-secondary transition-colors">
<span>View Model Diagnostics</span>
<span className="material-symbols-outlined text-sm">arrow_forward</span>
</Link>
</div>
</div>
</div>
</section>
</div>
    </>
  )
}

export default function Insights() {
  return (
    <>
<div className="flex flex-col w-full gap-space-xl">
{/* Page Header & Diagnostic Meta Header */}
<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md pb-space-xs">
<div className="flex flex-col gap-space-2xs">
<div className="flex flex-wrap items-center gap-space-xs">
<span className="inline-flex max-w-full items-center gap-space-3xs px-space-xs py-space-3xs rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md normal-case tracking-normal whitespace-normal">
<span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
          Random Forest Regressor • Feature Influence &amp; Validation Diagnostics
        </span>
<span className="font-label-md text-label-md text-on-surface-variant">v2.4-Production</span>
</div>
<h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">Insights</h1>
<p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
        Understand the patterns behind AgriVision's predictions. Transparent verification metrics, holdout validation diagnostics, and weighted feature sensitivities.
      </p>
</div>
{/* Holdout Tag & Export / Toggle Utility */}
<div className="flex items-center gap-space-xs self-start lg:self-auto">
<div className="flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container-low shadow-sm">
<span className="material-symbols-outlined text-secondary text-sm">verified_user</span>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant">Validation Split</span>
<span className="font-body-sm text-body-sm font-semibold text-primary">Temporal Holdout (2019)</span>
</div>
</div>
<button className="flex items-center gap-space-2xs px-space-md py-space-xs rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-semibold hover:bg-primary-container transition-all shadow-sm">
<span className="material-symbols-outlined text-sm">download</span>
<span>Export Calibration CSV</span>
</button>
</div>
</div>
{/* SECTION 2: Model Performance Metrics (KPI Ribbon) */}
<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-space-md">
{/* MAE */}
<div className="flex flex-col justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div className="flex items-center justify-between text-on-surface-variant">
<span className="font-label-md text-label-md uppercase tracking-wider">MAE (Mean Absolute Error)</span>
<span className="material-symbols-outlined text-secondary text-sm">straighten</span>
</div>
<div className="mt-space-sm flex items-baseline gap-space-3xs">
<span className="font-metric-num text-metric-num text-primary font-bold">0.2421</span>
<span className="font-body-sm text-body-sm text-on-surface-variant font-medium">t/ha</span>
</div>
<div className="mt-space-xs flex items-center gap-space-3xs text-on-surface-variant">
<span className="inline-block w-2 h-0.5 bg-secondary rounded-full"></span>
<span className="font-label-md text-label-md">Avg error per hectare</span>
</div>
</div>
{/* RMSE */}
<div className="flex flex-col justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div className="flex items-center justify-between text-on-surface-variant">
<span className="font-label-md text-label-md uppercase tracking-wider">RMSE (Root Mean Sq.)</span>
<span className="material-symbols-outlined text-secondary text-sm">square_foot</span>
</div>
<div className="mt-space-sm flex items-baseline gap-space-3xs">
<span className="font-metric-num text-metric-num text-primary font-bold">0.3651</span>
<span className="font-body-sm text-body-sm text-on-surface-variant font-medium">t/ha</span>
</div>
<div className="mt-space-xs flex items-center gap-space-3xs text-on-surface-variant">
<span className="inline-block w-2 h-0.5 bg-secondary rounded-full"></span>
<span className="font-label-md text-label-md">Penalizes large variances</span>
</div>
</div>
{/* R² */}
<div className="flex flex-col justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div className="flex items-center justify-between text-on-surface-variant">
<span className="font-label-md text-label-md uppercase tracking-wider">R² Coefficient</span>
<span className="material-symbols-outlined text-secondary text-sm">auto_graph</span>
</div>
<div className="mt-space-sm flex items-baseline gap-space-3xs">
<span className="font-metric-num text-metric-num text-primary font-bold">0.8502</span>
<span className="font-body-sm text-body-sm text-secondary font-semibold">85.0%</span>
</div>
<div className="mt-space-xs flex items-center gap-space-3xs text-on-surface-variant">
<span className="inline-block w-2 h-0.5 bg-secondary rounded-full"></span>
<span className="font-label-md text-label-md">Explained variance ratio</span>
</div>
</div>
{/* Test Year */}
<div className="flex flex-col justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div className="flex items-center justify-between text-on-surface-variant">
<span className="font-label-md text-label-md uppercase tracking-wider">Test Partition</span>
<span className="material-symbols-outlined text-secondary text-sm">calendar_today</span>
</div>
<div className="mt-space-sm flex items-baseline gap-space-3xs">
<span className="font-metric-num text-metric-num text-primary font-bold">2019</span>
<span className="font-body-sm text-body-sm text-on-surface-variant font-medium">Holdout</span>
</div>
<div className="mt-space-xs flex items-center gap-space-3xs text-on-surface-variant">
<span className="inline-block w-2 h-0.5 bg-secondary rounded-full"></span>
<span className="font-label-md text-label-md">Strict unseen test crop cycle</span>
</div>
</div>
{/* Training Period */}
<div className="col-span-2 sm:col-span-1 flex flex-col justify-between p-space-md bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div className="flex items-center justify-between text-on-surface-variant">
<span className="font-label-md text-label-md uppercase tracking-wider">Training Span</span>
<span className="material-symbols-outlined text-secondary text-sm">history</span>
</div>
<div className="mt-space-sm flex items-baseline gap-space-3xs">
<span className="font-headline-sm text-headline-sm text-primary font-bold">1997–2018</span>
</div>
<div className="mt-space-xs flex items-center gap-space-3xs text-on-surface-variant">
<span className="inline-block w-2 h-0.5 bg-secondary rounded-full"></span>
<span className="font-label-md text-label-md">21 historical crop cycles</span>
</div>
</div>
</div>
{/* MAIN ANALYTICS GRID: Section 1 (Feature Importance) & Section 3 (Actual vs Predicted) */}
<div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
{/* SECTION 1: Feature Importance (Horizontal Bar Chart) */}
<div className="lg:col-span-6 flex flex-col bg-surface-container-lowest p-space-lg rounded-xl shadow-sm gap-space-md">
<div className="flex flex-col gap-space-3xs">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-secondary">bar_chart</span>
<h2 className="font-headline-sm text-headline-sm text-primary">Feature Importance</h2>
</div>
<span className="px-space-xs py-space-3xs rounded bg-surface-container font-label-md text-label-md text-on-surface-variant font-medium">
            Gini Impurity Metric
          </span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-space-2xs">
          Feature importance indicates how influential each feature was within the Random Forest model. It does not imply causation.
        </p>
</div>
{/* Feature Bars List */}
<div className="flex flex-col gap-space-sm mt-space-2xs">
{/* 1. Nitrogen (Dominant Highlight) */}
<div className="flex flex-col gap-1 p-space-xs rounded-lg bg-surface-container-low transition-colors">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-primary text-on-primary font-label-md text-label-md font-bold">1</span>
<span className="font-body-sm text-body-sm font-bold text-primary">Nitrogen (N)</span>
<span className="px-space-2xs py-space-3xs rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md uppercase">Top Driver</span>
</div>
<span className="font-headline-sm text-body-lg font-bold text-primary">26.26%</span>
</div>
<div className="w-full bg-surface-container-highest rounded-full h-3 overflow-hidden">
<div className="bg-primary h-full rounded-full transition-all duration-700 ease-out" style={{ width: '100%' }}></div>
</div>
<div className="flex justify-between items-center text-on-surface-variant font-label-md text-label-md px-space-3xs">
<span>Primary macronutrient split gain</span>
<span className="font-mono">w: 0.2626</span>
</div>
</div>
{/* 2. Average Temperature */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">2</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Average Temperature</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">10.29%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary h-full rounded-full transition-all duration-700 ease-out" style={{ width: '39.18%' }}></div>
</div>
</div>
{/* 3. Year */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">3</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Year (Technological Trend)</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">8.44%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary/80 h-full rounded-full transition-all duration-700 ease-out" style={{ width: '32.14%' }}></div>
</div>
</div>
{/* 4. Crop (Rice) */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">4</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Crop (Rice)</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">5.53%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary/70 h-full rounded-full transition-all duration-700 ease-out" style={{ width: '21.05%' }}></div>
</div>
</div>
{/* 5. Crop (Wheat) */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">5</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Crop (Wheat)</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">4.94%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary/70 h-full rounded-full transition-all duration-700 ease-out" style={{ width: '18.81%' }}></div>
</div>
</div>
{/* 6. Average Humidity */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">6</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Average Humidity</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">4.87%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary/60 h-full rounded-full transition-all duration-700 ease-out" style={{ width: '18.54%' }}></div>
</div>
</div>
{/* 7. Season (Summer) */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">7</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Season (Summer)</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">4.74%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary/60 h-full rounded-full transition-all duration-700 ease-out" style={{ width: '18.05%' }}></div>
</div>
</div>
{/* 8. Soil pH */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">8</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Soil pH</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">4.45%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary/50 h-full rounded-full transition-all duration-700 ease-out" style={{ width: '16.94%' }}></div>
</div>
</div>
{/* 9. Phosphorus */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">9</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Phosphorus (P)</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">4.29%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary/50 h-full rounded-full transition-all duration-700 ease-out" style={{ width: '16.33%' }}></div>
</div>
</div>
{/* 10. Potassium */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">10</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Potassium (K)</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">4.28%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary/50 h-full rounded-full transition-all duration-700 ease-out" style={{ width: '16.29%' }}></div>
</div>
</div>
{/* 11. Rainfall */}
<div className="flex flex-col gap-1 px-space-xs py-1">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-5 h-5 flex items-center justify-center rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold">11</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Rainfall</span>
</div>
<span className="font-body-sm text-body-sm font-semibold text-primary">4.01%</span>
</div>
<div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
<div className="bg-secondary/40 h-full rounded-full transition-all duration-700 ease-out" style={{ width: '15.27%' }}></div>
</div>
</div>
</div>
<div className="pt-space-xs flex items-center justify-between text-on-surface-variant font-label-md text-label-md">
<span>Cumulative top 11 features: 87.90%</span>
<span>Remaining categorical interaction terms: 12.10%</span>
</div>
</div>
{/* SECTION 3: Actual vs Predicted (Scatter Plot Chart) */}
<div className="lg:col-span-6 flex flex-col bg-surface-container-lowest p-space-lg rounded-xl shadow-sm gap-space-md">
<div className="flex flex-col gap-space-3xs">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-secondary">scatter_plot</span>
<h2 className="font-headline-sm text-headline-sm text-primary">Actual vs. Predicted Yield</h2>
</div>
<span className="px-space-xs py-space-3xs rounded-full bg-surface-container font-label-md text-label-md text-on-surface-variant">
            n = 418 Records (2019)
          </span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-space-2xs">
          Predictions closer to the diagonal represent smaller errors. Evaluated on unseen 2019 holdout records across multi-state regions.
        </p>
</div>
{/* Scatter Plot Canvas Container */}
<div className="relative w-full bg-surface-container-low rounded-lg p-space-md flex flex-col">
{/* Chart Controls / Legend */}
<div className="flex flex-wrap items-center justify-between gap-space-xs mb-space-xs text-on-surface-variant font-label-md text-label-md">
<div className="flex items-center gap-space-sm">
<div className="flex items-center gap-1.5">
<span className="w-3 h-0.5 border-t border-dashed border-primary"></span>
<span>1:1 Perfect Diagonal (y = x)</span>
</div>
<div className="flex items-center gap-1.5">
<span className="w-2.5 h-2.5 rounded-full bg-secondary"></span>
<span>Low Residual (&lt; 0.2 t/ha)</span>
</div>
<div className="flex items-center gap-1.5">
<span className="w-2.5 h-2.5 rounded-full bg-on-tertiary-container"></span>
<span>Elevated Error</span>
</div>
</div>
<span className="font-mono text-primary font-semibold">R² = 0.8502</span>
</div>
{/* SVG Scatter Plot (Self-contained, sharp vector rendering) */}
<div className="relative w-full aspect-[4/3] max-h-[380px]">
<svg aria-label="Actual vs Predicted Scatter Plot" className="w-full h-full overflow-visible" viewBox="0 0 400 300">
<defs>
<linearGradient id="scatterGrid" x1="0" x2="1" y1="0" y2="0">
<stop offset="0%" stopColor="currentColor" stopOpacity="0.05"></stop>
<stop offset="100%" stopColor="currentColor" stopOpacity="0.05"></stop>
</linearGradient>
</defs>
{/* Background Grid lines */}
<g className="text-on-surface-variant opacity-20">
<line stroke="currentColor" strokeWidth="1" x1="50" x2="50" y1="30" y2="250"></line>
<line stroke="currentColor" strokeWidth="1" x1="120" x2="120" y1="30" y2="250"></line>
<line stroke="currentColor" strokeWidth="1" x1="190" x2="190" y1="30" y2="250"></line>
<line stroke="currentColor" strokeWidth="1" x1="260" x2="260" y1="30" y2="250"></line>
<line stroke="currentColor" strokeWidth="1" x1="330" x2="330" y1="30" y2="250"></line>
<line stroke="currentColor" strokeWidth="1" x1="50" x2="370" y1="250" y2="250"></line>
<line stroke="currentColor" strokeWidth="1" x1="50" x2="370" y1="195" y2="195"></line>
<line stroke="currentColor" strokeWidth="1" x1="50" x2="370" y1="140" y2="140"></line>
<line stroke="currentColor" strokeWidth="1" x1="50" x2="370" y1="85" y2="85"></line>
<line stroke="currentColor" strokeWidth="1" x1="50" x2="370" y1="30" y2="30"></line>
</g>
{/* 45-degree Perfect Prediction Line (y = x) */}
{/* From (50, 250) representing 0 t/ha to (370, 30) representing 8.0 t/ha */}
<line className="opacity-70" stroke="#1b4332" strokeDasharray="4,4" strokeWidth="2" x1="50" x2="360" y1="250" y2="37"></line>
<text className="text-label-md font-bold" fill="#1b4332" fontFamily="Manrope" x="310" y="32">y = x</text>
{/* Scatter Data Points clustered along the diagonal */}
<g>
{/* Low residual points (Deep secondary / primary emerald) */}
<circle cx="68" cy="235" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="75" cy="228" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="82" cy="224" fill="#1b4332" opacity="0.9" r="4"></circle>
<circle cx="95" cy="216" fill="#006c48" opacity="0.8" r="3"></circle>
<circle cx="102" cy="208" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="115" cy="200" fill="#1b4332" opacity="0.9" r="4"></circle>
<circle cx="120" cy="192" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="128" cy="194" fill="#006c48" opacity="0.8" r="3"></circle>
<circle cx="135" cy="186" fill="#006c48" opacity="0.85" r="4"></circle>
<circle cx="142" cy="178" fill="#1b4332" opacity="0.9" r="3.5"></circle>
<circle cx="150" cy="172" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="158" cy="174" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="165" cy="164" fill="#1b4332" opacity="0.9" r="4"></circle>
<circle cx="172" cy="158" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="180" cy="153" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="186" cy="150" fill="#006c48" opacity="0.9" r="4"></circle>
<circle cx="195" cy="144" fill="#1b4332" opacity="0.85" r="3.5"></circle>
<circle cx="204" cy="138" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="210" cy="134" fill="#006c48" opacity="0.9" r="4"></circle>
<circle cx="218" cy="126" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="225" cy="124" fill="#006c48" opacity="0.8" r="3"></circle>
<circle cx="232" cy="116" fill="#1b4332" opacity="0.9" r="4"></circle>
<circle cx="240" cy="112" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="248" cy="108" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="256" cy="102" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="265" cy="94" fill="#1b4332" opacity="0.9" r="4"></circle>
<circle cx="272" cy="90" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="280" cy="85" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="290" cy="78" fill="#006c48" opacity="0.8" r="3"></circle>
<circle cx="298" cy="72" fill="#1b4332" opacity="0.9" r="4"></circle>
<circle cx="308" cy="66" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="318" cy="58" fill="#006c48" opacity="0.9" r="4"></circle>
<circle cx="325" cy="54" fill="#006c48" opacity="0.85" r="3.5"></circle>
<circle cx="338" cy="48" fill="#1b4332" opacity="0.85" r="3.5"></circle>
<circle cx="346" cy="42" fill="#006c48" opacity="0.85" r="3.5"></circle>
{/* Slight deviations / residuals */}
<circle cx="108" cy="222" fill="#f48c24" opacity="0.8" r="3.5"></circle>
<circle cx="145" cy="160" fill="#006c48" opacity="0.8" r="3.5"></circle>
<circle cx="170" cy="174" fill="#f48c24" opacity="0.85" r="3.5"></circle>
<circle cx="198" cy="126" fill="#006c48" opacity="0.8" r="3.5"></circle>
<circle cx="220" cy="142" fill="#f48c24" opacity="0.85" r="3.5"></circle>
<circle cx="260" cy="84" fill="#006c48" opacity="0.8" r="3.5"></circle>
<circle cx="285" cy="100" fill="#f48c24" opacity="0.85" r="3.5"></circle>
<circle cx="330" cy="38" fill="#006c48" opacity="0.8" r="3.5"></circle>
<circle cx="312" cy="80" fill="#f48c24" opacity="0.85" r="3.5"></circle>
</g>
{/* Coordinate Axes */}
<line stroke="#414844" strokeWidth="1.5" x1="50" x2="370" y1="250" y2="250"></line>
<line stroke="#414844" strokeWidth="1.5" x1="50" x2="50" y1="250" y2="30"></line>
{/* X-Axis Ticks and Labels (Actual Yield t/ha) */}
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="middle" x="50" y="266">0.0</text>
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="middle" x="120" y="266">2.0</text>
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="middle" x="190" y="266">4.0</text>
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="middle" x="260" y="266">6.0</text>
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="middle" x="330" y="266">8.0</text>
<text className="text-label-md font-semibold" fill="#161d17" fontFamily="Manrope" textAnchor="middle" x="210" y="285">Actual Observed Yield (t/ha)</text>
{/* Y-Axis Ticks and Labels (Predicted Yield t/ha) */}
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="end" x="42" y="253">0.0</text>
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="end" x="42" y="198">2.0</text>
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="end" x="42" y="143">4.0</text>
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="end" x="42" y="88">6.0</text>
<text className="text-label-md" fill="#414844" fontFamily="Hanken Grotesk" textAnchor="end" x="42" y="33">8.0</text>
<text className="text-label-md font-semibold" fill="#161d17" fontFamily="Manrope" textAnchor="middle" transform="rotate(-90 22 140)" x="22" y="140">Predicted Yield (t/ha)</text>
</svg>
</div>
{/* Annotation Callout */}
<div className="mt-space-sm p-space-xs rounded-md bg-surface-container flex items-center gap-space-xs text-on-surface-variant">
<span className="material-symbols-outlined text-secondary text-sm">info</span>
<span className="font-label-md text-label-md">
            Strong linear alignment confirms model generalization with zero observed cross-state data leakage. Residual standard deviation: ±0.27 t/ha.
          </span>
</div>
</div>
{/* Quick Diagnostic Comparison Table */}
<div className="flex flex-col gap-space-2xs mt-space-2xs">
<span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-semibold">Yield Distribution Breakdown (2019 Holdout)</span>
<div className="grid grid-cols-3 gap-space-xs text-center">
<div className="p-space-xs bg-surface-container rounded-lg">
<span className="font-label-md text-label-md text-on-surface-variant block">Within ±5% Error</span>
<span className="font-headline-sm text-headline-sm font-bold text-primary">71.4%</span>
</div>
<div className="p-space-xs bg-surface-container rounded-lg">
<span className="font-label-md text-label-md text-on-surface-variant block">Within ±10% Error</span>
<span className="font-headline-sm text-headline-sm font-bold text-primary">88.2%</span>
</div>
<div className="p-space-xs bg-surface-container rounded-lg">
<span className="font-label-md text-label-md text-on-surface-variant block">Outlier Resid (&gt;15%)</span>
<span className="font-headline-sm text-headline-sm font-bold text-on-tertiary-container">3.8%</span>
</div>
</div>
</div>
</div>
</div>
{/* SECTION 4: Model Limitations & Transparency (Essential Transparency Card) */}
<div className="flex flex-col bg-surface-container-lowest p-space-lg rounded-xl shadow-sm gap-space-md">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-secondary">verified</span>
<div className="flex flex-col">
<h2 className="font-headline-sm text-headline-sm text-primary">Model Limitations &amp; Scientific Transparency</h2>
<span className="font-body-sm text-body-sm text-on-surface-variant">Calibrated algorithmic boundaries and operational scope for field decision-makers.</span>
</div>
</div>
<span className="hidden sm:inline-flex px-space-xs py-space-3xs rounded-full bg-surface-container font-label-md text-label-md text-on-surface-variant">
        ISO-Agronomic ML Standard
      </span>
</div>
{/* 5 Clean Bullet Grid Cards */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md mt-space-xs">
{/* 1. Historical data foundation */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
<div className="flex items-center gap-space-xs text-primary">
<span className="material-symbols-outlined text-secondary">dataset</span>
<span className="font-body-md text-body-md font-bold text-primary">Historical Data Foundation</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          The model is trained on 1997–2018 historical records. Novel extreme climatic disruptions (unprecedented heatwaves or historic flash droughts) may deviate from historical baseline distributions.
        </p>
</div>
{/* 2. Regional aggregation */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
<div className="flex items-center gap-space-xs text-primary">
<span className="material-symbols-outlined text-secondary">domain</span>
<span className="font-body-md text-body-md font-bold text-primary">Regional Aggregation</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Weather information reflects annual/state-level aggregates rather than instantaneous micro-station telemetry. Microclimate variances under 5km may not be captured in broad predictive scores.
        </p>
</div>
{/* 3. Soil granularity */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
<div className="flex items-center gap-space-xs text-primary">
<span className="material-symbols-outlined text-secondary">layers</span>
<span className="font-body-md text-body-md font-bold text-primary">Soil Granularity</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Soil fertility parameters (N, P, K, pH) reflect regional state-level composites rather than precision GPS-gridded core samples. Operators should cross-reference on-site laboratory soil tests when applying prescriptions.
        </p>
</div>
{/* 4. Outlier sensitivity */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
<div className="flex items-center gap-space-xs text-primary">
<span className="material-symbols-outlined text-secondary">warning</span>
<span className="font-body-md text-body-md font-bold text-primary">Outlier Sensitivity</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Extreme or rare yield observations (top 1% catastrophic flooding or total monsoon failure) show higher residual variance due to sparse representative sample volumes in the training partition.
        </p>
</div>
{/* 5. Excluded variables */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-xs md:col-span-2 lg:col-span-2">
<div className="flex items-center gap-space-xs text-primary">
<span className="material-symbols-outlined text-secondary">rule</span>
<span className="font-body-md text-body-md font-bold text-primary">Excluded Environmental Variables</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Biological pathogen pressure, localized pest outbreaks, sub-surface drainage characteristics, and tactical day-to-day irrigation scheduling are not modeled in this release. AgriVision delivers macro yield capacity and nutritional guidance, serving as an agronomist advisory partner rather than an autonomous machinery control system.
        </p>
</div>
</div>
</div>
{/* Bottom Field Verification Disclaimer Footnote */}
<div className="flex items-center justify-between p-space-md bg-surface-container-low rounded-lg text-on-surface-variant font-label-md text-label-md">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-secondary text-sm">lock</span>
<span>Model Checksum: SHA-256: 8f4b0e91... • Partition Seed: 42 • Random Forest Estimators: 300</span>
</div>
<span className="text-primary font-semibold">AgriVision Scientific Validation Suite</span>
</div>
</div>
    </>
  )
}

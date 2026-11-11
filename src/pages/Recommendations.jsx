export default function Recommendations() {
  return (
    <>
<div className="flex flex-col w-full gap-space-xl">
{/* Disclaimer Notice Banner */}
<div className="relative overflow-hidden rounded-xl bg-surface-container-high p-space-md shadow-sm">
<div className="flex items-start gap-space-sm sm:gap-space-md">
<div className="flex-shrink-0 w-9 h-9 rounded-lg bg-surface-container-highest flex items-center justify-center text-secondary">
<span className="material-symbols-outlined text-lg">shield_with_heart</span>
</div>
<div className="flex flex-col gap-space-3xs min-w-0 pr-space-md">
<div className="flex items-center gap-space-xs">
<span className="font-label-md text-label-md tracking-wider text-on-surface-variant font-semibold">Advisory Protocol</span>
<span className="inline-block w-1.5 h-1.5 rounded-full bg-secondary"></span>
<span className="font-label-md text-label-md text-secondary font-medium">Verified R² 0.85 Model Scope</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
<strong className="font-semibold text-on-surface">Decision-Support Notice:</strong> Recommendations are generated from historical model feature interactions and crop baseline benchmarks. These observations serve as agronomic decision-support guidelines and do not constitute guaranteed agricultural yields or fixed chemical prescriptions.
        </p>
</div>
</div>
</div>
{/* Page Header Title Area */}
<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
<div className="flex flex-col gap-space-2xs">
<div className="flex items-center gap-space-xs text-on-surface-variant">
<span className="material-symbols-outlined text-sm text-secondary">tune</span>
<span className="font-label-md text-label-md uppercase tracking-widest text-secondary font-semibold">Agronomic Intelligence Engine</span>
</div>
<h1 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold">Recommendations</h1>
<p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
        Practical insights based on your current prediction and provided inputs. Synthesizing random forest feature weights, regional soil profiles, and multi-decadal meteorological trends.
      </p>
</div>
{/* Active Input Quick Snapshot Summary */}
<div className="flex items-center gap-space-sm bg-surface-container-lowest p-space-sm rounded-xl shadow-sm self-start lg:self-auto">
<div className="flex flex-col border-r border-surface-container pr-space-sm">
<span className="font-label-md text-label-md text-on-surface-variant">Crop Scenario</span>
<span className="font-headline-sm text-headline-sm text-primary font-bold">Kharif Rice</span>
</div>
<div className="flex flex-col border-r border-surface-container px-space-sm">
<span className="font-label-md text-label-md text-on-surface-variant">Predicted Yield</span>
<span className="font-headline-sm text-headline-sm text-secondary font-bold">3.21 <span className="font-body-sm text-body-sm font-normal text-on-surface-variant">t/ha</span></span>
</div>
<div className="flex flex-col pl-space-xs">
<span className="font-label-md text-label-md text-on-surface-variant">Regional Drift</span>
<span className="font-headline-sm text-headline-sm text-primary font-bold">+12.6%</span>
</div>
</div>
</div>
{/* Main Diagnostic Cards Grid */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
{/* Card 1: Soil Insight Card */}
<div className="group relative flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-lg shadow-sm hover:shadow-md transition-all duration-200">
<div className="flex flex-col gap-space-md">
{/* Card Top Bar */}
<div className="flex items-start justify-between gap-space-sm">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary group-hover:bg-primary-fixed transition-colors">
<span className="material-symbols-outlined text-secondary">potted_plant</span>
</div>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Edaphic Factors</span>
<span className="font-headline-sm text-headline-sm text-on-surface font-semibold">Review Nitrogen Balance</span>
</div>
</div>
{/* Amber / Warm Priority Tag */}
<span className="inline-flex items-center gap-1 px-space-sm py-space-3xs rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-label-md font-bold">
<span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container"></span>
            Review
          </span>
</div>
{/* Description */}
<p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
          The nitrogen level provided (<span className="font-semibold text-on-surface">140 kg/ha</span>) is situated in the upper quartile for Kharif Rice cultivation in this regional zone. Within the Random Forest model, Nitrogen accounts for <span className="font-semibold text-primary">26.26%</span> of feature split weight. Review your field nitrogen schedule alongside local extension service guidelines to ensure balanced vegetative vs reproductive growth.
        </p>
{/* Context Metric Visual Spark */}
<div className="bg-surface-container-low rounded-lg p-space-sm flex flex-col gap-space-2xs">
<div className="flex justify-between items-center font-label-md text-label-md">
<span className="text-on-surface-variant">Nitrogen Saturation Relative to Baseline</span>
<span className="font-semibold text-on-surface">78th Percentile</span>
</div>
<div className="w-full h-2 rounded-full bg-surface-variant overflow-hidden flex">
<div className="h-full bg-secondary" style={{ width: '78%' }}></div>
</div>
<div className="flex justify-between font-label-md text-label-md text-on-surface-variant pt-space-3xs">
<span>Zone Min (60)</span>
<span>Target Median (105)</span>
<span className="text-primary font-semibold">Current (140)</span>
</div>
</div>
</div>
{/* Card Action Link */}
<div className="pt-space-md mt-space-sm flex items-center justify-between">
<button className="inline-flex items-center gap-space-xs font-body-sm text-body-sm font-semibold text-secondary hover:text-primary transition-colors">
<span>Compare Regional Soil Benchmarks</span>
<span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
</button>
<span className="font-label-md text-label-md text-on-surface-variant">Feature Weight: 0.26</span>
</div>
</div>
{/* Card 2: Weather Insight Card */}
<div className="group relative flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-lg shadow-sm hover:shadow-md transition-all duration-200">
<div className="flex flex-col gap-space-md">
{/* Card Top Bar */}
<div className="flex items-start justify-between gap-space-sm">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary group-hover:bg-primary-fixed transition-colors">
<span className="material-symbols-outlined text-secondary">cloud</span>
</div>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Atmospheric Baseline</span>
<span className="font-headline-sm text-headline-sm text-on-surface font-semibold">Precipitation &amp; Thermal Alignment</span>
</div>
</div>
{/* Dark Green Priority Tag */}
<span className="inline-flex items-center gap-1 px-space-sm py-space-3xs rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md font-bold">
<span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
            Important
          </span>
</div>
{/* Description */}
<p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
          Total seasonal rainfall (<span className="font-semibold text-on-surface">1,150 mm</span>) and mean temperature (<span className="font-semibold text-on-surface">27.5 °C</span>) align favorably with optimal Kharif paddy maturation curves. Rainfall variability is the second most sensitive environmental parameter in our model validation set. Maintain field water retention monitoring during panicle initiation.
        </p>
{/* Inline Data Visual: Bioclimatic Curve Indicator */}
<div className="bg-surface-container-low rounded-lg p-space-sm flex items-center justify-between gap-space-sm">
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant">Thermal Climatology Status</span>
<span className="font-body-sm text-body-sm font-semibold text-on-surface">Thermal Regime: Highly Favorable (27.5°C)</span>
</div>
<div className="flex-shrink-0">
{/* Inline SVG Gauge Micro-chart */}
<svg className="w-16 h-8" fill="none" viewBox="0 0 64 32">
<path className="text-surface-variant" d="M 4 28 A 24 24 0 0 1 60 28" stroke="currentColor" strokeLinecap="round" strokeWidth="5"></path>
<path className="text-secondary" d="M 4 28 A 24 24 0 0 1 48 10" stroke="currentColor" strokeLinecap="round" strokeWidth="5"></path>
</svg>
</div>
</div>
</div>
{/* Card Action Link */}
<div className="pt-space-md mt-space-sm flex items-center justify-between">
<button className="inline-flex items-center gap-space-xs font-body-sm text-body-sm font-semibold text-secondary hover:text-primary transition-colors">
<span>View Historical Weather Trends</span>
<span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
</button>
<span className="font-label-md text-label-md text-on-surface-variant">Feature Weight: 0.22</span>
</div>
</div>
{/* Card 3: Yield Insight Card */}
<div className="group relative flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-lg shadow-sm hover:shadow-md transition-all duration-200">
<div className="flex flex-col gap-space-md">
{/* Card Top Bar */}
<div className="flex items-start justify-between gap-space-sm">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary group-hover:bg-primary-fixed transition-colors">
<span className="material-symbols-outlined text-secondary">trending_up</span>
</div>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Predictive Telemetry</span>
<span className="font-headline-sm text-headline-sm text-on-surface font-semibold">Yield Variance Against Regional Averages</span>
</div>
</div>
{/* Blue-gray / Neutral Pill */}
<span className="inline-flex items-center gap-1 px-space-sm py-space-3xs rounded-full bg-surface-container-high text-on-surface-variant font-label-md text-label-md font-semibold">
            Informational
          </span>
</div>
{/* Description */}
<p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
          The predicted yield of <span className="font-semibold text-primary">3.21 t/ha</span> exceeds the 1997–2018 historical state baseline of <span className="font-semibold text-on-surface">2.85 t/ha</span> by approximately <span className="font-semibold text-secondary">+12.6%</span>. This indicates that the combination of favorable seasonal inputs and soil nutrient levels falls into the upper tier of historically documented crop cycles.
        </p>
{/* Inline Yield Distribution Bar Chart */}
<div className="bg-surface-container-low rounded-lg p-space-sm flex flex-col gap-space-xs">
<div className="flex items-center justify-between font-label-md text-label-md text-on-surface-variant">
<span>Historical Quartiles (1997–2018)</span>
<span className="text-secondary font-semibold">Model Pred: 3.21 t/ha</span>
</div>
{/* SVG Distribution Graphic */}
<div className="w-full flex items-center justify-center py-1">
<svg className="w-full h-8" fill="none" preserveAspectRatio="none" viewBox="0 0 300 32">
{/* Distribution curve */}
<path className="text-outline-variant" d="M0 28 C 40 28, 80 26, 120 12 C 150 2, 160 2, 180 14 C 220 25, 260 28, 300 28" fill="none" stroke="currentColor" strokeWidth="2"></path>
{/* Baseline line */}
<line className="text-on-surface-variant" stroke="currentColor" strokeDasharray="2 2" strokeWidth="1.5" x1="140" x2="140" y1="4" y2="30"></line>
{/* Prediction line */}
<line className="text-secondary" stroke="currentColor" strokeWidth="2.5" x1="195" x2="195" y1="4" y2="30"></line>
<circle className="fill-secondary" cx="195" cy="4" r="3.5"></circle>
</svg>
</div>
<div className="flex justify-between font-label-md text-label-md text-on-surface-variant">
<span>Min: 1.4 t/ha</span>
<span>Historical Mean: 2.85 t/ha</span>
<span>Max: 3.9 t/ha</span>
</div>
</div>
</div>
{/* Card Action Link */}
<div className="pt-space-md mt-space-sm flex items-center justify-between">
<button className="inline-flex items-center gap-space-xs font-body-sm text-body-sm font-semibold text-secondary hover:text-primary transition-colors">
<span>Open Historical Yield Distribution</span>
<span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
</button>
<span className="font-label-md text-label-md text-on-surface-variant">Variance: +0.36 t/ha</span>
</div>
</div>
{/* Card 4: Soil pH & Micronutrient Observation Card */}
<div className="group relative flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-lg shadow-sm hover:shadow-md transition-all duration-200">
<div className="flex flex-col gap-space-md">
{/* Card Top Bar */}
<div className="flex items-start justify-between gap-space-sm">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary group-hover:bg-primary-fixed transition-colors">
<span className="material-symbols-outlined text-secondary">science</span>
</div>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Physicochemical Status</span>
<span className="font-headline-sm text-headline-sm text-on-surface font-semibold">Soil pH Stability</span>
</div>
</div>
{/* Informational Tag */}
<span className="inline-flex items-center gap-1 px-space-sm py-space-3xs rounded-full bg-surface-container-high text-on-surface-variant font-label-md text-label-md font-semibold">
            Informational
          </span>
</div>
{/* Description */}
<p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
          Inputted soil reaction (<span className="font-semibold text-on-surface">pH 6.4</span>) falls within the slightly acidic to neutral range (6.0–7.0) recognized for efficient phosphorus and potassium uptake in paddy soils. No severe nutrient lockup is signaled by this baseline parameter.
        </p>
{/* Visual pH Scale */}
<div className="bg-surface-container-low rounded-lg p-space-sm flex flex-col gap-space-2xs">
<div className="flex justify-between items-center font-label-md text-label-md">
<span className="text-on-surface-variant">Agronomic Reaction Index</span>
<span className="font-semibold text-secondary">pH 6.4 (Slightly Acidic)</span>
</div>
<div className="relative w-full h-3 rounded-full bg-surface-variant overflow-hidden flex items-center">
{/* pH Spectrum Indicator */}
<div className="w-1/3 h-full bg-tertiary-fixed"></div>
<div className="w-1/3 h-full bg-secondary-fixed"></div>
<div className="w-1/3 h-full bg-surface-container-highest"></div>
</div>
<div className="flex justify-between font-label-md text-label-md text-on-surface-variant pt-space-3xs">
<span>Acidic (&lt;5.5)</span>
<span className="text-primary font-semibold">Optimal Window (6.0 - 7.0)</span>
<span>Alkaline (&gt;7.5)</span>
</div>
</div>
</div>
{/* Card Action / Contextual Meta */}
<div className="pt-space-md mt-space-sm flex items-center justify-between">
<div className="flex items-center gap-space-2xs text-on-surface-variant">
<span className="material-symbols-outlined text-sm text-secondary">check_circle</span>
<span className="font-body-sm text-body-sm">P &amp; K Bioavailability Unrestricted</span>
</div>
<span className="font-label-md text-label-md text-on-surface-variant">Feature Weight: 0.14</span>
</div>
</div>
</div>
{/* Environmental & Crop Context Visual Anchor */}
<div className="grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
{/* Image 1: Field Condition Monitor */}
<div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-space-sm">
<div className="relative h-44 w-full overflow-hidden rounded-lg">
<img className="w-full h-full object-cover" data-alt="High-resolution aerial agricultural drone view of emerald green lush rice paddy terraces with precise irrigation canal management under calm natural morning daylight with deep green foliage colors and realistic soil terrain texture." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCJspjd1TNazKUyOQ3HHmm2UDSIAATwAfRigL5tARlvOd5QpD2YtWvEOaMPG1nkwF3PY5Ywv0Fa_Qz3ev9cxP2ep9JItXPQio_HLzgZ_wHSzN5NZ8H0fIFtn9eFcHoJELfnNxRMSqtvWkfAIcgaUTXSz15KqeGGlDXR5uwdUFlYeltNGeMcVR_GbjthP_Vw8BIiJTtjUD8rm4Pq5AyrSQfOFb9z8_lAe1Ti1CoOgm0_E9qydGsSsyXa6A" />
<span className="absolute top-2 left-2 px-space-xs py-space-3xs rounded-md bg-primary-container/80 backdrop-blur-md text-on-primary font-label-md text-label-md font-semibold">
          Canopy Vigour Benchmark
        </span>
</div>
<div className="flex flex-col gap-space-3xs">
<span className="font-headline-sm text-headline-sm text-primary font-bold">Kharif Phenology Status</span>
<p className="font-body-sm text-body-sm text-on-surface-variant">
          Historical phenological tracking correlates high mid-season vegetative index (NDVI 0.76) with targeted nitrogen splits before panicle development.
        </p>
</div>
</div>
{/* Image 2: Soil Laboratory / Assay Context */}
<div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-space-sm">
<div className="relative h-44 w-full overflow-hidden rounded-lg">
<img className="w-full h-full object-cover" data-alt="A clean modern scientific laboratory bench showing soil core samples in transparent glass cylinders, calibrated digital spectrometer equipment, and notebooks in a crisp agronomy research environment with natural daylight." src="https://lh3.googleusercontent.com/aida-public/AB6AXuAFUv7JKp1e3Zhej1wshDUL7hv-3q4S0INJnwGkg-jBI_FyIa1_WZHHOTDRzK2lWON5ShOeju4dbS44IlFh2OgYil7s_woOi_mUQ2qIxfXKnN1d70nT1Zk9RvkoJX07tBB1_GE61La3tyoYHlPdTSGOMydMjfdFO-4emTF18UgFoT2D8DvoA6yatQGKXoddirDT3gEn3Roy7ktSCu1YgE2ZmzKd3c-De-y4cQNL62nhl6CGKfBfyEE-rw" />
<span className="absolute top-2 left-2 px-space-xs py-space-3xs rounded-md bg-secondary/80 backdrop-blur-md text-on-secondary font-label-md text-label-md font-semibold">
          Regional Soil Core Calibration
        </span>
</div>
<div className="flex flex-col gap-space-3xs">
<span className="font-headline-sm text-headline-sm text-primary font-bold">NPK Equilibrium Matrix</span>
<p className="font-body-sm text-body-sm text-on-surface-variant">
          Laboratory regression datasets corroborate that phosphorus mobilization reaches maximal efficiency within the 6.2–6.8 pH range for alluvial basins.
        </p>
</div>
</div>
{/* Key Agronomic Parameters Quick Tile */}
<div className="relative overflow-hidden rounded-xl bg-primary text-on-primary p-space-lg shadow-sm flex flex-col justify-between">
<div className="flex flex-col gap-space-sm">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md text-on-primary-container uppercase tracking-wider">Model Split Dominance</span>
<span className="material-symbols-outlined text-secondary-fixed">analytics</span>
</div>
<span className="font-headline-lg text-headline-lg font-bold text-surface-container-lowest">Random Forest (R² 0.85)</span>
<p className="font-body-sm text-body-sm text-primary-fixed-dim leading-relaxed">
          The 4 top predictors governing this output are Nitrogen (26.2%), Seasonal Rainfall (22.4%), Phosphorus (18.1%), and Potassium (15.3%).
        </p>
</div>
<div className="flex flex-col gap-space-2xs pt-space-md">
<div className="flex justify-between items-center font-label-md text-label-md text-primary-fixed-dim">
<span>Overall Confidence Range</span>
<span className="text-secondary-fixed font-bold">95% CI [±0.24 t/ha]</span>
</div>
<div className="w-full h-1.5 rounded-full bg-on-primary/20 overflow-hidden">
<div className="h-full bg-secondary-fixed w-[85%]"></div>
</div>
</div>
</div>
</div>
{/* Bottom Decision Support Footer Note & Actions */}
<div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-lg">
<div className="flex items-start gap-space-sm max-w-3xl">
<span className="material-symbols-outlined text-secondary flex-shrink-0 mt-0.5">info</span>
<div className="flex flex-col gap-space-3xs">
<span className="font-headline-sm text-headline-sm text-on-surface font-semibold">Agronomic Extension Reminder</span>
<p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Recommendations are generated from the available model inputs and should be considered decision-support information. Always corroborate with on-ground agricultural extension specialists and soil testing lab assays.
        </p>
</div>
</div>
{/* Navigation & Exploration Buttons */}
<div className="flex flex-col sm:flex-row items-center gap-space-sm w-full lg:w-auto flex-shrink-0">
<button className="w-full sm:w-auto px-space-md py-space-sm rounded-lg bg-surface-container-low text-primary font-body-sm text-body-sm font-semibold hover:bg-surface-container-high transition-colors text-center">
        Predict for Another Scenario
      </button>
<button className="w-full sm:w-auto px-space-md py-space-sm rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-semibold hover:bg-primary-container transition-colors inline-flex items-center justify-center gap-space-xs shadow-sm">
<span>Explore Model Feature Importance</span>
<span className="material-symbols-outlined text-sm">trending_flat</span>
</button>
</div>
</div>
</div>
    </>
  )
}

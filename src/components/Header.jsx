import { BUTTON_ICON } from './buttonStyles.js'

const AVATAR_SRC =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDNzAiAp8FU4PwCxGWQtm4P_DX91bhVgh2SFavPKPRFU8E0chAGN-L1AeWRB6mLFhf6Q7MufRB_YRg0OalYkRXQNTQbxYPWoB5Mcv-EsLicSiZEqjpe2DlXErHLCTEmu7Dk72zLhhZ4JQdOjjwPULL6XseNQV3dklNc6dVhYZ-eWFEe7QSWONyP4tvFxdWi1twV9gQCrftH-Lfjwi8fF42X-7ZzHKUsrgCKLdPt_WJ68F4Q1xaovcFAuA'

export default function Header() {
  return (
    <header className="fixed top-0 left-0 md:left-[260px] right-0 h-16 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-space-md lg:px-space-xl">
      <div className="flex items-center gap-space-sm">
         <button aria-label="Open navigation" className={`${BUTTON_ICON} md:hidden`} type="button">
           <span aria-hidden="true" className="material-symbols-outlined text-base">menu</span>
        </button>
        <div className="hidden sm:flex items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant">
          <span className="hover:text-on-surface cursor-pointer">Platform</span>
          <span className="material-symbols-outlined text-xs">chevron_right</span>
          <span className="text-on-surface font-semibold">Agronomic Intelligence</span>
        </div>
      </div>
      <div className="flex items-center gap-space-sm">
        <div className="hidden lg:flex items-center gap-space-xs px-space-sm py-space-2xs rounded-full bg-surface-container font-label-md text-label-md text-on-surface-variant">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
          <span>Trained on 1997–2018 Data (Test: 2019)</span>
        </div>
        <div className="hidden sm:flex items-center gap-space-xs px-space-sm py-space-2xs rounded-full bg-primary-fixed text-on-primary-fixed font-label-md text-label-md font-semibold">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
          <span>Model Status: Active (R² 0.85)</span>
        </div>
        <div className="relative">
           <button aria-label="Notifications" className={BUTTON_ICON} type="button">
             <span aria-hidden="true" className="material-symbols-outlined text-base">notifications</span>
          </button>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full ring-2 ring-surface-container-lowest"></span>
        </div>
        <img alt="Profile" className="w-8 h-8 rounded-full object-cover md:hidden" src={AVATAR_SRC} />
      </div>
    </header>
  )
}

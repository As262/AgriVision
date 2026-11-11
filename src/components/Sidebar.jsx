import { Link, useLocation } from 'react-router-dom'
import { BUTTON_ICON } from './buttonStyles.js'

const LOGO_SRC =
  'https://lh3.googleusercontent.com/aida/AEtjO1VppepUTAxAQgonoJ7XMxdrmqq7MKQX1O1gWOrNNGDE6AD6JlBfIVkExPK4fVgSH6qdpg6bu-OcXj3s-MZpOYfaLLetpua6gLKzvOrDyx66O8Y8rvutSj9U9g8-Q8D0Vo9b56RQVbiDW6w5ZqTaXL2UXp2AaATWCjO0YKueYvjsjDh11kSs4jI_QwSJ-tCRquzZ5qOoN6GlOCTnnduT2oaDwzCztXp1-CI5Az5se2zSyU2WN9RqbaTvFMzc'
const AVATAR_SRC =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDNzAiAp8FU4PwCxGWQtm4P_DX91bhVgh2SFavPKPRFU8E0chAGN-L1AeWRB6mLFhf6Q7MufRB_YRg0OalYkRXQNTQbxYPWoB5Mcv-EsLicSiZEqjpe2DlXErHLCTEmu7Dk72zLhhZ4JQdOjjwPULL6XseNQV3dklNc6dVhYZ-eWFEe7QSWONyP4tvFxdWi1twV9gQCrftH-Lfjwi8fF42X-7ZzHKUsrgCKLdPt_WJ68F4Q1xaovcFAuA'

const NAV = [
  { to: '/', icon: 'potted_plant', label: 'Dashboard', match: ['/'] },
  { to: '/yield-prediction', icon: 'trending_up', label: 'Yield Prediction', match: ['/yield-prediction', '/prediction-result'] },
  { to: '/recommendations', icon: 'lightbulb', label: 'Recommendations', match: ['/recommendations'] },
  { to: '/insights', icon: 'bar_chart', label: 'Insights', match: ['/insights'] },
]

const SETTINGS_ITEM = { to: '/settings', icon: 'settings', label: 'Settings', match: ['/settings'] }

const BASE = 'flex items-center gap-space-sm px-space-md py-space-sm transition-colors rounded-lg'
const ACTIVE = 'bg-primary-container text-on-primary font-body-md font-semibold'
const INACTIVE = 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'

function NavItem({ item, active }) {
  return (
    <Link
      aria-current={active ? 'page' : undefined}
      className={`${BASE} ${active ? ACTIVE : INACTIVE}`}
      to={item.to}
    >
      <span className="material-symbols-outlined text-secondary">{item.icon}</span>
      <span className="font-body-md text-body-md">{item.label}</span>
    </Link>
  )
}

export default function Sidebar() {
  const { pathname } = useLocation()
  const isActive = (item) => item.match.includes(pathname)

  return (
    <aside className="fixed left-0 top-0 h-full w-[260px] bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex flex-col justify-between hidden md:flex">
      <div className="flex flex-col">
        <div className="p-space-lg flex flex-col gap-space-xs">
          <div className="flex items-center gap-space-sm">
            <img alt="AgriVision AI Logo" className="h-8 w-auto object-contain" src={LOGO_SRC} />
            <span className="font-headline-sm text-headline-sm text-primary">AgriVision AI</span>
          </div>
          <div>
            <span className="inline-flex items-center px-space-xs py-space-3xs rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md">
              ML Decision Support
            </span>
          </div>
        </div>
        <nav className="flex flex-col gap-space-2xs px-space-sm">
          {NAV.map((item) => (
            <NavItem key={item.to} item={item} active={isActive(item)} />
          ))}
          <div className="h-px bg-surface-container my-space-xs"></div>
          <NavItem item={SETTINGS_ITEM} active={isActive(SETTINGS_ITEM)} />
        </nav>
      </div>
       <div className="p-space-md bg-surface-container-low m-space-sm rounded-lg flex items-center justify-between">
         <div className="flex min-w-0 flex-1 items-center gap-space-xs">
           <img alt="Profile" className="w-8 h-8 shrink-0 rounded-full object-cover" src={AVATAR_SRC} />
           <div className="flex min-w-0 flex-col">
             <span className="font-body-sm text-body-sm font-semibold text-on-surface leading-tight">Dr. Sarah Chen</span>
             <span className="font-label-md text-label-md text-on-surface-variant whitespace-normal break-words">
               Senior Agronomist / ML Lead
             </span>
           </div>
         </div>
         <button aria-label="Notifications" className={`${BUTTON_ICON} shrink-0`} type="button">
           <span aria-hidden="true" className="material-symbols-outlined text-base">notifications</span>
         </button>
      </div>
    </aside>
  )
}

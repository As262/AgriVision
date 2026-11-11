import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import Header from '../components/Header.jsx'

// Mirrors the Stitch export body structure:
// <body class="bg-surface font-body-md text-on-surface antialiased">
//   <aside/> <div class="md:pl-[260px] ..."> <header/> <main class="..."> {page} </main> </div>
export default function AppShell() {
  return (
    <div className="bg-surface font-body-md text-on-surface antialiased">
      <Sidebar />
      <div className="md:pl-[260px] flex flex-col min-h-screen">
        <Header />
        <main className="relative w-full pt-16 bg-surface min-h-[calc(100vh-4rem)] px-gutter-sm md:px-gutter-md lg:px-gutter-lg py-space-lg">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

import React, { useEffect, useRef } from 'react'
import type { DashboardNavItemId } from './types'

interface SidebarProps {
  username?: string
  userRole?: 'admin' | 'agent' | 'viewer'
  activeNav?: DashboardNavItemId
  onSelectNav?: (navId: DashboardNavItemId) => void
  onSignOut: () => void
  onChangePassword?: () => void
  signingOut?: boolean
  /** Phones only: whether the slide-out menu is open. Ignored at md and wider. */
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({
  username = 'datacatalyst',
  userRole,
  activeNav = 'overview',
  onSelectNav,
  onSignOut,
  onChangePassword,
  signingOut = false,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const asideRef = useRef<HTMLElement>(null)
  const onCloseMobileRef = useRef(onCloseMobile)
  useEffect(() => { onCloseMobileRef.current = onCloseMobile })

  useEffect(() => {
    if (!mobileOpen) return
    const opener = document.activeElement as HTMLElement | null
    // Wait a frame: the menu is still hidden in the render that opens it.
    const frame = requestAnimationFrame(() => asideRef.current?.querySelector<HTMLElement>('button')?.focus())
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobileRef.current?.()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', handleKeyDown)
      opener?.focus()
    }
  }, [mobileOpen])

  const handleLinkClick = (e: React.MouseEvent, navId: DashboardNavItemId) => {
    e.preventDefault()
    if (onSelectNav) {
      onSelectNav(navId)
    }
  }

  const isViewer = userRole === 'viewer'

  return (
    <>
    {mobileOpen && (
      <div className="md:hidden fixed inset-0 z-30 bg-slate-900/40" aria-hidden="true" onClick={onCloseMobile} />
    )}
    <aside
      id="app-sidebar"
      ref={asideRef}
      aria-label="Main menu"
      className={`fixed inset-y-0 left-0 z-40 w-64 max-w-[85vw] shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between overflow-y-auto px-4 py-5 select-none font-sans duration-200 md:static md:z-10 md:max-w-none md:translate-x-0 md:visible ${
        mobileOpen ? 'translate-x-0 visible shadow-xl transition-[translate]' : '-translate-x-full invisible transition-[translate,visibility]'
      }`}
    >
      <div className="flex flex-col gap-6">
        {/* Brand Header */}
        <div className="px-2">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight text-slate-900 font-['Manrope',sans-serif]">
              DataAxcess
            </span>
          </div>
          <div className="text-xs font-medium text-slate-600 mt-0.5">
            ANAM COMPLIANCE CONSOLE
          </div>
        </div>

        {/* Main Workspace Section */}
        {!isViewer && (
          <div>
            <div className="text-xs font-semibold text-slate-400 px-2 mb-2">
              MAIN WORKSPACE
            </div>
            <nav className="flex flex-col gap-1">
              {/* Overview / Analytics (Active) */}
              <button
                type="button"
                onClick={(e) => handleLinkClick(e, 'overview')}
                className={`flex items-center justify-between w-full px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeNav === 'overview'
                    ? 'bg-[#4c39f5] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
                title="Overview & Analytics Dashboard"
              >
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 shrink-0 text-slate-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                  <span>Overview / Analytics</span>
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => handleLinkClick(e, 'audit')}
                className={`flex items-center justify-between w-full px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  activeNav === 'audit'
                    ? 'bg-[#4c39f5] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                  <span>Compliance Audit</span>
                </div>
              </button>
            </nav>
          </div>
        )}

        {/* Quick Tools Section */}
        <div>
          <div className="text-xs font-semibold text-slate-400 px-2 mb-2">
            QUICK TOOLS
          </div>
          <nav className="flex flex-col gap-1">
            {/* + New Invoice */}
            {!isViewer && (
              <button
                type="button"
                onClick={(e) => handleLinkClick(e, 'new_invoice')}
                className={`flex items-center justify-between w-full px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  activeNav === 'new_invoice'
                    ? 'bg-[#4c39f5] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  <span>New Invoice</span>
                </div>
              </button>
            )}

            {/* View All Invoices */}
            <button
              type="button"
              onClick={(e) => handleLinkClick(e, 'view_all_invoices')}
              className={`flex items-center justify-between w-full px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                activeNav === 'view_all_invoices'
                  ? 'bg-[#4c39f5] text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
                <span>View All Invoices</span>
              </div>
            </button>

            {userRole === 'admin' && (
              <button
                type="button"
                onClick={(e) => handleLinkClick(e, 'archived_invoices')}
                className={`flex items-center justify-between w-full px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  activeNav === 'archived_invoices'
                    ? 'bg-[#4c39f5] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h18v4.25H3zM5 8.75v10.5h14V8.75m-9 4.25h4" />
                  </svg>
                  <span>Archived Invoices</span>
                </div>
              </button>
            )}

            {/* Manage Team */}
            {userRole !== 'agent' && !isViewer && (
              <button
                type="button"
                onClick={(e) => handleLinkClick(e, 'manage_team')}
                className={`flex items-center justify-between w-full px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  activeNav === 'manage_team'
                    ? 'bg-[#4c39f5] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                  </svg>
                  <span>Manage Team</span>
                </div>
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Footer Area: User Card & Sign Out */}
      <div className="pt-4 border-t border-slate-200 flex flex-col gap-3">
        {/* User Chip: Role tag removed */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-8 h-8 bg-slate-100 border border-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0">
            {username.slice(0, 1).toUpperCase()}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-slate-800 truncate">
              {username}
            </span>
          </div>
        </div>

        {onChangePassword && (
          <button
            type="button"
            onClick={onChangePassword}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
            </svg>
            <span>Change password</span>
          </button>
        )}

        {/* Secure Sign Out Button */}
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold text-white bg-[#4c39f5] hover:bg-[#3829cb] transition-colors disabled:opacity-50 cursor-pointer"
          >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
          </svg>
          <span>{signingOut ? 'Signing out…' : 'Secure Sign Out'}</span>
        </button>
      </div>
    </aside>
    </>
  )
}

import { useEffect, useState } from 'react'
import { List } from '@phosphor-icons/react'
import './App.css'
import { getSession, signOutRequest } from './features/auth/api'
import type { User } from './features/auth/types'
import { InvoiceLedger } from './features/invoices/InvoiceLedger'
import { ArchivedInvoices } from './features/invoices/ArchivedInvoices'
import { InvoiceForm } from './features/invoices/InvoiceForm'
import { UserManagement } from './features/users/UserManagement'
import { Sidebar } from './features/dashboard/Sidebar'
import { ClearanceDashboard } from './features/dashboard/ClearanceDashboard'
import type { DashboardNavItemId } from './features/dashboard/types'
import { ComplianceAudit } from './features/compliance/ComplianceAudit'
import HomePage from './features/landing/HomePage'
import { ChangePasswordForm } from './features/auth/ChangePasswordForm'

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)
  const [message, setMessage] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [activeView, setActiveView] = useState<'dashboard' | 'audit' | 'list' | 'archived' | 'create' | 'team'>('dashboard')
  const [activeNav, setActiveNav] = useState<DashboardNavItemId>('overview')
  const [unauthorizedNav, setUnauthorizedNav] = useState<DashboardNavItemId | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [changePasswordOpen, setChangePasswordOpen] = useState(false)

  useEffect(() => {
    getSession()
      .then((signedInUser) => {
        setUser(signedInUser)
        if (signedInUser?.role === 'viewer') {
          setActiveView('list')
          setActiveNav('view_all_invoices')
        }
      })
      .catch(() => setMessage('Unable to connect to the sign-in service.'))
      .finally(() => setChecking(false))
  }, [])

  async function handleSignOut() {
    setSigningOut(true)
    setMessage('')
    try {
      await signOutRequest()
      setUser(null)
      setMessage('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not sign out.')
    } finally {
      setSigningOut(false)
    }
  }

  const handleNavSelect = (navId: DashboardNavItemId) => {
    setMenuOpen(false)
    if (user?.role === 'viewer') {
      if (navId !== 'view_all_invoices') return
      setActiveNav('view_all_invoices')
      setActiveView('list')
      setUnauthorizedNav(null)
      return
    }
    setActiveNav(navId)
    setUnauthorizedNav(null)
    if (navId === 'manage_team') {
      if (!user || user.role !== 'admin') {
        setUnauthorizedNav('manage_team')
        return
      }
      setActiveView('team')
      return
    }
    if (navId === 'archived_invoices') {
      if (user?.role !== 'admin') return
      setActiveView('archived')
      return
    }
    if (navId === 'overview') {
      setActiveView('dashboard')
    } else if (navId === 'audit') {
      setActiveView('audit')
    } else if (navId === 'view_all_invoices') {
      setActiveView('list')
    } else if (navId === 'new_invoice') {
      setActiveView('create')
    }
  }

  // 1. Loading check
  if (checking) {
    return (
      <main className="page">
        <p className="loading">Checking your secure session…</p>
      </main>
    )
  }

  // 2. Public marketing homepage and portal sign-in modal
  if (!user) {
    return <><HomePage onSignedIn={(signedInUser) => { setMessage(''); setUser(signedInUser); if (signedInUser.role === 'viewer') { setActiveView('list'); setActiveNav('view_all_invoices') } }} />{message && <p className="session-alert" role="alert">{message}</p>}</>
  }

  // 3. Logged in: Replaces old dashboard with modern Clearance Analytics console
  return (
    <div className="flex h-dvh overflow-hidden bg-[#f8fafc] text-slate-800 antialiased font-sans">
      <Sidebar
        username={user.username}
        userRole={user.role}
        activeNav={activeNav}
        onSelectNav={handleNavSelect}
        onSignOut={handleSignOut}
        onChangePassword={() => { setMenuOpen(false); setChangePasswordOpen(true) }}
        signingOut={signingOut}
        mobileOpen={menuOpen}
        onCloseMobile={() => setMenuOpen(false)}
      />

      <div className="flex flex-1 min-w-0 min-h-0 flex-col [&>*]:min-h-0">
      <header className="md:hidden flex shrink-0 items-center gap-2 h-14 px-2 bg-white border-b border-slate-200">
        <button
          type="button"
          className="inline-flex items-center justify-center w-11 h-11 text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="Open menu"
          aria-controls="app-sidebar"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <List className="w-6 h-6" aria-hidden="true" />
        </button>
        <span className="text-lg font-bold tracking-tight text-slate-900 font-['Manrope',sans-serif]">DataAxcess</span>
      </header>

      {user.role !== 'viewer' && activeView === 'dashboard' && (
        <ClearanceDashboard
          onViewAllInvoices={() => {
            setActiveView('list')
            setActiveNav('view_all_invoices')
          }}
        />
      )}

      {user.role !== 'viewer' && activeView === 'audit' && <ComplianceAudit user={user} />}

      {activeView === 'list' && (
        <div className="flex flex-1 flex-col p-4 md:p-6 bg-slate-50 overflow-y-auto">
          <div className="flex flex-1 min-h-0 flex-col w-full max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              {user.role !== 'viewer' && (
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 py-1.5 px-3 bg-white border border-slate-300 rounded shadow-sm transition-all cursor-pointer"
                  onClick={() => { setActiveView('dashboard'); setActiveNav('overview') }}
                >
                  ← Back to Clearance Analytics
                </button>
              )}
              {user.role !== 'viewer' && (
                <button
                  type="button"
                  className="button primary compact"
                  onClick={() => { setActiveView('create'); setActiveNav('new_invoice') }}
                >
                  + New invoice
                </button>
              )}
            </div>
            <InvoiceLedger key="ledger" readOnly={user.role === 'viewer'} />
          </div>
        </div>
      )}

      {user.role === 'admin' && activeView === 'archived' && (
        <div className="flex flex-1 flex-col p-4 md:p-6 bg-slate-50 overflow-y-auto">
          <div className="flex flex-1 min-h-0 flex-col w-full max-w-[1600px] mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h1 className="text-lg font-bold text-slate-900">Archived Invoices</h1>
                <p className="text-xs text-slate-600">Invoices past their expiration date</p>
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 py-1.5 px-3 bg-white border border-slate-300 rounded shadow-sm transition-all cursor-pointer"
                onClick={() => { setActiveView('dashboard'); setActiveNav('overview') }}
              >
                ← Back to Clearance Analytics
              </button>
            </div>
            <ArchivedInvoices key="archived-invoices" />
          </div>
        </div>
      )}

      {user.role !== 'viewer' && activeView === 'create' && (
        <div className="flex-1 p-4 md:p-6 bg-slate-50 overflow-y-auto">
            <div className="max-w-[1600px] mx-auto">
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 py-1.5 px-3 bg-white border border-slate-300 rounded shadow-sm transition-all cursor-pointer"
                onClick={() => { setActiveView('dashboard'); setActiveNav('overview') }}
              >
                ← Back to Clearance Analytics
              </button>
            </div>
            <InvoiceForm
              onCreated={() => { setActiveView('list'); setActiveNav('view_all_invoices') }}
              onCancel={() => { setActiveView('dashboard'); setActiveNav('overview') }}
            />
          </div>
        </div>
      )}

      {user.role === 'admin' && activeView === 'team' && (
        <div className="flex flex-1 flex-col p-4 md:p-6 bg-slate-50 overflow-y-auto">
          <div className="flex flex-1 min-h-0 flex-col w-full max-w-6xl mx-auto">
            <UserManagement currentUserId={user?.id ?? null} onBack={() => { setActiveView('dashboard'); setActiveNav('overview') }} />
          </div>
        </div>
      )}

      {unauthorizedNav === 'manage_team' && (
        <div className="flex-1 p-4 md:p-6 bg-slate-50 overflow-y-auto font-sans text-slate-900">
          <div className="max-w-xl mx-auto">
            <div className="bg-white border border-red-100 rounded-lg p-6 text-center" role="alert">
              <h2 className="text-lg font-bold text-red-900 mb-2">Manage Team is restricted to administrators.</h2>
              <p className="text-sm text-slate-600 mb-4">Your account does not have permission to manage team members.</p>
              <button
                type="button"
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                onClick={() => { setUnauthorizedNav(null); setActiveView('dashboard'); setActiveNav('overview') }}
              >
                Back to Clearance Analytics
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
      <ChangePasswordForm open={changePasswordOpen} onClose={() => setChangePasswordOpen(false)} />
    </div>
  )
}

export default App

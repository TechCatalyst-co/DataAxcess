import { PencilSimple, Trash, Key } from '@phosphor-icons/react'
import { useFitPaging } from '../../hooks/useFitPaging'
import { useRef, useState } from 'react'
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  useResetPassword,
  type TeamUser,
} from './useUsers'
import { UserForm } from './UserForm'
import { DeleteConfirmation } from './DeleteConfirmation'
import { ResetPasswordForm } from './ResetPasswordForm'
import type { UserFilters } from './types'
import { Pagination } from '../../components/Pagination'
import { SearchClearButton } from '../../components/SearchClearButton'

type UserManagementProps = {
  currentUserId?: string | null
  onBack?: () => void
}

function formatDate(value: string | null) {
  if (!value) return '—'
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.valueOf()) ? '—' : new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(date)
}

function roleBadge(role: 'admin' | 'agent' | 'viewer') {
  if (role === 'admin') return 'px-2 py-0.5 rounded text-xs font-bold bg-slate-900 text-white'
  if (role === 'viewer') return 'px-2 py-0.5 rounded text-xs font-bold bg-blue-50 text-blue-700'
  return 'px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-700'
}

export function UserManagement({ currentUserId, onBack }: UserManagementProps) {
  const { tableRef, page, pageSize, setPage } = useFitPaging(53)
  const [filters, setFilters] = useState<UserFilters>({ q: '', role: 'all' })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<TeamUser | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [usernameToDelete, setUsernameToDelete] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false)
  const [resetPasswordUserId, setResetPasswordUserId] = useState<string | null>(null)
  const [resetPasswordError, setResetPasswordError] = useState<string | null>(null)

  const { data: userPage, isLoading, error, refetch } = useUsers(filters, page, pageSize)
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const deleteUser = useDeleteUser()
  const resetPassword = useResetPassword()

  const users = userPage?.items ?? []
  const total = userPage?.total ?? 0
  const totalPages = userPage?.totalPages ?? 1
  const loading = (isLoading || pageSize == null) && !userPage

  const queryErrorMessage = error instanceof Error ? error.message : error ?? ''
  const displayError = queryErrorMessage || deleteError || resetPasswordError || undefined

  const searchInputRef = useRef<HTMLInputElement>(null)
  const handleSearch = (value: string) => {
    setFilters({ ...filters, q: value })
    setPage(1)
  }

  const handleCreate = () => {
    setEditingUser(null)
    setDialogOpen(true)
  }
  const handleEdit = (user: TeamUser) => {
    setEditingUser(user)
    setDialogOpen(true)
  }
  const handleSave = () => {
    setDialogOpen(false)
    setEditingUser(null)
    void refetch()
  }
  const handleDelete = (id: string, username: string) => {
    setPendingDeleteId(id)
    setUsernameToDelete(username)
  }
  const handleCancelDelete = () => {
    setPendingDeleteId(null)
    setUsernameToDelete(null)
  }
  const handleConfirmedDelete = async (id: string) => {
    setDeleteError(null)
    try {
      await deleteUser.mutateAsync(id)
      setPendingDeleteId(null)
      setUsernameToDelete(null)
      setPage(1)
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete user.')
    }
  }

  const handleResetPasswordOpen = (id: string) => {
    setResetPasswordUserId(id)
    setResetPasswordOpen(true)
  }
  const handleResetPasswordClose = () => {
    setResetPasswordOpen(false)
    setResetPasswordUserId(null)
  }
  const handleSaveResetPassword = async (password: string) => {
    if (resetPasswordUserId == null) return
    setResetPasswordError(null)
    try {
      await resetPassword.mutateAsync({ id: resetPasswordUserId, password })
      setResetPasswordOpen(false)
      setResetPasswordUserId(null)
      void refetch()
    } catch (error) {
      setResetPasswordError(error instanceof Error ? error.message : 'Could not reset password.')
    }
  }

  const isOwnRow = (id: string) => currentUserId != null && id === currentUserId

  return (
    <div className="flex flex-1 min-h-0 flex-col font-sans text-slate-900">
      <div className="flex flex-1 min-h-0 flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 sm:mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-['Manrope',sans-serif] m-0 leading-tight tracking-tight">Manage Team</h1>
            <p className="text-xs text-slate-500 mt-1">Add, edit, and control team member access.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 py-1.5 px-3 bg-white border border-slate-300 rounded shadow-sm transition-all cursor-pointer"
              onClick={onBack}
            >
              ← Back to Clearance Analytics
            </button>
          </div>
        </div>

        {displayError && (
          <div className="mb-4 p-3 rounded bg-red-50 border border-red-100 text-sm text-red-700" role="alert">
            {displayError}
            <button
              type="button"
              className="ml-3 text-xs underline underline-offset-2 hover:text-red-900"
              onClick={() => void refetch()}
            >
              Retry
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-semibold text-slate-500">Search</span>
            <div className="relative w-full sm:w-64 min-w-0">
              <input
                ref={searchInputRef}
                type="text"
                aria-label="Search users"
                placeholder="Search username, name…"
                value={filters.q}
                onChange={(e) => handleSearch(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Escape' && filters.q) handleSearch('') }}
                className="w-full min-w-0 pl-3 pr-8 py-2 text-xs border border-slate-200 rounded focus:ring-2 focus:ring-[#4c39f5] outline-none"
              />
              <SearchClearButton
                visible={Boolean(filters.q)}
                onClear={() => handleSearch('')}
                inputRef={searchInputRef}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-5 h-5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              />
            </div>
          </div>
          <div className="flex items-center sm:justify-end sm:flex-1">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#4c39f5] hover:bg-[#3829cb] rounded transition-colors disabled:opacity-50 cursor-pointer"
              onClick={handleCreate}
              disabled={createUser.isPending}
            >
              {createUser.isPending ? 'Creating…' : '+ Add user'}
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-[320px] flex-col bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div ref={tableRef} className="flex-1 min-h-0 overflow-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-tight [&>th]:sticky [&>th]:top-0 [&>th]:z-[1] [&>th]:bg-slate-50">
                <th className="py-3 px-4">Username</th>
                <th className="py-3 px-4">Full name</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading && (
                <tr><td colSpan={5} className="py-8 text-center text-slate-400">Loading team members…</td></tr>
              )}
              {!loading && users.length === 0 && (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">No team members found.</td></tr>
              )}
              {!loading &&
                users.map((user) => (
                  <tr key={user.id} data-row className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-medium text-slate-900">{user.username}</td>
                    <td className="py-3 px-4 text-slate-700">{user.fullName}</td>
                    <td className="py-3 px-4"><span className={roleBadge(user.role)}>{user.role}</span></td>
                    <td className="py-3 px-4 text-slate-500">{formatDate(user.createdAt)}</td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Edit user"
                          onClick={() => handleEdit(user)}
                          disabled={updateUser.isPending || deleteUser.isPending}
                        >
                          <PencilSimple className="w-4 h-4" />
                        </button>
                        {isOwnRow(user.id) ? (
                          <button
                            type="button"
                            className="p-1.5 text-slate-400 cursor-not-allowed transition-all disabled:opacity-50"
                            title="Cannot remove your own account."
                            disabled
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        ) : pendingDeleteId === user.id ? null : (
                          <button
                            type="button"
                            className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete user"
                            onClick={() => handleDelete(user.id, user.username)}
                            disabled={deleteUser.isPending}
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          className="p-1.5 text-[#4c39f5] hover:text-[#3829cb] hover:bg-[#eeecff] rounded transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Reset password"
                          onClick={() => handleResetPasswordOpen(user.id)}
                          disabled={resetPassword.isPending || deleteUser.isPending}
                        >
                          <Key className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
          </div>

          {!loading && users.length > 0 && (
            <div className="border-t border-slate-100 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                Showing {users.length} of {total.toLocaleString()} members
              </span>
              <Pagination
                page={page}
                totalPages={userPage ? totalPages : undefined}
                disabled={loading}
                onPageChange={setPage}
                className="flex flex-wrap items-center gap-2"
                buttonClassName="px-3 py-1.5 text-xs border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                labelClassName="text-xs text-slate-500"
              />
            </div>
          )}
        </div>

        {pendingDeleteId != null && usernameToDelete != null && (
          <DeleteConfirmation
            open
            username={usernameToDelete}
            onConfirm={() => {
              if (pendingDeleteId != null) {
                void handleConfirmedDelete(pendingDeleteId)
              }
            }}
            onCancel={handleCancelDelete}
          />
        )}

        {resetPasswordOpen && resetPasswordUserId != null && (
          <ResetPasswordForm
            open={resetPasswordOpen}
            onClose={handleResetPasswordClose}
            onSave={handleSaveResetPassword}
          />
        )}

        <UserForm
          open={dialogOpen}
          onClose={() => { setDialogOpen(false); setEditingUser(null) }}
          onSave={handleSave}
          editingUser={editingUser}
        />
      </div>
    </div>
  )
}

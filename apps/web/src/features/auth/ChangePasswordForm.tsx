import { useEffect, useRef, useState } from 'react'
import { changePasswordRequest } from './api'
import { PasswordInput } from '../../components/PasswordInput'

type ChangePasswordFormProps = {
  open: boolean
  onClose: () => void
}

const inputClass = 'w-full px-3 py-2 border border-slate-200 rounded text-sm focus:ring-2 focus:ring-[#4c39f5] outline-none'

export function ChangePasswordForm({ open, onClose }: ChangePasswordFormProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const firstFieldRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => firstFieldRef.current?.focus())
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) handleClose() }
    document.addEventListener('keydown', handleKeyDown)
    return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', handleKeyDown) }
  })

  function handleClose() {
    setBusy(false)
    setError('')
    setDone(false)
    setCurrentPassword('')
    setNewPassword('')
    setConfirm('')
    onClose()
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!currentPassword) { setError('Enter your current password.'); return }
    if (newPassword.length < 12) { setError('New password must be at least 12 characters.'); return }
    if (newPassword === currentPassword) { setError('New password must be different from the current password.'); return }
    if (newPassword !== confirm) { setError('New passwords do not match.'); return }

    setBusy(true)
    void changePasswordRequest(currentPassword, newPassword)
      .then(() => {
        setBusy(false)
        setDone(true)
        setCurrentPassword('')
        setNewPassword('')
        setConfirm('')
      })
      .catch((submitError: unknown) => {
        setBusy(false)
        setError(submitError instanceof Error ? submitError.message : 'Could not change your password.')
      })
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => { if (!busy) handleClose() }} />
      <div role="dialog" aria-modal="true" aria-labelledby="change-password-title" className="relative w-full max-w-md mx-4 bg-white border border-slate-200 rounded-lg shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 id="change-password-title" className="text-lg font-bold text-slate-900 font-['Manrope',sans-serif]">Change password</h3>
          <button type="button" className="text-slate-400 hover:text-slate-600 cursor-pointer" onClick={handleClose} disabled={busy}>
            <span className="sr-only">Close</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {done ? (
          <div className="space-y-4">
            <div className="p-3 rounded text-sm text-green-800 bg-green-50" role="status">
              Your password was changed. Any other devices signed in to your account have been signed out.
            </div>
            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button type="button" className="px-4 py-2 text-sm font-medium text-white bg-[#4c39f5] hover:bg-[#3829cb] rounded transition-colors cursor-pointer" onClick={handleClose}>Done</button>
            </div>
          </div>
        ) : (
          <>
            {error && <div className="mb-3 p-2 rounded text-sm text-red-700 bg-red-50" role="alert">{error}</div>}
            <form className="space-y-4" onSubmit={handleSubmit}>
              <input type="text" name="username" autoComplete="username" hidden readOnly />
              <div className="space-y-2">
                <label htmlFor="current-password" className="block text-xs font-medium text-slate-700">Current password <span className="text-red-500">*</span></label>
                <PasswordInput ref={firstFieldRef} id="current-password" name="current-password" autoComplete="current-password" required maxLength={200} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputClass} />
              </div>
              <div className="space-y-2">
                <label htmlFor="new-password" className="block text-xs font-medium text-slate-700">New password <span className="text-red-500">*</span></label>
                <PasswordInput id="new-password" name="new-password" autoComplete="new-password" required minLength={12} maxLength={200} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} aria-describedby="new-password-hint" />
                <p id="new-password-hint" className="text-xs text-slate-500">Minimum 12 characters. Other devices will be signed out.</p>
              </div>
              <div className="space-y-2">
                <label htmlFor="confirm-new-password" className="block text-xs font-medium text-slate-700">Confirm new password <span className="text-red-500">*</span></label>
                <PasswordInput id="confirm-new-password" name="confirm-new-password" autoComplete="new-password" required minLength={12} maxLength={200} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button type="button" className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded transition-colors disabled:opacity-50 cursor-pointer" onClick={handleClose} disabled={busy}>Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-[#4c39f5] hover:bg-[#3829cb] rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

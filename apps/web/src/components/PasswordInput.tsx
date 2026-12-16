import { Eye, EyeSlash } from '@phosphor-icons/react'
import { useId, useState, type InputHTMLAttributes, type Ref } from 'react'

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  ref?: Ref<HTMLInputElement>
  /** Extra classes for the wrapper that positions the show/hide button. */
  wrapperClassName?: string
}

/** Password field with a button that shows or hides what was typed. */
export function PasswordInput({ ref, id, wrapperClassName, ...inputProps }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className={wrapperClassName ? `password-field ${wrapperClassName}` : 'password-field'}>
      <input
        {...inputProps}
        ref={ref}
        id={inputId}
        type={visible ? 'text' : 'password'}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />
      <button
        type="button"
        className="password-toggle"
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
        aria-controls={inputId}
        aria-pressed={visible}
        disabled={inputProps.disabled}
        onClick={() => setVisible((value) => !value)}
      >
        {visible ? <EyeSlash aria-hidden="true" /> : <Eye aria-hidden="true" />}
      </button>
    </div>
  )
}

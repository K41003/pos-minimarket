import React, { forwardRef } from 'react'

const Input = forwardRef(({ label, error, prefix, className = '', ...props }, ref) => {
  return (
    <div className={className}>
      {label && (
        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}
      <div className="relative">
        {prefix && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          className={`input ${prefix ? 'pl-12' : ''} ${error ? 'border-danger-500 focus:ring-danger-500/20' : ''}`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1 text-sm text-danger-600">{error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
export default Input

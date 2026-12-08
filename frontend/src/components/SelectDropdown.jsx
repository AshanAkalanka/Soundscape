import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check } from 'lucide-react'

/**
 * Custom Dropdown Component styled after modern pill & floating card UI references.
 * Features:
 * - Pill trigger button with leading colored icon and rotating chevron.
 * - Floating popover menu with rounded-2xl container, backdrop blur, elevation shadow.
 * - Every option item features its own dedicated icon.
 * - Selected/active item styled with a soft mint/emerald pill background (bg-emerald-500/15 text-emerald-400) + Checkmark.
 * - Smooth hover feedback on inactive items with group icon color changes.
 */
export const SelectDropdown = ({
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  icon: TriggerIcon = null,
  align = 'right',
  className = '',
  buttonClassName = '',
  menuClassName = ''
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const selectedOption = options.find((opt) => 
    typeof opt === 'object' ? opt.value === value : opt === value
  )

  const selectedLabel = selectedOption
    ? typeof selectedOption === 'object'
      ? selectedOption.label
      : selectedOption
    : placeholder

  const SelectedIcon = (selectedOption && typeof selectedOption === 'object' && selectedOption.icon) 
    ? selectedOption.icon 
    : TriggerIcon

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {/* ── Trigger Pill Button (matching media reference) ── */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className={`group inline-flex items-center justify-between gap-3.5 rounded-full border border-white/20 bg-[#16181d]/90 hover:bg-[#1f232b] hover:border-white/35 px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all duration-200 outline-none focus:ring-2 focus:ring-[#1DB954]/40 cursor-pointer select-none min-w-[160px] ${buttonClassName}`}
      >
        <span className="flex items-center gap-2.5 truncate">
          {SelectedIcon && (
            <SelectedIcon size={16} className="text-[#1DB954] shrink-0 transition-transform group-hover:scale-105" />
          )}
          <span className="truncate tracking-wide">{selectedLabel}</span>
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-neutral-400 group-hover:text-white transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-white' : ''
          }`}
        />
      </button>

      {/* ── Floating Popover Menu (matching media reference) ── */}
      {isOpen && (
        <div
          className={`absolute top-full mt-2 z-50 min-w-[230px] w-full max-w-xs rounded-2xl border border-white/10 bg-[#161618]/95 p-2 shadow-[0_18px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 ${
            align === 'left' ? 'left-0' : 'right-0'
          } ${menuClassName}`}
        >
          <div className="space-y-1">
            {options.map((opt) => {
              const optValue = typeof opt === 'object' ? opt.value : opt
              const optLabel = typeof opt === 'object' ? opt.label : opt
              const optDesc = typeof opt === 'object' ? opt.description : null
              const OptIcon = typeof opt === 'object' ? opt.icon : null
              const isSelected = optValue === value

              return (
                <button
                  key={optValue}
                  type="button"
                  onClick={() => {
                    onChange(optValue)
                    setIsOpen(false)
                  }}
                  className={`group w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-all text-left cursor-pointer select-none ${
                    isSelected
                      ? 'bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/30 font-semibold shadow-sm'
                      : 'text-neutral-300 hover:text-white hover:bg-white/[0.08] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3 truncate min-w-0">
                    {OptIcon && (
                      <OptIcon
                        size={16}
                        className={`shrink-0 transition-colors ${
                          isSelected ? 'text-[#1DB954]' : 'text-neutral-400 group-hover:text-white'
                        }`}
                      />
                    )}
                    <span className="truncate">
                      <span className="block truncate">{optLabel}</span>
                      {optDesc && (
                        <span className="block text-[10px] text-neutral-400 font-normal truncate mt-0.5">
                          {optDesc}
                        </span>
                      )}
                    </span>
                  </span>
                  {isSelected && (
                    <Check size={15} className="text-[#1DB954] shrink-0 ml-2" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

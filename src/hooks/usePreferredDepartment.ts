import { useState } from 'react'
import { useAuthStore } from '../store/auth'
import { setPreferredDepartment, deactivatePreferredDepartment, fetchGenderOptions } from '../api/gender'

export type PreferredDepartmentRowProps = {
  value: string | null
  onChange: (value: string) => void
  onClear: () => void
  loading?: boolean
}

export type GenderOption = { id: string; label: string }

/** Everything the PreferredDepartmentRow screen does, without the markup, so each theme can draw it its own way. */
export function usePreferredDepartment({ onChange, onClear }: Pick<PreferredDepartmentRowProps, 'onChange' | 'onClear'>) {
  const [expanded, setExpanded] = useState<boolean>(false)
  const [pickerOpen, setPickerOpen] = useState<boolean>(false)
  const [clearOpen, setClearOpen] = useState<boolean>(false)
  const [optionsLoading, setOptionsLoading] = useState<boolean>(true)
  const [optionsError, setOptionsError] = useState<string | null>(null)
  const authUser = useAuthStore(s => s.user)
  const [options, setOptions] = useState<GenderOption[]>([])
  
  async function loadGenderOptions(): Promise<void> {
    setOptionsLoading(true)
    setOptionsError(null)
    try {
      const result = await fetchGenderOptions()
      if (result.options) {
        setOptions(result.options)
      } else {
        setOptionsError(result.error?.message || 'Failed to load gender options')
        // Fallback to default options
        setOptions([
          { id: 'women', label: 'Women\'s' },
          { id: 'men', label: 'Men\'s' },
          { id: 'unisex', label: 'Unisex' }
        ])
      }
    } catch (error) {
      setOptionsError(error instanceof Error ? error.message : 'Failed to load gender options')
      // Fallback to default options
      setOptions([
        { id: 'women', label: 'Women\'s' },
        { id: 'men', label: 'Men\'s' },
        { id: 'unisex', label: 'Unisex' }
      ])
    } finally {
      setOptionsLoading(false)
    }
  }



  function openPickerAndLoad() {
    setPickerOpen(true)
    // Load options if they haven't been loaded yet, or refresh them
    if (options.length === 0 || optionsLoading) {
      loadGenderOptions()
    }
  }

  async function savePreferred(opt: GenderOption): Promise<boolean> {
    if (!authUser?.userId) {
      setOptionsError('User not authenticated')
      return false
    }
    
    try {
      const result = await setPreferredDepartment(authUser.userId, opt.id)
      if (result.department) {
        onChange(result.department.department ?? opt.label)
        setPickerOpen(false)
        if (!expanded) setExpanded(true)
        return true
      } else {
        setOptionsError(result.error?.message || 'Failed to save preferred department')
        return false
      }
    } catch (error) {
      setOptionsError(error instanceof Error ? error.message : 'Failed to save preferred department')
      return false
    }
  }

  async function clearPreferred(): Promise<boolean> {
    if (!authUser?.userId) {
      setOptionsError('User not authenticated')
      return false
    }
    
    try {
      const result = await deactivatePreferredDepartment(authUser.userId)
      if (result.success) {
        onClear()
        return true
      } else {
        setOptionsError(result.error?.message || 'Failed to clear preferred department')
        return false
      }
    } catch (error) {
      setOptionsError(error instanceof Error ? error.message : 'Failed to clear preferred department')
      return false
    }
  }

  return {
    expanded,
    setExpanded,
    pickerOpen,
    setPickerOpen,
    clearOpen,
    setClearOpen,
    optionsLoading,
    optionsError,
    options,
    openPickerAndLoad,
    savePreferred,
    clearPreferred,
  }
}

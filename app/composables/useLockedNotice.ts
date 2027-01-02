export function useLockedNotice() {
  const isOpen = useState('locked-notice-open', () => false)
  const featureName = useState('locked-notice-feature', () => '')
  /** Title for a locked button; empty for a locked page, which uses its name. */
  const actionTitle = useState('locked-notice-action', () => '')

  function showLockedNotice(name: string) {
    featureName.value = name
    actionTitle.value = ''
    isOpen.value = true
  }

  /** For a button inside a page, e.g. "You can't edit employees". */
  function showLockedAction(title: string) {
    actionTitle.value = title
    isOpen.value = true
  }

  return { isOpen, featureName, actionTitle, showLockedNotice, showLockedAction }
}

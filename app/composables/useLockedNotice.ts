
export function useLockedNotice() {
  const isOpen = useState('locked-notice-open', () => false)
  const featureName = useState('locked-notice-feature', () => '')

  function showLockedNotice(name: string) {
    featureName.value = name
    isOpen.value = true
  }

  return { isOpen, featureName, showLockedNotice }
}

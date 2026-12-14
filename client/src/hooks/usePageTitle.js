import { useEffect } from 'react'

// keep the browser tab title aligned with the active page.
function usePageTitle(pageName) {
  useEffect(() => {
    document.title = `StudySync - ${pageName}`
  }, [pageName])
}

export default usePageTitle

import { useEffect } from 'react'

// Updates the browser tab title based on the current page.
function usePageTitle(pageName) {
  useEffect(() => {
    document.title = `StudySync - ${pageName}`
  }, [pageName])
}

export default usePageTitle

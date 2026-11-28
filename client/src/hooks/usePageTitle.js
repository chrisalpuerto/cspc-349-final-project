import { useEffect } from 'react'

function usePageTitle(pageName) {
  useEffect(() => {
    document.title = `StudySync - ${pageName}`
  }, [pageName])
}

export default usePageTitle

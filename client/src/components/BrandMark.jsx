// Displays the StudySync logo.
function BrandMark({ large = false }) {
  return (
    <span className={large ? 'brand-mark brand-mark-lg' : 'brand-mark'} aria-hidden="true">
      <span />
    </span>
  )
}

export default BrandMark

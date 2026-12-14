// small reusable StudySync brand mark used in navigation and authentication.
function BrandMark({ large = false }) {
  return (
    <span className={large ? 'brand-mark brand-mark-lg' : 'brand-mark'} aria-hidden="true">
      <span />
    </span>
  )
}

export default BrandMark

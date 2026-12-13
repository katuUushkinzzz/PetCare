import { useEffect, useState } from 'react'

export default function PageFeedback() {
  const [showTop, setShowTop] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let timer
    function onScroll() {
      setShowTop(window.scrollY > 500)
    }
    function onSuccess(event) {
      clearTimeout(timer)
      setMessage(event.detail)
      timer = setTimeout(() => setMessage(''), 2600)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('petcare:success', onSuccess)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('petcare:success', onSuccess)
    }
  }, [])

  function scrollToTop() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
  }

  return <>
    <div role="status" className="page-status">
      {message && <span><b aria-hidden="true">✓</b>{message}</span>}
    </div>
    {showTop && <button className="page-top" type="button" aria-label="Наверх" title="Наверх" onClick={scrollToTop}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12l7-7 7 7M12 5v15" />
      </svg>
    </button>}
  </>
}

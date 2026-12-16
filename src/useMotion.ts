import { useEffect } from 'react'

function magnet(element: HTMLElement) {
  let x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    targetX = 0,
    targetY = 0,
    frame = 0
  function advance() {
    dx = (dx + (targetX - x) * 0.17) * 0.71
    dy = (dy + (targetY - y) * 0.17) * 0.71
    x += dx
    y += dy
    element.style.transform = `translate3d(${x}px,${y}px,0)`
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(x - targetX) + Math.abs(y - targetY) > 0.05) {
      frame = requestAnimationFrame(advance)
    } else {
      frame = 0
      if (!targetX && !targetY) element.style.removeProperty('transform')
    }
  }
  function point(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return
    const bounds = element.getBoundingClientRect()
    targetX = (e.clientX - bounds.left - bounds.width / 2) * 0.065
    targetY = (e.clientY - bounds.top - bounds.height / 2) * 0.12
    if (!frame) frame = requestAnimationFrame(advance)
  }
  function leave() {
    targetX = targetY = 0
    if (!frame) frame = requestAnimationFrame(advance)
  }
  element.addEventListener('pointermove', point)
  element.addEventListener('pointerleave', leave)
  return () => {
    cancelAnimationFrame(frame)
    element.style.removeProperty('transform')
    element.removeEventListener('pointermove', point)
    element.removeEventListener('pointerleave', leave)
  }
}

export function useMotion() {
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let cleanup: (() => void)[] = []
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        if (preference.matches || target.matches(':focus-within')) continue
        target.animate(
          [
            { opacity: 0.16, transform: 'translateY(16px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 480, easing: 'cubic-bezier(.22,.8,.32,1)' },
        )
      }
    })
    function configure() {
      for (const dispose of cleanup) dispose()
      observer.disconnect()
      if (preference.matches) return
      cleanup = Array.from(document.querySelectorAll<HTMLElement>('[data-magnet]'), magnet)
      document.querySelectorAll('[data-reveal]').forEach((node) => {
        if (node.getBoundingClientRect().top >= window.innerHeight) observer.observe(node)
      })
    }
    configure()
    preference.addEventListener('change', configure)
    return () => {
      preference.removeEventListener('change', configure)
      observer.disconnect()
      for (const dispose of cleanup) dispose()
    }
  }, [])
}

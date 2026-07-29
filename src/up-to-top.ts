export default defineUnlistedScript(() => {
  const btn = document.createElement(`button`)
  btn.id = `we-toc-up-to-top-btn`
  btn.type = `button`
  btn.title = `返回顶部`
  btn.setAttribute(`aria-label`, `返回顶部`)
  // 纯箭头图标，不带文案，减少对正文的视觉干扰
  btn.textContent = `↑`
  Object.assign(btn.style, {
    position: `fixed`,
    bottom: `32px`,
    right: `32px`,
    width: `36px`,
    height: `36px`,
    padding: `0`,
    backgroundColor: `#fff`,
    color: `#6b7280`,
    border: `1px solid #e5e7eb`,
    borderRadius: `50%`,
    cursor: `pointer`,
    fontSize: `16px`,
    lineHeight: `1`,
    zIndex: `9999`,
    display: `none`,
    alignItems: `center`,
    justifyContent: `center`,
    transition: `color 0.2s, border-color 0.2s`,
  })

  btn.addEventListener(`mouseenter`, () => {
    btn.style.color = `#374151`
    btn.style.borderColor = `#d1d5db`
  })
  btn.addEventListener(`mouseleave`, () => {
    btn.style.color = `#6b7280`
    btn.style.borderColor = `#e5e7eb`
  })

  btn.addEventListener(`click`, () => {
    window.scrollTo({ top: 0, behavior: `smooth` })
  })

  document.body.appendChild(btn)

  window.addEventListener(`scroll`, () => {
    btn.style.display = window.scrollY > 200 ? `flex` : `none`
  })
})

(() => {
  const menu = document.querySelector('#menu')
  const nav = document.querySelector('#navigation')
  const buttons = document.querySelectorAll('.lang button')
  const labels = [...document.querySelectorAll('[data-en]')].map(el => ({ el, es: el.textContent, en: el.dataset.en }))
  const meta = document.querySelector('meta[name=description]')
  const originalMeta = meta.content

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open))
    nav.classList.toggle('open', open)
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false)
      menu.focus()
    }
  })
  matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false))

  function setLanguage(lang) {
    const english = lang === 'en'
    document.documentElement.lang = lang
    document.title = 'Benjamín Domenech | ' + (english ? 'Software development' : 'Desarrollo de software')
    meta.content = english ? 'Benjamín Domenech Ávila. Backend engineering and AI integrations in Santiago, Chile.' : originalMeta
    labels.forEach(item => { item.el.textContent = item[lang] })
    buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.lang === lang)))
    menu.setAttribute('aria-label', english ? 'Menu' : 'Menú')
    nav.setAttribute('aria-label', english ? 'Main' : 'Principal')
    document.querySelector('.lang').setAttribute('aria-label', english ? 'Language' : 'Idioma')
    document.dispatchEvent(new Event('locale'))
  }
  buttons.forEach(btn => btn.addEventListener('click', () => {
    setLanguage(btn.lang)
    try { localStorage.setItem('preferredLanguage', btn.lang) } catch { /* Optional preference */ }
  }))
  let lang
  try { lang = localStorage.getItem('preferredLanguage') } catch { /* Storage can be disabled */ }
  setLanguage(lang === 'en' ? 'en' : 'es')
})()

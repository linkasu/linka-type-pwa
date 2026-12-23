// @vitest-environment jsdom
import { createApp, h, nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useI18n } from '~/src/renderer/use-i18n-compat'

afterEach(() => {
  localStorage.removeItem('i18n_redirected')
  vi.resetModules()
})

describe('renderer translations', () => {
  it('switches the rendered language and keeps named substitutions', async () => {
    const { i18n } = await import('~/src/renderer/plugins/i18n')
    const root = document.createElement('div')
    const app = createApp({
      setup() {
        const { t, setLocale } = useI18n()
        return () => h('button', { onClick: () => setLocale('en') },
          t('reader.progress', { current: 2, total: 5 }))
      },
    })
    app.use(i18n)
    app.mount(root)
    try {
      expect(root.textContent).toBe('2 из 5')
      root.querySelector('button')!.click()
      await nextTick()
      expect(root.textContent).toBe('2 of 5')
      expect(localStorage.getItem('i18n_redirected')).toBe('en')
    } finally {
      app.unmount()
    }
  })

  it('uses the stored language on startup', async () => {
    localStorage.setItem('i18n_redirected', 'en')
    const { i18n } = await import('~/src/renderer/plugins/i18n')
    expect(i18n.global.t('auth.login')).toBe('Sign In')
  })

  it('falls back to Russian for an unavailable locale', async () => {
    const { i18n } = await import('~/src/renderer/plugins/i18n')
    expect(i18n.global.t('auth.login', {}, {
      locale: 'fr', missingWarn: false, fallbackWarn: false,
    })).toBe('Войти')
  })
})

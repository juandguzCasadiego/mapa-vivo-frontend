import { expect, it } from 'vitest'
import { latestDailyDate } from '../src/lib/daily'

const at = (iso: string) => Date.parse(iso)

it('usa la foto de hoy solo cuando el satélite ya pasó por la zona', () => {
  expect(latestDailyDate(-74, at('2026-12-28T21:39:00Z'))).toBe('2026-12-27')
  expect(latestDailyDate(-74, at('2026-12-28T23:00:00Z'))).toBe('2026-12-28')
})

it('en Asia el día empieza antes', () => {
  expect(latestDailyDate(140, at('2026-12-28T21:39:00Z'))).toBe('2026-12-28')
  expect(latestDailyDate(140 - 360, at('2026-12-28T21:39:00Z'))).toBe('2026-12-28')
})

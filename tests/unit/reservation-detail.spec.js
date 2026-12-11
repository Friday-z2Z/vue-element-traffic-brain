/* eslint-env jest */
import { dailyReservations, reservationKpis, reservationPeriods } from '@/views/screen/pages/page-two/components/FreightDrill/reservationStats'

describe('预约详情统计', () => {
    it('仅统计选定日期，并从实际状态和等待时长计算', () => {
        const items = [
            { recordDate: '2026-12-10', status: 'arrived', slot: '08:00-10:00', waitingMinutes: 10 },
            { recordDate: '2026-12-10', status: 'reserved', slot: '08:00-10:00', waitingMinutes: null },
            { recordDate: '2026-12-09', status: 'completed', slot: '08:00-10:00', waitingMinutes: 50 }
        ]
        const daily = dailyReservations(items, '2026-12-10')
        const kpis = reservationKpis(items, daily)
        expect(kpis.map(item => item.value)).toEqual([2, 1, 1, '50.0%'])
        expect(reservationPeriods(daily)).toEqual([['08:00-10:00', 2, 1, '50.0%', '-']])
    })

    it('加载失败时不把缺失统计显示成零', () => {
        expect(reservationKpis(null, []).map(item => item.value)).toEqual(['-', '-', '-', '-'])
    })

    it('缺少状态时不把派生统计显示为零，真实零值仍保留', () => {
        const rows = [{ recordDate: '2026-12-10', slot: '08:00-10:00', waitingMinutes: 0 }]
        expect(reservationKpis(rows, rows).map(item => item.value)).toEqual([1, '-', '-', '-'])
        expect(reservationPeriods(rows)).toEqual([['08:00-10:00', 1, '-', '-', '0.0 分钟']])
    })
})

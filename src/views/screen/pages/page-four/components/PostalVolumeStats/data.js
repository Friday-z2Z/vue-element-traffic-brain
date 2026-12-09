export const expressSegments = [
    { name: '异地', value: 10680, percent: 75, color: '#17B7A8' },
    { name: '同城', value: 2280, percent: 16, color: '#2E6BE6' },
    { name: '国际及港澳台', value: 1280, percent: 9, color: '#DE9A2C' }
]

export const years = ['2020', '2021', '2022', '2023', '2024']
export const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

export const expressYear = {
    name: '快递业务量',
    color: '#DE9A2C',
    data: [8640, 10240, 11480, 12860, 14240]
}

export const postalYear = {
    name: '邮政业务总量',
    color: '#2E6BE6',
    barWidth: 18,
    data: [2860, 3020, 3160, 3280, 3420]
}

export const postalMonth = {
    name: '2024 年月度邮政业务量',
    color: '#2E6BE6',
    barWidth: 10,
    data: [267, 245, 277, 285, 293, 291, 283, 281, 291, 300, 309, 298]
}

export const postalMonthLine = {
    name: '2023 年同期',
    color: '#22B8D8',
    data: [256, 235, 266, 273, 281, 279, 271, 269, 279, 288, 296, 286]
}

export const drillTabs = [
    {
        label: '业务结构与快递主体',
        blocks: [
            { type: 'section', title: '业务结构', sub: '同城 / 异地 / 国际' },
            {
                type: 'donut',
                title: '快递业务结构',
                sub: '万件 · 2024 年',
                totalLabel: '14,240',
                center: '万件',
                items: [
                    { name: '同城', value: 2280, text: '2,280', color: '#2E6BE6' },
                    { name: '异地', value: 10680, text: '10,680', color: '#17B7A8' },
                    { name: '国际及港澳台', value: 1280, text: '1,280', color: '#DE9A2C' }
                ]
            },
            {
                type: 'bar',
                title: '业务量与收入对比',
                sub: '业务量（万件）',
                categories: ['同城', '异地', '国际及港澳台'],
                series: [{ name: '业务量（万件）', color: '#2E6BE6', data: [2280, 10680, 1280] }]
            },
            { type: 'section', title: '快递主体', sub: '网点分布与企业名录' },
            {
                type: 'rank',
                title: '快递网点区域分布',
                sub: '网点数（个）',
                items: [
                    { name: '鄞州', value: 286, text: '286 个' },
                    { name: '海曙', value: 242, text: '242 个' },
                    { name: '北仑', value: 186, text: '186 个' },
                    { name: '慈溪', value: 168, text: '168 个' },
                    { name: '余姚', value: 142, text: '142 个' },
                    { name: '镇海', value: 118, text: '118 个' },
                    { name: '江北', value: 96, text: '96 个' },
                    { name: '奉化', value: 78, text: '78 个' },
                    { name: '宁海', value: 62, text: '62 个' },
                    { name: '象山', value: 54, text: '54 个' }
                ]
            },
            {
                type: 'table',
                title: '邮政快递企业名录',
                sub: '经营许可',
                headers: ['企业', '所在地', '许可类型', '有效期', '状态'],
                rows: [
                    ['宁波顺丰速运', '鄞州', '快递业务经营许可', '2027-06-30', '有效'],
                    ['中国邮政宁波分公司', '海曙', '邮政普遍服务', '长期', '有效'],
                    ['宁波中通快递', '北仑', '快递业务经营许可', '2026-12-31', '有效'],
                    ['宁波圆通速递', '慈溪', '快递业务经营许可', '2027-03-31', '有效'],
                    ['宁波韵达货运', '余姚', '快递业务经营许可', '2026-09-30', '有效'],
                    ['宁波申通快递', '镇海', '快递业务经营许可', '2027-01-31', '有效']
                ]
            },
            { type: 'note', text: '邮政业务总量按邮政寄递业务量统计，快递业务量按规上快递企业收寄量统计。许可类型与有效期为示意。' }
        ]
    }
]

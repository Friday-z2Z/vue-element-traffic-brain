import { getEnterpriseTypeData } from './components/EnterpriseTypePanel/data'

const riskByIndustry = {
    road: { red: 57, orange: 126, yellow: 308 },
    transport: { red: 42, orange: 98, yellow: 216 },
    port: { red: 18, orange: 46, yellow: 104 },
    vehicle: { red: 26, orange: 72, yellow: 168 },
    construction: { red: 14, orange: 38, yellow: 92 }
}

const format = value => Number(value).toLocaleString('en-US')

export const getOverviewFloatingContent = (view, industry) => {
    const typeData = getEnterpriseTypeData(industry)
    const risk = riskByIndustry[industry] || riskByIndustry.road

    if (view === 'type') {
        return typeData.types
            .slice()
            .sort((a, b) => b.value - a.value)
            .slice(0, 3)
            .map(item => ({ label: item.name, value: format(item.value), unit: '家' }))
    }

    if (view === 'risk') {
        return [
            { label: '红码', value: format(risk.red), unit: '家', tone: 'red' },
            { label: '橙码', value: format(risk.orange), unit: '家', tone: 'orange' },
            { label: '黄码', value: format(risk.yellow), unit: '家', tone: 'yellow' }
        ]
    }

    return [
        { label: '企业', value: format(typeData.total), unit: '家' },
        { label: '红码', value: format(risk.red), unit: '家', tone: 'red' }
    ]
}

import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const tip = () => tooltip({
    axisPointer: { type: 'shadow' },
    formatter: params => {
        const list = Array.isArray(params) ? params : [params]
        if (!list.length) return ''
        return [list[0].axisValueLabel || list[0].name, ...list.map(
            point => `${point.marker}${point.seriesName}：${point.value}`
        )].join('<br />')
    }
})

export function barOption({ categories, series, yMax, stacked }) {
    return {
        animationDuration: 600,
        tooltip: tip(),
        legend: series.length > 1 ? {
            top: 0,
            right: 0,
            icon: 'roundRect',
            itemWidth: 9,
            itemHeight: 9,
            textStyle: { color: '#7f97bd', fontSize: 12 }
        } : { show: false },
        grid: grid({ left: 4, right: 8, top: series.length > 1 ? 28 : 12, bottom: 0 }),
        xAxis: categoryAxis(categories, {
            axisLabel: axisLabel({ color: '#7089b2', fontSize: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            max: yMax,
            axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }),
            splitLine: splitLine('rgba(214,229,247,0.8)')
        }),
        series: series.map(item => ({
            name: item.name,
            type: 'bar',
            stack: stacked ? 'total' : undefined,
            data: item.data,
            barMaxWidth: item.barWidth || 16,
            itemStyle: {
                color: item.color || '#2E6BE6',
                borderRadius: stacked ? 0 : [3, 3, 0, 0]
            }
        }))
    }
}

export function lineBarOption({ categories, bars = [], line, yMax }) {
    const series = bars.map(item => ({
        name: item.name,
        type: 'bar',
        data: item.data,
        barMaxWidth: item.barWidth || 14,
        itemStyle: { color: item.color || '#DE9A2C', borderRadius: [3, 3, 0, 0] }
    }))
    if (line) {
        series.push({
            name: line.name,
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            data: line.data,
            itemStyle: { color: line.color || '#22B8D8' },
            lineStyle: { width: 2, color: line.color || '#22B8D8' }
        })
    }
    return {
        animationDuration: 600,
        tooltip: tip(),
        legend: {
            top: 0,
            right: 0,
            icon: 'roundRect',
            itemWidth: 9,
            itemHeight: 9,
            textStyle: { color: '#7f97bd', fontSize: 12 }
        },
        grid: grid({ left: 4, right: 8, top: 28, bottom: 0 }),
        xAxis: categoryAxis(categories, {
            axisLabel: axisLabel({ color: '#7089b2', fontSize: 11, interval: 0 })
        }),
        yAxis: valueAxis({
            max: yMax,
            axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }),
            splitLine: splitLine('rgba(214,229,247,0.8)')
        }),
        series
    }
}

export function pieOption(items) {
    return {
        animationDuration: 600,
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(255,255,255,0.96)',
            borderColor: '#bcdaff',
            textStyle: { color: '#243352', fontSize: 12 },
            formatter: params => `${params.marker}${params.name}<br/>${params.value} · ${params.percent}%`
        },
        series: [{
            type: 'pie',
            radius: ['56%', '82%'],
            center: ['50%', '50%'],
            label: { show: false },
            data: items.map(item => ({
                name: item.name,
                value: item.value,
                itemStyle: { color: item.color }
            }))
        }]
    }
}

export function drillChartOption(block) {
    if (block.type === 'line') {
        const hasRight = (block.series || []).some(item => item.yAxisIndex === 1)
        return {
            animationDuration: 600,
            tooltip: tip(),
            legend: {
                top: 0,
                right: 0,
                icon: 'roundRect',
                itemWidth: 9,
                itemHeight: 9,
                textStyle: { color: '#7f97bd', fontSize: 12 }
            },
            grid: grid({ left: 4, right: hasRight ? 8 : 8, top: 32, bottom: 0 }),
            xAxis: categoryAxis(block.categories, {
                axisLabel: axisLabel({ color: '#7089b2', fontSize: 11, interval: 0 })
            }),
            yAxis: hasRight
                ? [
                    valueAxis({ axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }), splitLine: splitLine('rgba(214,229,247,0.8)') }),
                    valueAxis({ axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }), splitLine: { show: false }})
                ]
                : valueAxis({
                    min: block.yMin,
                    max: block.yMax,
                    axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }),
                    splitLine: splitLine('rgba(214,229,247,0.8)')
                }),
            series: block.series.map((item, index) => {
                const color = item.color || ['#2E6BE6', '#DE9A2C', '#17B7A8', '#8B5CF6', '#E5534B', '#22B8D8'][index % 6]
                return {
                    name: item.name,
                    type: 'line',
                    yAxisIndex: item.yAxisIndex || 0,
                    smooth: true,
                    symbol: 'circle',
                    symbolSize: 5,
                    data: item.data,
                    itemStyle: { color },
                    lineStyle: { width: 2, color }
                }
            })
        }
    }
    if (block.type === 'donut') return pieOption(block.items)
    const lineSeries = (block.series || []).find(item => item.line)
    if (lineSeries) {
        const bars = block.series.filter(item => !item.line).map(item => ({
            name: item.name,
            data: item.data,
            color: item.color || '#2E6BE6',
            barWidth: item.barWidth
        }))
        if (lineSeries.yAxisIndex === 1) {
            return {
                animationDuration: 600,
                tooltip: tip(),
                legend: {
                    top: 0,
                    right: 0,
                    icon: 'roundRect',
                    itemWidth: 9,
                    itemHeight: 9,
                    textStyle: { color: '#7f97bd', fontSize: 12 }
                },
                grid: grid({ left: 4, right: 8, top: 28, bottom: 0 }),
                xAxis: categoryAxis(block.categories, {
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 11, interval: 0 })
                }),
                yAxis: [
                    valueAxis({ max: block.yMax, axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }), splitLine: splitLine('rgba(214,229,247,0.8)') }),
                    valueAxis({ axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }), splitLine: { show: false }})
                ],
                series: bars.map(item => ({
                    name: item.name,
                    type: 'bar',
                    data: item.data,
                    barMaxWidth: item.barWidth || 14,
                    itemStyle: { color: item.color, borderRadius: [3, 3, 0, 0] }
                })).concat({
                    name: lineSeries.name,
                    type: 'line',
                    yAxisIndex: 1,
                    smooth: true,
                    symbol: 'circle',
                    symbolSize: 6,
                    data: lineSeries.data,
                    itemStyle: { color: lineSeries.color || '#DE9A2C' },
                    lineStyle: { width: 2, color: lineSeries.color || '#DE9A2C' }
                })
            }
        }
        return lineBarOption({
            categories: block.categories,
            bars,
            line: {
                name: lineSeries.name,
                data: lineSeries.data,
                color: lineSeries.color || '#DE9A2C'
            },
            yMax: block.yMax
        })
    }
    return barOption({
        categories: block.categories,
        series: block.series,
        yMax: block.yMax,
        stacked: block.stacked
    })
}

<template>
    <div class="yard-facility">
        <!-- 堆场快照统计 -->
        <div class="yard-facility__charts">
            <section v-for="panel in panels" :key="panel.title" class="yard-facility__card yard-facility__chart-card">
                <div class="yard-facility__card-head">
                    <div class="yard-facility__card-title">{{ panel.title }}</div>
                    <span v-for="tag in panel.tags" :key="tag" class="yard-facility__tag" :class="{ 'yard-facility__tag--day': tag === '日更新' }">{{ tag }}</span>
                </div>
                <div v-if="panel.names.length || !loaded" :ref="panel.ref" class="yard-facility__chart" />
                <Empty v-else icon-hide auto description="暂无数据" />
            </section>
        </div>

        <!-- 堆场使用列表 -->
        <section class="yard-facility__card">
            <div class="yard-facility__card-head">
                <div class="yard-facility__card-title">堆场使用列表</div>
                <FreightExportButton :count="filteredRows.length" :columns="columns" :rows="filteredRows" filename="堆场使用列表" />
            </div>
            <div class="yard-facility__filters">
                <span>堆场名称</span>
                <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入名称" />
            </div>
            <div class="yard-facility__table">
                <div class="yard-facility__row yard-facility__row--head" :style="gridStyleOf(columns.length)">
                    <span v-for="column in columns" :key="column">{{ column }}</span>
                </div>
                <div v-for="row in filteredRows" :key="row.record.id" class="yard-facility__row yard-facility__row--clickable" :style="gridStyleOf(columns.length)" @click="emitDetail(row)">
                    <span v-for="(cell, index) in row" :key="index">{{ cell }}</span>
                </div>
                <div v-if="!filteredRows.length" class="yard-facility__empty">暂无匹配的堆场</div>
            </div>
        </section>
    </div>
</template>

<script>
import FreightExportButton from './FreightExportButton'
import Empty from '@/components/Empty'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { getFacilitySnapshots } from '@/api/screen/freight'
import { getBusinessYear, getBusinessMonth } from '../../utils'

const BAR_STYLE = {
    borderRadius: [4, 4, 0, 0],
    color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
            { offset: 0, color: '#8FBFFF' },
            { offset: 1, color: '#2F6BFF' }
        ]
    }
}

export default {
    name: 'YardFacility',
    components: { FreightExportButton, Empty },
    props: { regionCode: { type: String, default: '' }},
    data() {
        return {
            columns: ['堆场名称', '所在区县', '箱区容量(TEU)', '今日预约'],
            keyword: '',
            records: [],
            chartMap: {},
            // 数据加载完成标记：完成后无数据显示暂无数据占位
            loaded: false
        }
    },
    computed: {
        panels() {
            const rates = this.records.filter(r => r.occupied != null && Number(r.capacity) > 0).map(r => ({ name: r.name, value: Number((Number(r.occupied) / Number(r.capacity) * 100).toFixed(1)) })).sort((a, b) => b.value - a.value).slice(0, 7)
            const volumes = this.records.filter(r => r.occupied != null).map(r => ({ name: r.name, value: Number(r.occupied) })).sort((a, b) => b.value - a.value).slice(0, 7)
            return [
                { ref: 'rateChart', title: '堆场堆存率分析', tags: ['易港通'], names: rates.map(r => r.name), values: rates.map(r => r.value), unit: '%' },
                { ref: 'volumeChart', title: '堆场堆箱量排名前七(TEU)', tags: ['易港通', '日更新'], names: volumes.map(r => r.name), values: volumes.map(r => r.value), unit: ' TEU' }
            ]
        },
        rows() {
            return this.records.map(record => {
                const row = [record.name || '-', record.regionName || '-', record.capacity == null ? '-' : Number(record.capacity).toLocaleString(), record.reservationCount == null ? '-' : Number(record.reservationCount).toLocaleString()]
                row.record = record
                return row
            })
        },
        filteredRows() {
            if (!this.keyword) return this.rows
            return this.rows.filter(row => String(row[0]).includes(this.keyword))
        }
    },
    watch: {
        panels() { this.panels.forEach(panel => { if (this.chartMap[panel.ref]) this.renderChart(this.chartMap[panel.ref], panel) }) }
    },
    mounted() {
        this.$nextTick(() => {
            this.panels.forEach(panel => {
                const el = this.$refs[panel.ref]
                const el0 = Array.isArray(el) ? el[0] : el
                if (!el0) return
                const chart = this.$Echarts.init(el0, 'purple-light')
                this.chartMap[panel.ref] = chart
                this.renderChart(chart, panel)
            })
        })
        this.loadRecords()
    },
    beforeDestroy() {
        Object.values(this.chartMap).forEach(chart => chart.dispose())
        this.chartMap = {}
    },
    methods: {
        async loadRecords() {
            try {
                const filters = { year: getBusinessYear(), month: getBusinessMonth() }
                if (this.regionCode) filters.regionCode = this.regionCode
                this.records = await getFacilitySnapshots('yard', filters)
            } catch (err) {
                this.records = []
                console.warn('[甬港畅通] 堆场记录查询失败', err)
            } finally {
                this.loaded = true
                // 空数据的图表容器已被 Empty 占位替换，释放对应实例避免对脱离节点渲染
                this.panels.forEach(panel => {
                    if (!panel.names.length && this.chartMap[panel.ref]) {
                        this.chartMap[panel.ref].dispose()
                        delete this.chartMap[panel.ref]
                    }
                })
            }
        },
        // 行点击 → 上抛堆场详情数据（名称/区县/箱区容量/今日预约）
        emitDetail(row) {
            this.$emit('detail', row.record)
        },
        gridStyleOf() {
            return { gridTemplateColumns: '2fr 1fr 1.3fr 1fr' }
        },
        renderChart(chart, panel) {
            if (!chart) return
            const max = Math.max(0, ...panel.values)
            chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => `${params[0].axisValue}<br />${params[0].marker}${params[0].value}${panel.unit}`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(panel.names, {
                    // 堆场名 5~7 字，斜排 30° 避免挤压重叠
                    axisLabel: axisLabel({ fontSize: 10, interval: 0, rotate: 30 })
                }),
                yAxis: valueAxis({
                    max: panel.unit === '%' ? 100 : (max ? Math.ceil(max / 20) * 20 : undefined),
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: panel.title,
                    type: 'bar',
                    barWidth: 22,
                    itemStyle: BAR_STYLE,
                    data: panel.values
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.yard-facility {
    &__charts {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 14px;
    }
    &__card {
        padding: 14px 16px;
        background: #fbfdff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__chart-card { margin-bottom: 0; }
    &__card + &__card { margin-top: 14px; }
    &__card-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }
    &__card-title {
        position: relative;
        padding-left: 9px;
        color: #2d4066;
        font-weight: 600;
        &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 3px;
            bottom: 3px;
            width: 3px;
            border-radius: 2px;
            background: #2f7cf5;
        }
    }
    &__tag {
        padding: 1px 8px;
        color: #2f7cf5;
        font-size: 11px;
        background: rgba(47, 124, 245, .08);
        border-radius: 3px;
        &--day { color: #e6822a; background: rgba(255, 157, 92, .12); }
    }
    &__count {
        padding: 0 7px;
        line-height: 16px;
        color: #8697ad;
        font-size: 12px;
        background: rgba(47, 124, 245, .08);
        border-radius: 8px;
    }
    &__chart {
        height: 230px;
    }
    &__filters {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        color: #5b7295;
        font-size: 12px;
        .el-input { width: 170px; }
    }
    &__table {
        border: 1px solid #dbe8f8;
        border-radius: 8px;
        overflow: hidden;
    }
    &__row {
        display: grid;
        gap: 8px;
        align-items: center;
        min-height: 38px;
        padding: 0 14px;
        color: #2d4066;
        font-size: 13px;
        span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        &:nth-child(even):not(.yard-facility__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__row--clickable { cursor: pointer; }
    &__empty {
        padding: 20px 0;
        color: #8697ad;
        font-size: 13px;
        text-align: center;
    }
    &__export { margin-left: auto; }
}
</style>

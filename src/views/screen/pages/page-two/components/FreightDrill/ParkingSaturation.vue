<template>
    <div class="parking-saturation">
        <!-- 停车位利用率取停车场总览接口 -->
        <section class="parking-saturation__card">
            <div class="parking-saturation__card-title">停车位利用率</div>
            <div ref="chart" class="parking-saturation__chart" />
        </section>

        <!-- 停车场使用快照；饱和等级暂无确定口径 -->
        <section class="parking-saturation__card">
            <div class="parking-saturation__card-head">
                <div class="parking-saturation__card-title">停车场饱和度清单(今日)</div>
                <FreightExportButton :count="total" :columns="columns" :rows="filteredRows" filename="停车场饱和度清单" />
            </div>
            <div class="parking-saturation__filters">
                <span>停车场名称</span>
                <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入关键词" />
                <span>饱和等级</span>
                <el-select v-model="level" size="mini" class="parking-saturation__level">
                    <el-option v-for="option in levelOptions" :key="option" :label="option" :value="option" />
                </el-select>
            </div>
            <div class="parking-saturation__table">
                <div class="parking-saturation__row parking-saturation__row--head">
                    <span v-for="column in columns" :key="column">{{ column }}</span>
                </div>
                <div v-for="row in filteredRows" :key="row[0]" class="parking-saturation__row parking-saturation__row--clickable" @click="emitDetail(row)">
                    <span v-for="(cell, index) in row" :key="index" :style="index === row.length - 1 ? levelStyle(cell) : null">{{ cell }}</span>
                </div>
                <div v-if="!filteredRows.length" class="parking-saturation__empty">暂无匹配的停车场</div>
            </div>
        </section>
    </div>
</template>

<script>
import FreightExportButton from './FreightExportButton'
import EChartMixin from '@/views/screen/mixins/echarts'
import { tooltip } from '@/views/screen/utils/chartOption'
import { getFacilitySnapshots, getPortRecords } from '@/api/screen/freight'
import { getBusinessYear, getBusinessMonth } from '../../utils'

// 县市区占比情况：利用率和空置率根据停车场快照计算。
const LEVELS = ['高', '中', '低']

export default {
    name: 'ParkingSaturation',
    components: { FreightExportButton },
    mixins: [EChartMixin],
    props: {
        // /v1/freight/parking/overview 的 overview：utilizationRate / vacancyRate 为真实值
        overview: {
            type: Object,
            default: null
        },
        regionCode: { type: String, default: '' }
    },
    data() {
        return {
            columns: ['停车场名称', '所在区县', '停车位利用率', '空置率', '饱和等级'],
            keyword: '',
            records: [],
            observations: [],
            level: '全部等级',
            levelOptions: ['全部等级', ...LEVELS]
        }
    },
    computed: {
        usedRate() {
            const value = this.overview && this.overview.utilizationRate
            return value != null && Number.isFinite(Number(value)) ? Number(value).toFixed(1) : null
        },
        freeRate() {
            const value = this.overview && this.overview.vacancyRate
            return value != null && Number.isFinite(Number(value)) ? Number(value).toFixed(1) : null
        },
        filteredRows() {
            const percent = (value, capacity) => value != null && Number(capacity) > 0 ? (Number(value) / Number(capacity) * 100).toFixed(1) + '%' : '-'
            return this.records.map(record => {
                const matches = this.observations.filter(item => item.facilityId === record.facilityId && item.recordDate === record.recordDate)
                const level = matches.length === 1 ? ({ high: '高', medium: '中', low: '低' })[matches[0].saturationLevel] || '-' : '-'
                const row = [record.name || '-', record.regionName || '-', percent(record.occupied, record.capacity), percent(record.available, record.capacity), level]
                row.record = record
                return row
            }).filter(row => {
                if (this.keyword && !String(row[0]).includes(this.keyword)) return false
                return this.level === '全部等级' || row[4] === this.level
            })
        },
        total() {
            return this.filteredRows.length
        }
    },
    watch: {
        usedRate() {
            this.renderChart(true)
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
        this.loadRecords()
    },
    methods: {
        async loadRecords() {
            try {
                const filters = { year: getBusinessYear(), month: getBusinessMonth() }
                if (this.regionCode) filters.regionCode = this.regionCode
                this.records = await getFacilitySnapshots('parking', filters)
                if (this.records.length) {
                    const result = await getPortRecords('/v1/freight/port/facility-observations', { ...filters, type: 'parking', periodType: 'day', dataVersion: this.records[0].dataVersion })
                    this.observations = result.records
                }
            } catch (err) {
                this.observations = []
                console.warn('[甬港畅通] 停车场记录查询失败', err)
            }
        },
        // 行点击 → 上抛停车场快照数据。
        emitDetail(row) {
            this.$emit('detail', { ...row.record, utilization: row[2], vacancy: row[3], level: row[4] })
        },
        // 饱和等级：高=红、中=橙、低=绿，内联样式直接上色（避免依赖类名渲染）
        levelStyle(level) {
            const colors = { 高: '#d84545', 中: '#e6822a', 低: '#14a06e' }
            return { color: colors[level] || '#2d4066', fontWeight: 600 }
        },
        renderChart(replay = false) {
            if (!this.chart) return
            if (replay) this.chart.clear()
            const data = [
                { name: '已使用', value: this.usedRate, color: '#2F6BFF' },
                // 空闲段用可见的浅蓝（近白在白色卡片上会隐形）
                { name: '空闲', value: this.freeRate, color: '#A9C9F8' }
            ].filter(item => item.value != null)
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    formatter: params => `${params.marker}${params.name} ${params.value}%`
                }),
                series: [{
                    type: 'pie',
                    radius: ['52%', '74%'],
                    center: ['50%', '50%'],
                    itemStyle: { borderColor: '#fff', borderWidth: 2 },
                    label: {
                        color: '#8697ad',
                        fontSize: 12,
                        formatter: '{b}\n{c}%'
                    },
                    labelLine: { length: 14, length2: 10, lineStyle: { color: '#b9d3f5' }},
                    data: data.map(item => ({ name: item.name, value: item.value, itemStyle: { color: item.color }}))
                }],
                // 环心总量标识（原型同款 100%）
                graphic: [{
                    type: 'text',
                    left: 'center',
                    top: 'center',
                    style: {
                        text: data.length ? '100%' : '暂无数据',
                        textAlign: 'center',
                        fill: '#2d4066',
                        fontSize: 18,
                        fontWeight: 700
                    }
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.parking-saturation {
    &__card {
        padding: 14px 16px;
        margin-bottom: 14px;
        background: #fbfdff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__card-head {
        display: flex;
        align-items: center;
        gap: 10px;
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
    &__count {
        color: #8697ad;
        font-size: 12px;
        // 「共 N 条」带圈样式，紧跟标题（与原型一致）
        padding: 0 7px;
        line-height: 16px;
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
    &__level { width: 120px; }
    &__table {
        border: 1px solid #dbe8f8;
        border-radius: 8px;
        overflow: hidden;
    }
    &__row {
        display: grid;
        grid-template-columns: 2fr 1fr 1.2fr 1fr 0.9fr;
        gap: 8px;
        align-items: center;
        min-height: 38px;
        padding: 0 14px;
        color: #2d4066;
        font-size: 13px;
        span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        &:nth-child(even):not(.parking-saturation__row--head) { background: rgba(226, 238, 255, .45); }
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

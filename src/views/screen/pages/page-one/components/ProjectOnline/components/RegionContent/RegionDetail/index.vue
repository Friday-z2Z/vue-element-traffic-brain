<template>
    <div class="region-detail">
        <div class="region-detail__toolbar">
            <div class="region-detail__segment">
                <button
                    v-for="item in metrics"
                    :key="item.key"
                    type="button"
                    class="region-detail__pill"
                    :class="['is-' + item.theme, { 'is-active': metric === item.key }]"
                    @click="metric = item.key"
                >
                    <span>{{ item.label }}</span>
                    <b>{{ item.count }}</b>
                </button>
            </div>

            <button type="button" class="region-detail__export" @click="handleExport">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                        d="M8 10V2m0 0L5 5m3-3 3 3M2.5 10.5v2A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-2"
                        stroke="currentColor"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>
                <span>导出</span>
            </button>
        </div>

        <div class="region-detail__table">
            <div class="region-detail__row region-detail__row--head">
                <span class="region-detail__col region-detail__col--name">区县（市）</span>
                <span class="region-detail__col">全部</span>
                <span class="region-detail__col">续建</span>
                <span class="region-detail__col">促开工</span>
                <span class="region-detail__col">促开工转在建</span>
                <span class="region-detail__col">占比</span>
                <span class="region-detail__col region-detail__col--dist">分布</span>
            </div>

            <div v-for="row in rows" :key="row.name" class="region-detail__row">
                <span class="region-detail__col region-detail__col--name">
                    <i class="region-detail__dot" :style="{ backgroundColor: row.color }" />
                    <span class="region-detail__name">{{ row.name }}</span>
                </span>
                <span class="region-detail__col">{{ row.all }}</span>
                <span class="region-detail__col">{{ row.continued }}</span>
                <span class="region-detail__col">{{ row.starting }}</span>
                <span class="region-detail__col">{{ row.toBuilding }}</span>
                <span class="region-detail__col">{{ percent(row.all) }}%</span>
                <span class="region-detail__col region-detail__col--dist">
                    <span class="region-detail__bar">
                        <i class="region-detail__bar-fill" :style="{ width: barWidth(row), backgroundColor: row.color }" />
                    </span>
                </span>
            </div>

            <div class="region-detail__row region-detail__row--total">
                <span class="region-detail__col region-detail__col--name">合计</span>
                <span class="region-detail__col">{{ totals.all }}</span>
                <span class="region-detail__col">{{ totals.continued }}</span>
                <span class="region-detail__col">{{ totals.starting }}</span>
                <span class="region-detail__col">{{ totals.toBuilding }}</span>
                <span class="region-detail__col">100.0%</span>
                <span class="region-detail__col region-detail__col--dist" />
            </div>
        </div>
    </div>
</template>

<script>
import { detailMetrics, percentOf } from '../region'
import { getCategoryFiltered } from '../../../filterStore'
import { aggregate } from '../../../selectors'

export default {
    name: 'RegionDetail',
    data() {
        return {
            metric: 'all'
        }
    },
    computed: {
        // 分区县分类统计明细：始终展示完整分类 breakdown（不随所在地/本面板类别变化）
        rows() {
            return aggregate(getCategoryFiltered('all')).regionDetails
        },
        metrics() {
            return detailMetrics.map(item => ({ ...item, count: this.totals[item.key] }))
        },
        // 各分类合计（表尾“合计”行 + 筛选胶囊上的数字）
        totals() {
            return detailMetrics.reduce((acc, item) => {
                acc[item.key] = this.rows.reduce((sum, row) => sum + row[item.key], 0)
                return acc
            }, {})
        },
        // 分布条按当前所选分类的最大值归一
        maxValue() {
            return Math.max(...this.rows.map(row => row[this.metric]), 1)
        }
    },
    watch: {
        metric() {
            this.emitMetric()
        }
    },
    mounted() {
        this.emitMetric()
    },
    methods: {
        percent(value) {
            return percentOf(value, this.totals.all)
        },
        barWidth(row) {
            return `${Math.round((row[this.metric] / this.maxValue) * 100)}%`
        },
        // 同步给父级：底栏“本表最大值”文案随分类变化
        emitMetric() {
            this.$emit('metric', { value: this.metric, max: this.maxValue })
        },
        handleExport() {
            const header = ['区县（市）', '全部', '续建', '促开工', '促开工转在建', '占比']
            const lines = [header.join(',')]
            this.rows.forEach(row => {
                lines.push(
                    [row.name, row.all, row.continued, row.starting, row.toBuilding, `${this.percent(row.all)}%`].join(',')
                )
            })
            lines.push(
                [
                    '合计',
                    this.totals.all,
                    this.totals.continued,
                    this.totals.starting,
                    this.totals.toBuilding,
                    '100.0%'
                ].join(',')
            )
            const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = '区域占比-分区县分类统计.csv'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

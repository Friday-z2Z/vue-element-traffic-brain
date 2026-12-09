<template>
    <ScreenModule hide-icon title="业务量统计分析" gap="6px" fill class="postal-volume-stats">
        <template #extra>
            <div class="industry-extra-group">
                <ScreenSegmenter
                    v-model="view"
                    variant="flat"
                    size="small"
                    track-bg="#fff"
                    track-border="1px solid #bcdaff"
                    track-radius="4px"
                    track-padding="2px"
                    item-radius="3px"
                    :options="viewOptions"
                />
                <button type="button" class="industry-more" @click="drillVisible = true">更多 ›</button>
            </div>
        </template>
        <div v-show="view === 'express'" class="postal-volume-stats__express">
            <div class="postal-volume-stats__pie">
                <div ref="pie" class="postal-volume-stats__canvas" />
                <div class="postal-volume-stats__center">
                    <strong>14,240</strong>
                    <span>万件</span>
                </div>
            </div>
            <ul class="postal-volume-stats__legend">
                <li v-for="item in expressSegments" :key="item.name">
                    <i :style="{ background: item.color }" />
                    <span>{{ item.name }}</span>
                    <em>{{ item.percent }}%</em>
                </li>
            </ul>
            <div ref="expressBar" class="postal-volume-stats__bar" />
        </div>
        <div v-show="view === 'postal'" class="postal-volume-stats__postal">
            <ScreenSegmenter
                v-model="period"
                variant="flat"
                size="small"
                track-bg="#f7faff"
                track-border="1px solid #bcdaff"
                track-radius="4px"
                track-padding="2px"
                item-radius="3px"
                :options="periodOptions"
            />
            <div ref="postalChart" class="postal-volume-stats__chart" />
        </div>
        <IndustryDrill
            :visible.sync="drillVisible"
            title="业务量统计分析"
            subtitle="业务结构与快递主体"
            :width="1120"
            :tabs="drillTabs"
        />
    </ScreenModule>
</template>

<script>
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import { barOption, lineBarOption, pieOption } from '../industryWidgets/chart'
import IndustryDrill from '../IndustryDrill'
import {
    drillTabs,
    expressSegments,
    expressYear,
    months,
    postalMonth,
    postalMonthLine,
    postalYear,
    years
} from './data'

export default {
    name: 'PostalVolumeStats',
    components: { ScreenModule, ScreenSegmenter, IndustryDrill },
    data() {
        return {
            view: 'express',
            period: 'year',
            viewOptions: [
                { label: '快递构成', value: 'express' },
                { label: '邮政业务量', value: 'postal' }
            ],
            periodOptions: [
                { label: '年份', value: 'year' },
                { label: '月份', value: 'month' }
            ],
            expressSegments,
            drillVisible: false,
            drillTabs,
            charts: []
        }
    },
    watch: {
        view() {
            this.$nextTick(() => this.renderCharts())
        },
        period() {
            this.renderPostal()
        }
    },
    mounted() {
        this.$nextTick(() => this.renderCharts())
    },
    beforeDestroy() {
        this.disposeCharts()
    },
    methods: {
        renderCharts() {
            this.disposeCharts()
            if (this.view === 'express') {
                this.mount(this.$refs.pie, pieOption(expressSegments))
                this.mount(this.$refs.expressBar, barOption({
                    categories: years,
                    yMax: 16000,
                    series: [expressYear]
                }))
                return
            }
            this.renderPostal()
        },
        renderPostal() {
            if (this.view !== 'postal') return
            const el = this.$refs.postalChart
            if (!el) return
            if (!this.postalChart) this.postalChart = this.mount(el, {})
            const option = this.period === 'month'
                ? lineBarOption({ categories: months, bars: [postalMonth], line: postalMonthLine })
                : barOption({ categories: years, series: [postalYear] })
            this.postalChart.setOption(option, true)
        },
        mount(el, option) {
            if (!el) return null
            const chart = this.$Echarts.init(el, 'purple-light')
            if (option && option.series) chart.setOption(option)
            if (this.$Erd) this.$Erd.listenTo(el, () => chart.resize())
            this.charts.push({ chart, el })
            return chart
        },
        disposeCharts() {
            this.charts.forEach(({ chart, el }) => {
                if (this.$Erd && el) this.$Erd.uninstall(el)
                chart.dispose()
            })
            this.charts = []
            this.postalChart = null
        }
    }
}
</script>

<style lang="scss" scoped>
@import '../industryWidgets/more.scss';

.postal-volume-stats {
    width: 100%;
    height: 100%;
    min-height: 0;
}

.postal-volume-stats__express,
.postal-volume-stats__postal {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.postal-volume-stats__express {
    display: grid;
    grid-template-columns: 120px minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    gap: 4px 8px;
}

.postal-volume-stats__pie {
    position: relative;
    grid-row: 1 / span 2;
    min-height: 0;
}

.postal-volume-stats__canvas,
.postal-volume-stats__bar,
.postal-volume-stats__chart {
    width: 100%;
    height: 100%;
    min-height: 0;
}

.postal-volume-stats__center {
    position: absolute;
    inset: 24%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;

    strong {
        color: #1b2438;
        font-size: 14px;
    }

    span {
        color: #7f97bd;
        font-size: 12px;
    }
}

.postal-volume-stats__legend {
    margin: 0;
    padding: 0;
    list-style: none;

    li {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #424f6a;
    }

    i {
        width: 8px;
        height: 8px;
        border-radius: 2px;
    }

    span { flex: 1; }
    em { color: #7f97bd; font-style: normal; }
}
</style>

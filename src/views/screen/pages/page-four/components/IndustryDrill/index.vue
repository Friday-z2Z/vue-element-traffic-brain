<template>
    <ScreenDialog
        :visible="visible"
        :title="title"
        :subtitle="subtitle"
        :width="width"
        @update:visible="$emit('update:visible', $event)"
        @close="disposeCharts"
    >
        <div v-if="tabs.length > 1" class="industry-drill__tabs">
            <button
                v-for="(tab, index) in tabs"
                :key="tab.label"
                type="button"
                :class="['industry-drill__tab', { 'is-on': index === activeTab }]"
                @click="activeTab = index"
            >{{ tab.label }}</button>
        </div>
        <div v-if="current" class="industry-drill__pane">
            <template v-for="(block, index) in current.blocks">
                <div
                    v-if="block.type === 'section'"
                    :key="'s' + index"
                    class="industry-drill__section"
                >
                    <strong>{{ block.title }}</strong>
                    <span>{{ block.sub }}</span>
                </div>
                <div
                    v-else-if="block.type === 'kpis'"
                    :key="'k' + index"
                    class="industry-drill__kpis"
                >
                    <div v-for="item in block.items" :key="item.label" class="industry-drill__kpi">
                        <span>{{ item.label }}</span>
                        <strong>{{ item.value }}<em>{{ item.unit }}</em></strong>
                    </div>
                </div>
                <div
                    v-else-if="block.type === 'note'"
                    :key="'n' + index"
                    class="industry-drill__note"
                >{{ block.text }}</div>
                <div
                    v-else-if="block.type === 'table'"
                    :key="'t' + index"
                    class="industry-drill__card"
                    :class="{ 'industry-drill__card--full': block.wide !== false }"
                >
                    <div class="industry-drill__card-title">
                        {{ block.title }}<span>{{ block.sub }}</span>
                    </div>
                    <table class="industry-drill__table">
                        <thead>
                            <tr>
                                <th v-for="head in block.headers" :key="head">{{ head }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(row, rowIndex) in block.rows" :key="rowIndex">
                                <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div
                    v-else-if="block.type === 'rank'"
                    :key="'r' + index"
                    class="industry-drill__card"
                >
                    <div class="industry-drill__card-title">
                        {{ block.title }}<span>{{ block.sub }}</span>
                    </div>
                    <div class="industry-drill__ranks">
                        <div v-for="item in block.items" :key="item.name" class="industry-drill__rank">
                            <span class="industry-drill__rank-name">{{ item.name }}</span>
                            <div class="industry-drill__rank-track">
                                <i :style="{ width: rankWidth(item, block.items) }" />
                            </div>
                            <span class="industry-drill__rank-value">{{ item.text }}</span>
                        </div>
                    </div>
                </div>
                <div
                    v-else-if="block.type === 'donut'"
                    :key="'d' + index"
                    class="industry-drill__card"
                >
                    <div class="industry-drill__card-title">
                        {{ block.title }}<span>{{ block.sub }}</span>
                    </div>
                    <div class="industry-drill__donut">
                        <div class="industry-drill__donut-chart">
                            <div :data-chart="chartKey(index)" class="industry-drill__canvas" />
                            <div class="industry-drill__donut-center">
                                <strong>{{ block.totalLabel }}</strong>
                                <span>{{ block.center || '合计' }}</span>
                            </div>
                        </div>
                        <ul class="industry-drill__legend">
                            <li v-for="item in block.items" :key="item.name">
                                <i :style="{ background: item.color }" />
                                <span>{{ item.name }}</span>
                                <strong>{{ item.text || item.value }}</strong>
                            </li>
                        </ul>
                    </div>
                </div>
                <div
                    v-else-if="block.type === 'signals'"
                    :key="'g' + index"
                    class="industry-drill__card"
                    :class="{ 'industry-drill__card--full': block.wide }"
                >
                    <div class="industry-drill__card-title">
                        {{ block.title }}<span>{{ block.sub }}</span>
                    </div>
                    <div class="industry-drill__signals">
                        <div class="industry-drill__signal is-head">
                            <span />
                            <span>指标</span>
                            <span>最新值</span>
                            <span>同比</span>
                        </div>
                        <div v-for="item in block.items" :key="item.name" class="industry-drill__signal">
                            <i :style="{ background: item.color }" />
                            <span class="industry-drill__signal-name">{{ item.name }}<em>{{ item.tag }}</em></span>
                            <strong>{{ item.value }}</strong>
                            <em v-if="item.change" :class="item.tone === 'down' ? 'is-down' : 'is-up'">{{ item.tone === 'down' ? '-' : '+' }}{{ item.change }}</em>
                        </div>
                    </div>
                </div>
                <div
                    v-else
                    :key="'c' + index"
                    class="industry-drill__card"
                    :class="{ 'industry-drill__card--full': block.wide }"
                >
                    <div class="industry-drill__card-title">
                        {{ block.title }}<span>{{ block.sub }}</span>
                    </div>
                    <div :data-chart="chartKey(index)" class="industry-drill__canvas industry-drill__canvas--chart" />
                </div>
            </template>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { drillChartOption } from '../industryWidgets/chart'

export default {
    name: 'IndustryDrill',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        title: { type: String, default: '' },
        subtitle: { type: String, default: '' },
        width: { type: [Number, String], default: 1120 },
        tabs: { type: Array, default: () => [] }
    },
    data() {
        return {
            activeTab: 0,
            charts: [],
            chartTimer: null
        }
    },
    computed: {
        current() {
            return this.tabs[this.activeTab] || null
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.activeTab = 0
                this.renderCharts()
            } else {
                this.disposeCharts()
            }
        },
        activeTab() {
            if (this.visible) this.renderCharts()
        }
    },
    beforeDestroy() {
        this.disposeCharts()
    },
    methods: {
        chartKey(index) {
            return `${this.activeTab}-${index}`
        },
        rankWidth(item, items) {
            const max = Math.max(...items.map(row => row.value), 1)
            return `${Math.max(4, item.value / max * 100)}%`
        },
        renderCharts() {
            this.disposeCharts()
            if (this.chartTimer) cancelAnimationFrame(this.chartTimer)
            let tries = 0
            const tick = () => {
                if (!this.visible || !this.$el) return
                const nodes = [...this.$el.querySelectorAll('[data-chart]')]
                const ready = nodes.length && nodes.every(el => el.clientWidth > 0 && el.clientHeight > 0)
                if (!ready && ++tries <= 20) {
                    this.chartTimer = requestAnimationFrame(tick)
                    return
                }
                this.chartTimer = null
                nodes.forEach(el => {
                    const block = this.blockOf(el.dataset.chart)
                    if (!block) return
                    const chart = this.$Echarts.init(el, 'purple-light')
                    chart.setOption(drillChartOption(block))
                    if (this.$Erd) {
                        this.$Erd.listenTo(el, () => {
                            if (chart.getWidth && Math.abs(chart.getWidth() - el.clientWidth) < 1) return
                            chart.resize()
                        })
                    }
                    this.charts.push({ chart, el })
                })
            }
            this.$nextTick(() => {
                this.chartTimer = requestAnimationFrame(tick)
            })
        },
        blockOf(key) {
            const index = Number(String(key).split('-').pop())
            return this.current && this.current.blocks[index]
        },
        disposeCharts() {
            if (this.chartTimer) cancelAnimationFrame(this.chartTimer)
            this.chartTimer = null
            this.charts.forEach(({ chart, el }) => {
                if (this.$Erd && el) this.$Erd.uninstall(el)
                chart.dispose()
            })
            this.charts = []
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

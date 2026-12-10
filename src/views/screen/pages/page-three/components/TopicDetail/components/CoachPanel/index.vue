<template>
    <div class="coach-panel-root">
        <!-- 两客车专题下钻：side=left 渲染左列三区，side=right 渲染右列三区 -->
        <template v-if="side === 'left'">
            <ScreenPanel title="运力规模总览" auto-height>
                <template #extra>
                    <ScreenFilterBar>
                        <OverviewSegmenter v-model="capacityPeriod" :options="periodOptions" :block="false" variant="flat" />
                        <ScreenDatePicker v-model="capacityMonth" type="month" :clearable="false" :editable="false" class="coach-panel__date" />
                    </ScreenFilterBar>
                </template>
                <div class="coach-panel">
                    <!-- 顶部蓝色大卡：单卡 3 列（图标 + 数字 + 单位行） -->
                    <div class="coach-panel__big">
                        <div v-for="item in capacityBigStats" :key="item.key" class="coach-panel__big-col">
                            <span :class="['coach-panel__big-icon', item.icon]" />
                            <div class="coach-panel__big-value">{{ item.value }}</div>
                            <div class="coach-panel__big-label">{{ item.label }}</div>
                        </div>
                    </div>
                    <!-- 班车 / 包车横向小卡：浅底彩色图标块 + 名称 + 4 列数据网格 -->
                    <div
                        v-for="card in coachCards"
                        :key="card.key"
                        :class="['coach-panel__mini', `is-${card.tone}`]"
                    >
                        <div class="coach-panel__mini-side">
                            <div class="coach-panel__mini-icon">
                                <i :class="card.icon" />
                            </div>
                            <span class="coach-panel__mini-name">{{ card.name }}</span>
                        </div>
                        <div class="coach-panel__mini-grid">
                            <div v-for="item in card.items" :key="item.label" class="coach-panel__mini-item">
                                <span class="coach-panel__mini-label">{{ item.label }}</span>
                                <div class="coach-panel__mini-value">
                                    {{ item.value }}<em>{{ item.unit }}</em>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </ScreenPanel>

            <ScreenPanel title="安全码分析" auto-height>
                <template #extra>
                    <OverviewSegmenter
                        v-model="safetyTarget"
                        :options="targetOptions"
                        :block="false"
                        variant="flat"
                    />
                </template>
                <div class="coach-panel">
                    <OverviewSegmenter
                        v-model="safetyType"
                        :options="typeOptions"
                        :block="false"
                        variant="flat"
                    />
                    <div class="coach-panel coach-panel--pie">
                        <div class="coach-panel__chart">
                            <Pie3DChart :data="safetyTypes" :distance="150" unit="" />
                            <div class="coach-panel__chart-center">
                                <strong>{{ safetyRate }}</strong>
                                <span>蓝码率</span>
                            </div>
                        </div>
                        <ul class="coach-panel__legend">
                            <li v-for="item in safetyTypes" :key="item.name">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="coach-panel__legend-name">{{ item.name }}</span>
                                <em>{{ item.value }}</em>
                                <span class="coach-panel__legend-percent">{{ item.percent }}</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </ScreenPanel>

            <ScreenPanel title="区县市运力分析" auto-height>
                <template #extra>
                    <ScreenFilterBar>
                        <el-select v-model="districtTarget" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="车辆数" value="vehicle" />
                            <el-option label="趟次数" value="trip" />
                        </el-select>
                        <i class="el-icon-info coach-panel__info" />
                    </ScreenFilterBar>
                </template>
                <div class="coach-panel">
                    <div class="coach-panel__legend-inline">
                        <span><i class="is-bus" />班车</span>
                        <span><i class="is-charter" />包车</span>
                    </div>
                    <!-- 原型为带轨道背景的分段进度条，用 HTML 堆叠条实现而非 ECharts -->
                    <ul class="coach-panel__district">
                        <li v-for="row in districtRows" :key="row.name">
                            <span class="coach-panel__district-name">{{ row.name }}</span>
                            <div class="coach-panel__district-track">
                                <i class="is-bus" :style="{ width: row.busWidth }" />
                                <i class="is-charter" :style="{ width: row.charterWidth }" />
                            </div>
                            <em class="coach-panel__district-total">{{ row.total }}</em>
                        </li>
                    </ul>
                </div>
            </ScreenPanel>
        </template>

        <template v-else>
            <!-- 右列三个面板 fill 均分列高，避免内容超高出现滚动条 -->
            <ScreenPanel title="线路分析" fill>
                <template #extra>
                    <ScreenFilterBar>
                        <el-select v-model="linePeriod" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="近7天" value="week" />
                            <el-option label="近30天" value="month" />
                        </el-select>
                        <el-select v-model="lineCompany" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="所有企业" value="all" />
                        </el-select>
                        <el-select v-model="lineWeight" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="全部权重" value="all" />
                        </el-select>
                    </ScreenFilterBar>
                </template>
                <div class="coach-panel">
                    <div class="coach-panel__line-stats">
                        <div
                            v-for="item in lineStats"
                            :key="item.key"
                            :class="['coach-panel__line-stat', `is-${item.tone}`]"
                        >
                            <div class="coach-panel__line-stat-icon">
                                <i :class="item.icon" />
                            </div>
                            <div class="coach-panel__line-stat-body">
                                <span class="coach-panel__line-stat-label">{{ item.label }}</span>
                                <div class="coach-panel__line-stat-value">
                                    {{ item.value }}<em>{{ item.unit }}</em>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="coach-panel__sub-title"><i />备案趟次按里程分布</div>
                    <div ref="mileageChart" class="coach-panel__axis-chart" />
                </div>
            </ScreenPanel>

            <ScreenPanel title="两客车预警分析">
                <template #extra>
                    <ScreenFilterBar>
                        <OverviewSegmenter
                            v-model="warningType"
                            :options="typeOptions"
                            :block="false"
                            variant="flat"
                        />
                        <el-select v-model="warningPeriod" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="近7天" value="week" />
                            <el-option label="近30天" value="month" />
                        </el-select>
                    </ScreenFilterBar>
                </template>
                <div class="coach-panel coach-panel--pie">
                    <div class="coach-panel__chart">
                        <Pie3DChart :data="coachWarningTypes" :distance="150" unit="" />
                        <div class="coach-panel__chart-center">
                            <strong>{{ coachWarningTotal }}</strong>
                            <span>预警事件</span>
                        </div>
                    </div>
                    <el-scrollbar class="coach-panel__legend-scroll" wrap-class="scrollbar-wrapper">
                        <ul class="coach-panel__legend">
                            <li v-for="item in coachWarningTypes" :key="item.name">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="coach-panel__legend-name">{{ item.name }}</span>
                                <em>{{ item.value }}</em>
                            </li>
                        </ul>
                    </el-scrollbar>
                </div>
            </ScreenPanel>

            <ScreenPanel title="客运量与应急提醒" fill>
                <div class="coach-panel">
                    <div class="coach-panel__stats coach-panel__stats--volume">
                        <div
                            v-for="item in volumeStats"
                            :key="item.key"
                            :class="['coach-panel__volume', { 'is-red': item.red }]"
                        >
                            <span class="coach-panel__volume-label">{{ item.label }}</span>
                            <div class="coach-panel__volume-value">
                                {{ item.value }}<em>{{ item.unit }}</em>
                            </div>
                            <span :class="['coach-panel__volume-trend', { 'is-down': !item.up }]">{{ item.trend }}</span>
                        </div>
                    </div>
                    <div ref="volumeChart" class="coach-panel__axis-chart" />
                    <div class="coach-panel__map-run">
                        <button type="button" class="coach-panel__map-btn">
                            <i class="el-icon-location-outline" />地图版运行车辆
                        </button>
                        <p class="coach-panel__map-hint">根据后台识别到区域内近5分钟内在运营的车辆，可一键生成封控预警与营运合规工单</p>
                    </div>
                </div>
            </ScreenPanel>
        </template>
    </div>
</template>

<script>
import { ScreenPanel, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import OverviewSegmenter from '@/views/screen/pages/page-one/components/ProjectOnline/components/OverviewSegmenter'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import {
    capacityBigStats,
    coachCards,
    safetyRate,
    safetyTypes,
    districtBars,
    lineStats,
    mileageBars,
    coachWarningTotal,
    coachWarningTypes,
    volumeStats,
    volumeTrend
} from './data'

export default {
    name: 'CoachPanel',
    components: { ScreenPanel, ScreenFilterBar, ScreenDatePicker, OverviewSegmenter, Pie3DChart },
    mixins: [EChartMixin],
    props: {
        side: { type: String, default: 'left' }
    },
    data() {
        return {
            capacityBigStats,
            coachCards,
            safetyRate,
            safetyTypes,
            districtBars,
            lineStats,
            mileageBars,
            coachWarningTotal,
            coachWarningTypes,
            volumeStats,
            volumeTrend,
            capacityPeriod: 'month',
            capacityMonth: '2026-07',
            safetyTarget: 'driver',
            safetyType: 'bus',
            districtTarget: 'vehicle',
            linePeriod: 'week',
            lineCompany: 'all',
            lineWeight: 'all',
            warningType: 'bus',
            warningPeriod: 'week',
            periodOptions: [
                { value: 'month', label: '月度' },
                { value: 'year', label: '年度' }
            ],
            targetOptions: [
                { value: 'driver', label: '驾驶员' },
                { value: 'vehicle', label: '车辆' },
                { value: 'company', label: '企业' }
            ],
            typeOptions: [
                { value: 'bus', label: '班车' },
                { value: 'charter', label: '包车' }
            ]
        }
    },
    computed: {
        // 区县市运力堆叠条：按合计最大值归一分段宽度
        districtRows() {
            const { districts, bus, charter, totals } = this.districtBars
            const max = Math.max(...totals, 1)
            return districts.map((name, index) => ({
                name,
                busWidth: `${((bus[index] / max) * 100).toFixed(1)}%`,
                charterWidth: `${((charter[index] / max) * 100).toFixed(1)}%`,
                total: totals[index]
            }))
        }
    },
    mounted() {
        this.$nextTick(() => {
            this.initOwnChart(this.$refs.mileageChart, 'mileage', () => this.renderMileageChart())
            this.initOwnChart(this.$refs.volumeChart, 'volume', () => this.renderVolumeChart())
        })
    },
    activated() {
        // keep-alive 恢复时同步独立实例尺寸（mixin 的 activated 只处理 this.chart）
        this.$nextTick(() => {
            ['mileage', 'volume'].forEach(key => {
                if (this[`_${key}`]) this[`_${key}`].resize()
            })
        })
    },
    beforeDestroy() {
        this.disposeOwnChart('mileage')
        this.disposeOwnChart('volume')
    },
    methods: {
        // 为单个容器维护独立图表实例并自行挂 resize 监听；容器暂无尺寸时分帧等待
        initOwnChart(el, key, render) {
            if (!el || this[`_${key}`]) return
            let tries = 0
            const tick = () => {
                if (this._destroyed) return
                if ((el.clientWidth <= 0 || el.clientHeight <= 0) && ++tries <= 30) {
                    this[`_${key}Raf`] = requestAnimationFrame(tick)
                    return
                }
                this[`_${key}Raf`] = null
                this[`_${key}`] = this.$Echarts.init(el, 'purple-light')
                if (this.$Erd) {
                    this[`_${key}Resize`] = () => {
                        const chart = this[`_${key}`]
                        if (chart && el.offsetWidth > 0 && el.offsetHeight > 0) chart.resize()
                    }
                    this.$Erd.listenTo(el, this[`_${key}Resize`])
                }
                if (typeof render === 'function') render()
            }
            this[`_${key}Raf`] = requestAnimationFrame(tick)
        },
        disposeOwnChart(key) {
            if (this[`_${key}Raf`]) cancelAnimationFrame(this[`_${key}Raf`])
            this[`_${key}Raf`] = null
            const chart = this[`_${key}`]
            if (chart) {
                if (this.$Erd && this[`_${key}Resize`]) this.$Erd.uninstall(chart.getDom())
                chart.dispose()
            }
            this[`_${key}`] = null
            this[`_${key}Resize`] = null
        },
        // 备案趟次按里程分布：伪 3D 柱（左面+右面+顶面），柱顶带数值标签（参考项目公共 bar3d 工具）
        renderMileageChart() {
            if (!this._mileage) return
            this._mileage.setOption({
                grid: grid({ left: 8, right: 8, top: 24, bottom: 0, containLabel: true }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(mileageBars.labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    bar3DSeries({
                        name: '备案趟次',
                        data: mileageBars.values,
                        color: '#2D87FF',
                        barWidth: 28,
                        label: { formatter: value => value, color: '#2D87FF', fontSize: 11 }
                    })
                ]
            }, true)
        },
        // 客运量走势：班车（蓝，带面积背景）/ 包车（青）双折线，legend 右上
        renderVolumeChart() {
            if (!this._volume) return
            this._volume.setOption({
                legend: {
                    right: 0,
                    top: 0,
                    itemWidth: 14,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { fontSize: 11 },
                    data: ['班车', '包车']
                },
                grid: grid({ left: 8, right: 8, top: 26, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(volumeTrend.labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ max: 2, interval: 0.5, axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    {
                        name: '班车',
                        type: 'line',
                        data: volumeTrend.bus,
                        smooth: true,
                        symbol: 'emptyCircle',
                        lineStyle: { width: 2, color: '#2D87FF' },
                        itemStyle: { color: '#2D87FF' },
                        // 折线下方的淡蓝渐变面积背景（按 UI 稿）
                        areaStyle: {
                            color: {
                                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                                colorStops: [
                                    { offset: 0, color: 'rgba(45, 135, 255, 0.25)' },
                                    { offset: 1, color: 'rgba(45, 135, 255, 0.02)' }
                                ]
                            }
                        }
                    },
                    { name: '包车', type: 'line', data: volumeTrend.charter, smooth: true, symbol: 'emptyCircle', lineStyle: { width: 2, color: '#3ED0C0' }, itemStyle: { color: '#3ED0C0' }}
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

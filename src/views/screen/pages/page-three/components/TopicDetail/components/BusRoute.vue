<template>
    <div class="bus-route">
        <!-- 线路查询 -->
        <div class="bus-route__query">
            <span class="bus-route__line">{{ routeName }}</span>
            <el-input
                v-model="keyword"
                placeholder="请输入公交车线路查询"
                clearable
            />
        </div>

        <!-- 粒度 / 时段 / 日期筛选 -->
        <div class="bus-route__filters">
            <el-select v-model="grain" size="small" popper-class="screen-select-dropdown">
                <el-option label="日" value="day" />
                <el-option label="周" value="week" />
                <el-option label="月" value="month" />
            </el-select>
            <el-select v-model="period" size="small" popper-class="screen-select-dropdown">
                <el-option label="全天" value="all" />
                <el-option label="早高峰" value="am" />
                <el-option label="晚高峰" value="pm" />
            </el-select>
            <el-date-picker
                v-model="date"
                size="small"
                type="date"
                value-format="yyyy-MM-dd"
                format="yyyy-MM-dd"
                prefix-icon="el-icon-time"
                popper-class="screen-select-dropdown"
                :clearable="false"
            />
        </div>

        <!-- 线路概览统计 -->
        <div class="bus-route__overview">
            <div
                v-for="item in overview"
                :key="item.label"
                :class="['bus-route__overview-card', `is-${item.tone}`, { 'is-text': !item.unit }]"
            >
                <span class="bus-route__overview-label">{{ item.label }}</span>
                <span class="bus-route__overview-value">{{ item.value }}<em v-if="item.unit">{{ item.unit }}</em></span>
            </div>
        </div>

        <!-- 线路运行指标：公共模块（菱形标题 + 线路标签 + 低效标签），高度自适应内容 -->
        <ScreenModule title="线路运行指标">
            <template #title-after>
                <em class="bus-route__head-line">{{ routeName }}</em>
            </template>
            <template #extra>
                <span class="bus-route__head-tag">低效</span>
            </template>

            <div class="bus-route__metrics">
                <div
                    v-for="item in metrics"
                    :key="item.label"
                    :class="['bus-route__metric', { 'is-full': item.full }]"
                    :style="{ backgroundImage: `url('${cardBgImg}')` }"
                >
                    <span class="bus-route__metric-icon" :style="{ background: item.color }">
                        <img :src="item.icon" alt="">
                    </span>
                    <span class="bus-route__metric-info">
                        <span class="bus-route__metric-label">{{ item.label }}</span>
                        <span class="bus-route__metric-value">{{ item.value }}<em>{{ item.unit }}</em></span>
                    </span>
                </div>
            </div>

            <p class="bus-route__note">
                低效判定：百公里人次 <b>&lt; 3500</b> 或 满载率 <b>&lt; 50%</b>，{{ routeName }}
                百公里人次 <b>{{ hundredKmValue }}</b>，标记为<b>低效线路</b>。
            </p>
        </ScreenModule>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import cardBgImg from '@/assets/page-three/背景.png'
import seatIcon from '@/assets/page-three/bus-metric-seat.png'
import gridIcon from '@/assets/page-three/bus-metric-grid.png'
import crowdIcon from '@/assets/page-three/bus-metric-crowd.png'
import personIcon from '@/assets/page-three/bus-metric-person.png'
import pieIcon from '@/assets/page-three/bus-metric-pie.png'
import busFrameIcon from '@/assets/page-three/bus-metric-bus.png'
import checkIcon from '@/assets/page-three/bus-metric-check.png'
import { display, indicatorValue, topicState } from '../../../travel/topic'

// 线路概览统计（展示配置，数值由接口提供）
const OVERVIEW = [
    { label: '站点总数', value: '20', unit: '个', tone: 'blue' },
    { label: '配车总数', value: '10', unit: '辆', tone: 'blue' },
    { label: '线路长度', value: '100', unit: '公里', tone: 'blue' },
    { label: '线路类别', value: '城市公交', unit: '', tone: 'orange' }
]

// 线路运行指标（颜色：蓝 / 绿 / 紫）；full 表示占满一整行
const METRICS = [
    { label: '上座率', value: '58', unit: '%', color: '#2D87FF', icon: seatIcon },
    { label: '满载率', value: '62', unit: '%', color: '#2D87FF', icon: gridIcon },
    { label: '班次客流', value: '28', unit: '人次/班次', color: '#2FBF9B', icon: crowdIcon },
    { label: '百公里人次', value: '210', unit: '人次/百公里', color: '#2FBF9B', icon: personIcon },
    { label: '非营运里程占比', value: '1.8', unit: '%', color: '#7C5CFF', icon: pieIcon },
    { label: '车均人次', value: '200', unit: '人次/车·日', color: '#2FBF9B', icon: busFrameIcon },
    { label: '高峰时段班次完成率', value: '100', unit: '辆', color: '#7C5CFF', icon: checkIcon, full: true }
]

export default {
    name: 'BusRoute',
    components: { ScreenModule },
    data() {
        return {
            cardBgImg,
            keyword: '',
            grain: 'month',
            period: 'all',
            date: '2026-09-30'
        }
    },
    computed: {
        currentLine() {
            return (topicState.bus.lines || [])[0] || {}
        },
        routeName() {
            return this.currentLine.name || this.currentLine.lineName || this.currentLine.routeName || '-'
        },
        overview() {
            const line = this.currentLine
            const values = [
                line.stationCount,
                line.vehicleCount,
                line.mileage !== undefined ? line.mileage : line.lineMileage,
                line.lineTypeLabel || line.lineType || line.type
            ]
            return OVERVIEW.map((item, index) => ({ ...item, value: display(values[index]) }))
        },
        metrics() {
            return METRICS.map(item => {
                const value = indicatorValue([item.label])
                return { ...item, value: value.value, unit: value.unit || item.unit }
            })
        },
        hundredKmValue() {
            return indicatorValue(['百公里人次']).value
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-route {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
    overflow-y: auto;
    overflow-x: hidden;

    @include screen-el-scrollbar-view;
    @include screen-el-scrollbar-thumb;
}

// 线路查询
.bus-route__query {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 8px;
}

.bus-route__line {
    flex: 0 0 auto;
    font-size: 16px;
    font-weight: 700;
    color: #163e6b;
    white-space: nowrap;
}

.bus-route__query ::v-deep .el-input__inner {
    border-color: #bcdaff;
    background: rgba(255, 255, 255, 0.9);
}

// 筛选行
.bus-route__filters {
    flex: 0 0 auto;
    display: grid;
    // 月 / 全天固定较窄，日期占满剩余宽度
    grid-template-columns: 88px 104px minmax(0, 1fr);
    gap: 8px;

    ::v-deep .el-input__inner {
        border-color: #bcdaff;
        background: rgba(255, 255, 255, 0.9);
    }
}

// 线路概览统计
.bus-route__overview {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
}

.bus-route__overview-card {
    box-sizing: border-box;
    height: 64px;
    padding: 8px 10px;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    color: #fff;
    min-width: 0;

    &.is-blue {
        background: linear-gradient(180deg, #5a95ff 0%, #2d87ff 100%);
        box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.4);
    }

    &.is-orange {
        background: linear-gradient(180deg, #ffab52 0%, #f97316 100%);
        box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.4);
    }
}

.bus-route__overview-label {
    font-size: 14px;
    opacity: 0.94;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
}

.bus-route__overview-value {
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
    white-space: nowrap;

    em {
        margin-left: 2px;
        font-size: 12px;
        font-style: normal;
        font-weight: 400;
        opacity: 0.94;
    }
}

// 文字型数值（如「城市公交」）字号缩小
.bus-route__overview-card.is-text .bus-route__overview-value {
    font-size: 16px;
}

// 线路运行指标：标题行由公共模块 ScreenModule 提供，这里只保留标签样式
.bus-route__head-line {
    font-style: normal;
    font-size: 12px;
    font-weight: 600;
    color: #1b6fd0;
    background: rgba(44, 135, 255, 0.12);
    border-radius: 4px;
    padding: 2px 8px;
}

.bus-route__head-tag {
    padding: 2px 10px;
    border-radius: 4px;
    background: linear-gradient(180deg, #ffa24b 0%, #f97316 100%);
    color: #fff;
    font-size: 12px;
    font-weight: 700;
}

// 指标卡片
.bus-route__metrics {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-auto-rows: 56px;
    gap: 8px;
}

.bus-route__metric {
    box-sizing: border-box;
    padding: 10px 12px;
    background-color: transparent;
    background-repeat: no-repeat;
    background-size: 100% 100%;
    background-position: center;
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;

    &.is-full {
        grid-column: span 2;
    }
}

.bus-route__metric-icon {
    flex: 0 0 auto;
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
        width: 20px;
        height: 20px;
        display: block;
    }
}

.bus-route__metric-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.bus-route__metric-label {
    font-size: 13px;
    font-weight: 600;
    color: #1b3a63;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bus-route__metric-value {
    font-size: 17px;
    font-weight: 700;
    line-height: 1;
    color: #1b3a63;

    em {
        margin-left: 2px;
        font-size: 11px;
        font-style: normal;
        font-weight: 400;
        color: #5681a3;
    }
}

// 低效判定说明
.bus-route__note {
    flex: 0 0 auto;
    margin: 0;
    font-size: 12px;
    line-height: 1.6;
    color: #5681a3;

    b {
        color: #ef4c60;
        font-weight: 700;
    }
}
</style>

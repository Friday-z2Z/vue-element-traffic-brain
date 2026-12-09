<template>
    <ScreenModule hide-icon title="仓储量统计分析" gap="6px" fill class="storage-volume-stats">
        <template #extra>
            <span class="industry-extra">库型构成 / 年度总量 · 万吨</span>
        </template>
        <div class="storage-volume-stats__body">
            <div class="storage-volume-stats__pie">
                <div ref="pie" class="storage-volume-stats__canvas" />
                <div class="storage-volume-stats__center">
                    <strong>3,260<em>万吨</em></strong>
                    <span>2024 年</span>
                </div>
            </div>
            <ul class="storage-volume-stats__legend">
                <li v-for="item in segments" :key="item.name">
                    <i :style="{ background: item.color }" />
                    <span>{{ item.name }}</span>
                    <strong>{{ item.value }}</strong>
                    <em>{{ item.percent }}%</em>
                </li>
            </ul>
            <div ref="bar" class="storage-volume-stats__bar" />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import { barOption, pieOption } from '../industryWidgets/chart'
import { barSeries, segments, years } from './data'

export default {
    name: 'StorageVolumeStats',
    components: { ScreenModule },
    data() {
        return { segments, charts: [] }
    },
    mounted() {
        this.$nextTick(() => this.mountCharts())
    },
    beforeDestroy() {
        this.charts.forEach(({ chart, el }) => {
            if (this.$Erd && el) this.$Erd.uninstall(el)
            chart.dispose()
        })
    },
    methods: {
        mountCharts() {
            this.mount(this.$refs.pie, pieOption(this.segments))
            this.mount(this.$refs.bar, barOption({
                categories: years,
                yMax: 4000,
                series: [barSeries]
            }))
        },
        mount(el, option) {
            if (!el) return
            const chart = this.$Echarts.init(el, 'purple-light')
            chart.setOption(option)
            if (this.$Erd) this.$Erd.listenTo(el, () => chart.resize())
            this.charts.push({ chart, el })
        }
    }
}
</script>

<style lang="scss" scoped>
@import '../industryWidgets/more.scss';

.storage-volume-stats {
    width: 100%;
    height: 100%;
    min-height: 0;
}

.storage-volume-stats__body {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: 132px minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    gap: 6px 10px;
}

.storage-volume-stats__pie {
    position: relative;
    grid-row: 1 / span 2;
    min-height: 0;
}

.storage-volume-stats__canvas,
.storage-volume-stats__bar {
    width: 100%;
    height: 100%;
    min-height: 0;
}

.storage-volume-stats__center {
    position: absolute;
    inset: 22%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;

    strong {
        color: #1b2438;
        font-size: 16px;
        line-height: 1.1;
    }

    em {
        margin-left: 2px;
        color: #7f97bd;
        font-size: 11px;
        font-style: normal;
        font-weight: 400;
    }

    span {
        color: #7f97bd;
        font-size: 12px;
    }
}

.storage-volume-stats__legend {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px 10px;

    li {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
        color: #424f6a;
        font-size: 12px;
    }

    i {
        flex: 0 0 8px;
        width: 8px;
        height: 8px;
        border-radius: 2px;
    }

    span {
        flex: 1;
        min-width: 0;
    }

    strong {
        color: #1b2438;
    }

    em {
        color: #7f97bd;
        font-style: normal;
    }
}

.storage-volume-stats__bar {
    min-height: 90px;
}
</style>

<template>
    <div class="topic-card-panel">
        <ScreenPanel
            v-for="item in cards"
            :key="item.card"
            :title="item.title"
            fill
            class="topic-card-panel__panel"
            @click.native="openCard(item)"
        >
            <div v-if="!dataOf(item.card)" class="topic-card-panel__empty">暂无{{ item.title }}数据</div>
            <template v-else>
                <div v-if="metricsOf(item.card).length" class="topic-card-panel__metrics">
                    <div
                        v-for="metric in metricsOf(item.card)"
                        :key="metric.label"
                        class="topic-card-panel__metric"
                    >
                        <span class="topic-card-panel__metric-label">{{ metric.label }}</span>
                        <div class="topic-card-panel__metric-value">
                            {{ metric.value }}<em>{{ metric.unit }}</em>
                        </div>
                    </div>
                </div>

                <div v-if="isPie(item.card)" class="topic-card-panel__pie">
                    <div class="topic-card-panel__pie-wrap">
                        <Pie3DChart :data="pieOf(item.card)" :distance="100" unit="" />
                        <div class="topic-card-panel__pie-center">
                            <strong>{{ pieTotal(item.card) }}</strong>
                            <span>合计</span>
                        </div>
                    </div>
                    <ul class="topic-card-panel__legend">
                        <li v-for="row in pieOf(item.card)" :key="row.name">
                            <i :style="{ backgroundColor: row.color }" />
                            <span class="topic-card-panel__legend-name">{{ row.name }}</span>
                            <em>{{ row.value }}</em>
                            <span class="topic-card-panel__legend-percent">{{ row.percent }}%</span>
                        </li>
                    </ul>
                </div>
                <TopicCardChart
                    v-else-if="chartOf(item.card)"
                    class="topic-card-panel__chart"
                    :payload="chartOf(item.card)"
                />
                <div v-else class="topic-card-panel__empty">暂无{{ item.title }}图表数据</div>
            </template>
        </ScreenPanel>
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import TopicCardChart from './TopicCardChart'
import {
    cardsOf,
    chartOf,
    ensureTopic,
    loadTopicCards,
    metricCards,
    pieData,
    topicState
} from '../../../topicPanels'

// 空态兜底对象：模块级常量，避免每次渲染新建对象导致依赖丢失
const EMPTY_STATE = { cards: {}}

// 专题卡片面板：左侧三卡与右侧三卡共用，卡片配置见 topicPanels.js
export default {
    name: 'TopicCardPanel',
    components: { ScreenPanel, Pie3DChart, TopicCardChart },
    props: {
        topic: { type: String, required: true },
        side: { type: String, default: 'left' }
    },
    computed: {
        cards() {
            return cardsOf(this.topic, this.side)
        }
    },
    watch: {
        // 同一实例切专题（v-if 复用）时不会重新 mounted，需要手动切状态与取数
        topic(next) {
            ensureTopic(next)
            loadTopicCards(next)
        }
    },
    // 在首帧渲染前建好专题状态容器，否则后续写入不会触发重渲染
    created() {
        ensureTopic(this.topic)
    },
    mounted() {
        loadTopicCards(this.topic)
    },
    methods: {
        state() {
            return topicState[this.topic] || EMPTY_STATE
        },
        dataOf(card) {
            return this.state().cards[card] || null
        },
        metricsOf(card) {
            return metricCards(this.dataOf(card))
        },
        chartOf(card) {
            return chartOf(this.dataOf(card))
        },
        isPie(card) {
            const chart = this.chartOf(card)
            return Boolean(chart && chart.kind === 'pie')
        },
        pieOf(card) {
            return pieData(this.chartOf(card))
        },
        pieTotal(card) {
            return this.pieOf(card).reduce((sum, row) => sum + (Number(row.value) || 0), 0)
        },
        openCard(item) {
            if (!this.dataOf(item.card)) return
            this.$emit('drill', { topic: this.topic, card: item.card, title: item.title })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './topicCardPanel.scss';
</style>

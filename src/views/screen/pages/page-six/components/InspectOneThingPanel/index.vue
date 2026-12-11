<template>
    <ScreenPanel fill class="inspect-one-thing" title="检查“一件事”">
        <template #extra>
            <ScreenFilterBar>
                <el-date-picker
                    v-model="dateRange"
                    type="daterange"
                    size="mini"
                    value-format="yyyy-MM-dd"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    unlink-panels
                    popper-class="screen-date-popper"
                    class="inspect-one-thing__date"
                />
            </ScreenFilterBar>
        </template>

        <div class="inspect-one-thing__top">
            <ScreenModule headless class="inspect-one-thing__small is-left">
                <div class="inspect-one-thing__left">
                    <div class="inspect-one-thing__ring">
                        <div class="inspect-one-thing__progress-border">
                            <el-progress
                                type="circle"
                                :percentage="percentage"
                                :width="116"
                                :stroke-width="10"
                                color="#357DFF"
                                :show-text="false"
                            />
                        </div>
                        <div class="inspect-one-thing__center">
                            <strong>{{ center.value }}<em>{{ center.unit }}</em></strong>
                            <span>{{ center.label }}</span>
                        </div>
                    </div>

                    <div class="inspect-one-thing__summary">
                        <span>覆盖 <strong class="is-green">{{ summary.offices }}</strong> 个处室</span>
                        <i class="inspect-one-thing__summary-divider" />
                        <span><strong class="is-green">{{ summary.targets }}</strong> 家被检查对象</span>
                    </div>
                </div>
            </ScreenModule>

            <ScreenModule headless class="inspect-one-thing__small is-right">
                <div class="inspect-one-thing__cards">
                    <div v-for="item in cards" :key="item.key" class="inspect-one-thing__card">
                        <img class="inspect-one-thing__icon" :src="item.icon" :alt="item.label">
                        <div class="inspect-one-thing__info">
                            <span class="inspect-one-thing__label">{{ item.label }}</span>
                            <div :class="['inspect-one-thing__value', `is-${item.tone}`]">
                                {{ item.value }}<em>{{ item.unit }}</em>
                            </div>
                        </div>
                    </div>
                </div>
            </ScreenModule>
        </div>

        <ScreenModule title="检查结果分析" class="inspect-one-thing__result">
            <div class="inspect-one-thing__gauges">
                <div v-for="item in results" :key="item.key" class="inspect-one-thing__gauge">
                    <div class="inspect-one-thing__gauge-chart">
                        <Pie3DChart
                            :data="getGaugeData(item)"
                            :distance="110"
                            :inner-radius="0.75"
                            unit=""
                        />
                        <div class="inspect-one-thing__gauge-percent">{{ item.percent == null ? '-' : item.percent + '%' }}</div>
                    </div>
                    <div class="inspect-one-thing__gauge-label">{{ item.label }}</div>
                    <div class="inspect-one-thing__gauge-ratio">
                        <strong>{{ item.current }}</strong><span>/</span><em>{{ item.total }}</em>
                    </div>
                </div>
            </div>
        </ScreenModule>

        <ScreenModule title="检查明细" fill class="inspect-one-thing__detail">
            <div class="inspect-one-thing__table">
                <div class="inspect-one-thing__row is-head">
                    <span class="inspect-one-thing__cell is-name">处室名称</span>
                    <span class="inspect-one-thing__cell">检查数</span>
                    <span class="inspect-one-thing__cell">待整改</span>
                    <span class="inspect-one-thing__cell">待复核</span>
                    <span class="inspect-one-thing__cell">完成率</span>
                </div>
                <div
                    v-for="row in details"
                    :key="row.key"
                    :class="['inspect-one-thing__row', { 'is-total': row.total }]"
                >
                    <span class="inspect-one-thing__cell is-name">{{ row.name }}</span>
                    <span class="inspect-one-thing__cell">{{ row.checked }}</span>
                    <span class="inspect-one-thing__cell is-red">{{ row.pending }}</span>
                    <span class="inspect-one-thing__cell is-red">{{ row.review }}</span>
                    <span class="inspect-one-thing__cell is-orange">{{ row.rate }}</span>
                </div>
            </div>
        </ScreenModule>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { inspectCards, inspectResults } from './data'
import { getInspections } from '@/api/oneThing'

export default {
    name: 'InspectOneThingPanel',
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, Pie3DChart },
    data() {
        return {
            center: { value: '-', unit: '件', label: '检查总数' },
            summary: { offices: '-', targets: '-' },
            cards: inspectCards.map(x => ({ ...x, value: '-' })),
            results: inspectResults.map(x => ({ ...x, percent: null, current: '-', total: '-' })),
            details: [],
            requestId: 0,
            dateRange: [],
            percentage: 0
        }
    },
    watch: { dateRange: 'load' },
    mounted() { this.load() },
    methods: {
        async load() {
            const id = ++this.requestId; const range = this.dateRange || []; const params = {}
            if (range.length === 2) {
                params.dateFrom = range[0]
                const end = new Date(`${range[1]}T00:00:00`); end.setDate(end.getDate() + 1)
                params.dateTo = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`
            }
            try {
                const { data = {}} = await getInspections(params)
                if (id !== this.requestId) return
                const o = data.overview || {}; const fmt = n => n == null ? '-' : Number(n).toLocaleString()
                this.center = { value: fmt(o.total), unit: '件', label: '检查总数' }
                this.summary = { offices: fmt(o.coverageOrgCount), targets: fmt(o.distinctInspectedEnterpriseCount) }
                this.percentage = o.caseCompletionRate == null ? 0 : o.caseCompletionRate
                this.cards = inspectCards.map((x, i) => ({ ...x, value: fmt(o[['pendingCount', 'feedbackStatusCount', 'pendingReviewCount'][i]]) }))
                const fields = [['passRate', 'passedCount', 'sampleCount'], ['feedbackRate', 'feedbackCount', 'rectificationCount'], ['reviewPassRate', 'reviewPassedCount', 'reviewCount']]
                this.results = inspectResults.map((x, i) => ({ ...x, percent: o[fields[i][0]] == null ? null : o[fields[i][0]], current: fmt(o[fields[i][1]]), total: fmt(o[fields[i][2]]) }))
                const row = (x, key, name, total) => ({ key, name, checked: fmt(x.total), pending: fmt(x.pendingCount), review: fmt(x.pendingReviewCount), rate: x.caseCompletionRate == null ? '-' : `${x.caseCompletionRate}%`, total })
                this.details = ((data.distribution || {}).orgId || []).map((x, i) => row(x, x.dimension || i, x.orgName || x.dimension || '-', false)).concat([row(o, 'total', '合计', true)])
            } catch (e) {
                // 请求错误由统一拦截器提示。
            }
        },
        getGaugeData(item) {
            return [
                { name: '完成', value: item.percent || 0, color: item.color },
                { name: '剩余', value: 100 - (item.percent || 0), color: 'rgba(145,117,63,0.12)' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

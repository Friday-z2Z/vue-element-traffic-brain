<template>
    <ScreenPanel fill class="submit-one-thing">
        <!-- 标题可点击：页面级「连续点击 3 下」用来显隐「检查一件事」 -->
        <template #title>
            <span class="submit-one-thing__title" @click="$emit('title-click')">报送“一件事”</span>
        </template>
        <template #extra>
            <ScreenFilterBar class="submit-one-thing__filters">
                <el-select v-model="period" size="mini" popper-class="screen-select-dropdown" class="submit-one-thing__period">
                    <el-option label="月度" value="month" />
                    <el-option label="年度" value="year" />
                </el-select>
                <ScreenDatePicker v-model="year" type="year" :clearable="false" :editable="false" class="submit-one-thing__year" />
            </ScreenFilterBar>
        </template>
        <div class="submit-one-thing__grid">
            <div v-for="item in stats" :key="item.key" class="submit-one-thing__card">
                <img class="submit-one-thing__icon" :src="icon" :alt="item.label">
                <div class="submit-one-thing__info">
                    <span class="submit-one-thing__label">{{ item.label }}</span>
                    <div :class="['submit-one-thing__value', `is-${item.tone}`]">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                </div>
            </div>
        </div>

        <ScreenModule title="报送量趋势" fill class="submit-one-thing__module">
            <SubmitTrendChart class="submit-one-thing__trend" :config="trend" />
        </ScreenModule>

        <ScreenModule title="处室报送量占比" fill class="submit-one-thing__module">
            <div class="submit-one-thing__share">
                <div class="submit-one-thing__share-chart">
                    <Pie3DChart
                        :data="departments"
                        :distance="130"
                        :inner-radius="0.55"
                        unit=""
                    />
                    <div class="submit-one-thing__share-center">
                        <strong>{{ center.value }}</strong>
                        <span>{{ center.label }}</span>
                    </div>
                </div>

                <ul class="submit-one-thing__legend">
                    <li v-for="item in departments" :key="item.name">
                        <i :style="{ backgroundColor: item.color }" />
                        <span class="submit-one-thing__legend-name">{{ item.name }}</span>
                        <em>{{ item.text }}</em>
                        <span class="submit-one-thing__legend-percent">{{ item.percent }}</span>
                    </li>
                </ul>
            </div>
        </ScreenModule>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import { getCurrentYear } from '@/views/screen/utils/date'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import SubmitTrendChart from './SubmitTrendChart'
import icon from '@/assets/page-six/submit-stat-icon.png'
import { submitStats } from './data'
import { getSubmissions } from '@/api/oneThing'

export default {
    name: 'SubmitOneThingPanel',
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker, Pie3DChart, SubmitTrendChart },
    data() {
        return {
            icon,
            period: 'month',
            year: getCurrentYear(),
            stats: submitStats.map(item => ({ ...item, value: '-' })),
            trend: { months: [], values: [] },
            departments: [],
            center: { value: '-', label: '在册企业' },
            requestId: 0
        }
    },
    watch: { period: 'load', year: 'load' },
    mounted() { this.load() },
    methods: {
        // 尾部处室合并为一条「其他（N家）」，用中性灰与正文处室区分；
        // 占比优先按数值/总量现算（接口逐条占比是四舍五入过的，直接求和会有偏差）
        mergeTailOrgs(list, grandTotal) {
            const head = list.slice(0, 8)
            const rest = list.slice(8)
            const value = rest.reduce((acc, x) => acc + (Number(x.value) || 0), 0)
            const share = Number.isFinite(grandTotal) && grandTotal > 0
                ? (value / grandTotal) * 100
                : rest.reduce((acc, x) => { const v = parseFloat(x.percent); return Number.isFinite(v) ? acc + v : acc }, 0)
            return head.concat({
                name: `其他（${rest.length}家）`,
                value,
                text: value.toLocaleString(),
                percent: share ? `${share.toFixed(2)}%` : '-',
                color: '#A8BCD8'
            })
        },
        async load() {
            const id = ++this.requestId
            try {
                const { data = {}} = await getSubmissions({ year: Number(this.year), grain: this.period })
                if (id !== this.requestId) return
                const o = data.overview || {}; const fields = ['total', 'submittedCount', 'processingCount', 'urgedCount']
                this.stats = submitStats.map((item, i) => ({ ...item, value: o[fields[i]] == null ? '-' : Number(o[fields[i]]).toLocaleString() }))
                this.trend = { months: (data.trend || []).map(x => x.dimension), values: (data.trend || []).map(x => x.total == null ? null : x.total) }
                const colors = ['#2F6FE0', '#5B9BFF', '#4A86E8', '#93B7F5', '#C7D9F2', '#7E97C4']
                const orgList = ((data.distribution || {}).orgId || []).map((x, i) => ({ name: x.orgName || x.dimension || '-', value: x.total == null ? 0 : x.total, text: x.total == null ? '-' : Number(x.total).toLocaleString(), percent: x.share == null ? '-' : `${x.share}%`, color: colors[i % colors.length] }))
                // 占比图按报送量从高到低排列，图例阅读顺序与扇区一致
                orgList.sort((a, b) => (b.value || 0) - (a.value || 0))
                // 处室超过 9 家时图例会超出模块高度、叠到「报送量趋势」上：只展示前 8 名，其余合并为「其他」
                const grandTotal = orgList.reduce((acc, x) => acc + (Number(x.value) || 0), 0)
                this.departments = orgList.length > 9 ? this.mergeTailOrgs(orgList, grandTotal) : orgList
                this.center = { value: o.registeredEnterpriseCount == null ? '-' : Number(o.registeredEnterpriseCount).toLocaleString(), label: '在册企业' }
            } catch (e) {
                // 请求错误由统一拦截器提示。
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

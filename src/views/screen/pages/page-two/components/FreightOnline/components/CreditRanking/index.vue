<template>
    <ScreenPanel title="企业预警数量分析" fill class="credit-ranking">
        <template #extra>
            <div class="credit-ranking__note">
                <span>{{ note[0] }}</span>
                <span>{{ note[1] }}</span>
            </div>
        </template>

        <el-scrollbar class="credit-ranking__scroll" wrap-class="scrollbar-wrapper">
            <div class="credit-ranking__list">
                <div
                    v-for="(item, index) in rankedRows"
                    :key="item.name"
                    :class="['credit-ranking__row', `is-${item.tone}`, { 'is-top3': item.rank <= 3 }]"
                >
                    <span class="credit-ranking__rank">{{ item.rank }}</span>
                    <span class="credit-ranking__name">{{ item.name }}</span>
                    <span class="credit-ranking__track">
                        <i :style="barGrowStyle(item.barWidth, index)" />
                    </span>
                    <strong class="credit-ranking__score">{{ item.score }}<em>分</em></strong>
                </div>
            </div>
        </el-scrollbar>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import { creditNote } from './data'
import { getEnterpriseRankings } from '@/api/screen/freight'
import { toNum, getBusinessYear } from '../../../../utils'

// 名次徽标配色顺序（前 3 名高亮，其余默认蓝）
const TONES = ['orange', 'red', 'green', 'blue']

export default {
    name: 'CreditRanking',
    components: { ScreenPanel },
    mixins: [BarGrowInMixin],
    data() {
        return {
            note: creditNote,
            year: getBusinessYear(),
            rows: []
        }
    },
    computed: {
        rankedRows() {
            const min = Math.min(...this.rows.map(item => item.score))
            const max = Math.max(...this.rows.map(item => item.score))
            const span = max - min || 1
            return this.rows.map(item => ({
                ...item,
                // 分数越低越靠前，条长按在区间内的位置反向映射（低分短、高分长）
                barWidth: Math.round(30 + ((item.score - min) / span) * 48)
            }))
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            getEnterpriseRankings({ year: this.year })
                .then(res => {
                    const ranking = (res.data && res.data.ranking) || []
                    this.rows = ranking.map((item, index) => ({
                        rank: toNum(item.rank) || index + 1,
                        name: item.name,
                        score: toNum(item.score),
                        tone: index < 3 ? TONES[index] : 'blue'
                    }))
                })
                .catch(() => {})
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

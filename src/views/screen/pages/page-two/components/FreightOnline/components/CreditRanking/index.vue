<template>
    <ScreenPanel title="企业预警数量分析" fill class="credit-ranking">
        <template #extra>
            <div class="credit-ranking__note">
                <span>{{ note[0] }}</span>
                <span>{{ note[1] }}</span>
            </div>
        </template>

        <!-- 遮罩只盖内容区，面板标题保持可见 -->
        <div v-loading="loading" class="credit-ranking__loading" @click="$emit('drill')">
            <el-scrollbar v-if="rankedRows.length" class="credit-ranking__scroll" wrap-class="scrollbar-wrapper">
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
                        <strong class="credit-ranking__score">{{ item.scoreText }}<em>分</em></strong>
                    </div>
                </div>
            </el-scrollbar>
            <Empty v-else icon-hide auto />
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import { getEnterpriseRankings } from '@/api/screen/freight'
import { formatNumberOrDash, getBusinessYear, hasValue, toNum, pickData } from '../../../../utils'

// 名次徽标配色顺序（前 3 名高亮，其余默认蓝）
const TONES = ['orange', 'red', 'green', 'blue']

// 说明文案（静态标签，非接口数据）
const CREDIT_NOTE = ['信用评分低分优先', '省信用交通 + 执法管理']

export default {
    name: 'CreditRanking',
    components: { ScreenPanel, Empty },
    mixins: [BarGrowInMixin],
    data() {
        return {
            // 数据加载中：面板遮罩盖在骨架之上，请求结束后按数据情况展示内容或空状态
            loading: true,
            note: CREDIT_NOTE,
            year: getBusinessYear(),
            rows: []
        }
    },
    computed: {
        rankedRows() {
            // 分数缺失（null）的行不参与条长区间计算，条长按 0 展示
            const scores = this.rows.map(item => item.score).filter(score => score !== null)
            const min = scores.length ? Math.min(...scores) : 0
            const max = scores.length ? Math.max(...scores) : 0
            const span = max - min || 1
            return this.rows.map(item => ({
                ...item,
                // 分数越低越靠前，条长按在区间内的位置反向映射（低分短、高分长）
                barWidth: item.score === null ? 0 : Math.round(30 + ((item.score - min) / span) * 48)
            }))
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            this.loading = true
            getEnterpriseRankings({ year: this.year })
                .then(res => {
                    const data = pickData(res)
                    const ranking = (data && data.ranking) || []
                    this.rows = ranking.map((item, index) => ({
                        rank: hasValue(item.rank) ? item.rank : '-',
                        name: hasValue(item.name) ? item.name : '-',
                        // score 保留数值用于条长计算；scoreText 为行内展示（缺失 '-'）
                        score: hasValue(item.score) ? toNum(item.score) : null,
                        scoreText: formatNumberOrDash(item.score),
                        tone: index < 3 ? TONES[index] : 'blue'
                    }))
                })
                .catch(err => {
                    console.warn('[物畅其流] 企业信用与事故接口请求失败', err)
                    this.rows = []
                })
                .finally(() => {
                    this.loading = false
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

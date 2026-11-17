<template>
    <div class="progress-content">
        <div class="progress-content__stats">
            <div v-for="stat in stats" :key="stat.key" class="progress-content__stat">
                <span class="progress-content__stat-label">{{ stat.label }}</span>
                <span class="progress-content__stat-value">{{ stat.value }}<em>{{ stat.unit }}</em></span>
            </div>
        </div>

        <ProgressBars class="progress-content__bars" :items="bars" />

        <div class="progress-content__status">
            <div class="progress-content__status-bar">
                <div
                    v-for="item in status"
                    :key="item.key"
                    :class="['progress-content__status-fill', `is-${item.type}`]"
                    :style="{ flex: `${item.value} 1 0` }"
                >
                    {{ item.label }} {{ item.value }}
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import ProgressBars from './ProgressBars'
import { buildStats, buildBars, buildStatus } from './progress'
import { filterBy } from '../../filterStore'
import { aggregate } from '../../selectors'

export default {
    name: 'ProgressContent',
    components: { ProgressBars },
    data() {
        return {
            // 本面板自己的类别筛选（与其他面板互不影响，默认全部）
            category: 'all'
        }
    },
    computed: {
        // 以下随【本面板】类别（及全局所在地）联动，不受其它面板影响；
        // 列表与聚合各算一次，下游复用，避免重复 filter/aggregate
        list() {
            return filterBy(this.category)
        },
        agg() {
            return aggregate(this.list)
        },
        stats() {
            return buildStats(this.list, this.agg.categoryTotals)
        },
        bars() {
            return buildBars(this.agg.categoryTotals)
        },
        status() {
            return buildStatus(this.list)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

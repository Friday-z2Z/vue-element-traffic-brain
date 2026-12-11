<template>
    <ScreenModule title="县市区占比情况" fill>
        <div v-loading="loading" class="district-panel">
            <div class="district-panel__cards">
                <div class="district-panel__card">
                    <span class="district-panel__badge">县<br>区</span>
                    <div class="district-panel__card-info">
                        <span class="district-panel__card-label">覆盖县区</span>
                        <div class="district-panel__card-value">
                            {{ config.coverage }}<em>个</em>
                        </div>
                    </div>
                </div>

                <div class="district-panel__card is-utilization">
                    <div class="district-panel__gauge">
                        <svg viewBox="0 0 44 44" class="district-panel__gauge-svg">
                            <circle class="district-panel__gauge-track" cx="22" cy="22" r="18" />
                            <circle
                                v-if="config.gauge != null"
                                class="district-panel__gauge-bar"
                                cx="22"
                                cy="22"
                                r="18"
                                :stroke="config.gaugeColor"
                                :stroke-dasharray="gaugeCircumference"
                                :stroke-dashoffset="barsGrown ? gaugeOffset : gaugeCircumference"
                            />
                        </svg>
                    </div>
                    <div class="district-panel__card-info">
                        <span class="district-panel__card-label">{{ config.label }}</span>
                        <div class="district-panel__card-value">
                            {{ config.value }}<em>{{ config.unit }}</em>
                        </div>
                    </div>
                </div>
            </div>

            <div class="district-panel__subtitle">{{ config.subtitle }}</div>

            <div class="district-panel__list-wrap">
                <ul v-if="config.items.length" class="district-panel__list">
                    <li v-for="(item, index) in rankedItems" :key="item.name" class="district-panel__row">
                        <span class="district-panel__name">{{ item.name }}</span>
                        <span class="district-panel__track">
                            <i :style="[barGrowStyle(item.barWidth, index), { background: config.barGradient }]" />
                        </span>
                        <strong class="district-panel__value">{{ item.text }}</strong>
                    </li>
                </ul>
                <Empty v-else icon-hide auto />
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import Empty from '@/components/Empty'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'

export default {
    name: 'DistrictPanel',
    components: { ScreenModule, Empty },
    mixins: [BarGrowInMixin],
    props: {
        config: {
            type: Object,
            required: true
        },
        // 数据加载中：遮罩只盖模块标题以下的内容区
        loading: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        // 环形进度：r=18 的圆周长，dashoffset 按百分比回退，起点旋转到顶部
        gaugeCircumference() {
            return 2 * Math.PI * 18
        },
        gaugeOffset() {
            return this.gaugeCircumference * (1 - this.config.gauge / 100)
        },
        rankedItems() {
            const max = Math.max(...this.config.items.map(item => item.value), 0)
            return this.config.items.map(item => ({
                ...item,
                barWidth: max ? Math.round((item.value / max) * 78) : 0
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

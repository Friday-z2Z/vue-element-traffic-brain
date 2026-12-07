<template>
    <ScreenPanel class="warning-type-panel" title="按企业类型预警分布">
        <div class="warning-type-panel__list">
            <div class="warning-type-panel__group">
                <div v-for="(item, index) in rows" :key="item.name" class="warning-type-panel__row">
                    <div class="warning-type-panel__head">
                        <span class="warning-type-panel__name">{{ item.name }}</span>
                        <strong class="warning-type-panel__count">{{ item.count }}条</strong>
                        <strong class="warning-type-panel__rate">{{ item.rate }}%</strong>
                    </div>
                    <div class="warning-type-panel__track">
                        <div
                            class="warning-type-panel__fill"
                            :style="barWidthGrowStyle(barWidth(item.count), index)"
                        />
                    </div>
                </div>
            </div>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import { warningTypeRows } from './data'

const maxCount = Math.max(...warningTypeRows.map(item => item.count))

export default {
    name: 'WarningTypePanel',
    components: { ScreenPanel },
    mixins: [BarGrowInMixin],
    data() {
        return {
            rows: warningTypeRows
        }
    },
    methods: {
        barWidth(value) {
            return Math.round((value / maxCount) * 100)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

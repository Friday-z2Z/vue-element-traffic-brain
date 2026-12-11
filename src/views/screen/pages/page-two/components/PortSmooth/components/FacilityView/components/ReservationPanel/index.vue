<template>
    <ScreenModule title="预约情况" fill>
        <template #extra>
            <span class="reservation__note">
                {{ config.note }} <em>{{ config.total }}</em>单
            </span>
        </template>

        <div v-loading="loading" class="reservation__body">
            <ul v-if="config.items.length" class="reservation__list">
                <li v-for="(item, index) in rankedItems" :key="item.name" class="reservation__row">
                    <span class="reservation__name">{{ item.name }}</span>
                    <span class="reservation__track">
                        <i :style="[barGrowStyle(item.barWidth, index), { background: config.barGradient }]" />
                    </span>
                    <strong class="reservation__value">{{ item.text }}</strong>
                </li>
            </ul>
            <Empty v-else icon-hide auto />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import Empty from '@/components/Empty'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'

export default {
    name: 'ReservationPanel',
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

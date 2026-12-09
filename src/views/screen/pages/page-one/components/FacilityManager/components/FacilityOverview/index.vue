<template>
    <div class="facility-overview">
        <OverviewSegmenter v-model="module" :options="moduleTabs" />
        <!-- 缓存各视图，避免切换时反复销毁/重建 echarts-gl 3D 饼图造成卡顿 -->
        <keep-alive>
            <component :is="currentView" :category="category" :region-code="regionCode" />
        </keep-alive>
    </div>
</template>

<script>
import OverviewSegmenter from '../../../ProjectOnline/components/OverviewSegmenter'
import { moduleTabs } from './overview'
import { resolveView } from './views'

export default {
    name: 'FacilityOverview',
    components: { OverviewSegmenter },
    props: {
        // 公路 / 港航（由标题栏 公路|港航 切换驱动）
        category: {
            type: String,
            default: 'road'
        },
        // 区县编码（由标题栏区县下拉驱动）
        regionCode: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            module: 'mileage',
            moduleTabs
        }
    },
    computed: {
        currentView() {
            return resolveView(this.category, this.module)
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>

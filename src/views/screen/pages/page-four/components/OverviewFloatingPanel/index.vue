<template>
    <div class="overview-floating">
        <span class="overview-floating__scope">当前范围</span>
        <strong class="overview-floating__area">全市</strong>
        <span
            v-for="item in items"
            :key="item.label"
            class="overview-floating__group"
        >
            <span class="overview-floating__label">{{ item.label }}</span>
            <strong :class="['overview-floating__value', item.tone && `is-${item.tone}`]">{{ item.value }}</strong>
            <span class="overview-floating__unit">{{ item.unit }}</span>
        </span>
    </div>
</template>

<script>
import { getOverviewFloatingContent } from '../../overviewFloating'

export default {
    name: 'OverviewFloatingPanel',
    props: {
        view: {
            type: String,
            default: 'count'
        },
        industry: {
            type: String,
            default: 'road'
        }
    },
    computed: {
        items() {
            return getOverviewFloatingContent(this.view, this.industry)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

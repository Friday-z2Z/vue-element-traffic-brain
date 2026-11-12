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
import { stats, bars, status } from './progress'

export default {
    name: 'ProgressContent',
    components: { ProgressBars },
    data() {
        return {
            stats,
            bars,
            status
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

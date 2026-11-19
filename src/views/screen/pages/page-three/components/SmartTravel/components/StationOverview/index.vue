<template>
    <div class="station-overview">
        <div v-for="item in stats" :key="item.key" class="station-overview__item">
            <span
                class="station-overview__icon"
                :style="{ backgroundImage: `url('${item.icon}')` }"
            />
            <div class="station-overview__info">
                <span class="station-overview__label">{{ item.label }}</span>
                <div class="station-overview__value">
                    {{ item.value }}<em>{{ item.unit }}</em>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { stationStats } from './data'

export default {
    name: 'StationOverview',
    data() {
        return { stats: stationStats }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

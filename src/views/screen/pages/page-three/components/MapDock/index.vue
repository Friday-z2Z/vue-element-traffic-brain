<template>
    <div class="map-dock">
        <div class="map-dock__items">
            <div v-for="item in items" :key="item.key" class="map-dock__item">
                <span class="map-dock__base" />
                <img class="map-dock__icon" :src="item.icon" alt="">
                <span class="map-dock__label">{{ item.label }}</span>
            </div>
        </div>
    </div>
</template>

<script>
import { dockItems } from './data'

export default {
    name: 'MapDock',
    data() {
        return { items: dockItems }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

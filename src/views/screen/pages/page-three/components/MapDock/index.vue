<template>
    <div class="map-dock">
        <div class="map-dock__items">
            <div
                v-for="item in items"
                :key="item.key"
                :class="['map-dock__item', { 'is-active': item.key === activeKey }]"
                @click="select(item.key)"
            >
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
    props: {
        activeKey: { type: String, default: '' }
    },
    data() {
        return { items: dockItems }
    },
    methods: {
        select(key) {
            this.$emit('select', key)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

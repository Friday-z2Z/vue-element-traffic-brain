<template>
    <ScreenPanel auto-height class="freight-facility" :body-padding="16">
        <section
            v-for="section in sections"
            :key="section.key"
            :class="['freight-facility__section', `is-${section.layout}`]"
        >
            <header class="freight-facility__head">
                <h3 class="freight-facility__title">
                    <i class="freight-facility__diamond" />{{ section.title }}
                </h3>
                <button type="button" class="freight-facility__more">查看更多&gt;</button>
            </header>

            <div v-if="section.layout === 'road'" class="freight-facility__road-grid">
                <div v-for="item in section.items" :key="item.label" class="freight-facility__road-item">
                    <div class="freight-facility__road-icon">
                        <img :src="item.icon" :alt="item.label">
                    </div>
                    <div class="freight-facility__road-info">
                        <span class="freight-facility__label">{{ item.label }}</span>
                        <div class="freight-facility__value is-road">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
            </div>

            <div v-else-if="section.layout === 'water'" class="freight-facility__water-grid">
                <div v-for="item in section.items" :key="item.label" class="freight-facility__water-card">
                    <img class="freight-facility__water-icon" :src="item.icon" :alt="item.label">
                    <div class="freight-facility__card-info">
                        <span class="freight-facility__label">{{ item.label }}</span>
                        <div class="freight-facility__value is-water">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
            </div>

            <div v-else class="freight-facility__card-grid">
                <div v-for="(item, index) in section.items" :key="item.label" class="freight-facility__card">
                    <span :class="['freight-facility__card-icon', { 'is-alt': index === 1 }]">
                        <img :src="item.icon" :alt="item.label">
                    </span>
                    <div class="freight-facility__card-info">
                        <span class="freight-facility__label">{{ item.label }}</span>
                        <div class="freight-facility__value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import { freightFacilitySections } from './data'

export default {
    name: 'FreightFacilityPanel',
    components: { ScreenPanel },
    data() {
        return {
            sections: freightFacilitySections
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

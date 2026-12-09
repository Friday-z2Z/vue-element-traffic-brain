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
                <button type="button" class="freight-facility__more" @click="handleMore(section.key)">查看更多&gt;</button>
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
import { buildSections } from './data'
import { getFacilitiesOverview, getFacilities } from '@/api/screen/freight'
import { getBusinessYear, getRegionCode } from '../../../../utils'

export default {
    name: 'FreightFacilityPanel',
    components: { ScreenPanel },
    data() {
        return {
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            regionCode: getRegionCode(),
            sections: []
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            getFacilitiesOverview({ year: this.year })
                .then(res => {
                    this.sections = buildSections((res.data && res.data.types) || {})
                })
                .catch(() => {})
        },
        // TODO 查看更多弹层预留：已接入"货运场地查看更多"接口，列表展示待后续实现
        handleMore(type) {
            getFacilities({ type, year: this.year, regionCode: this.regionCode, page: 1, pageSize: 999 })
                .then(res => res.data)
                .then(list => {
                    this.$emit('more', { type, list })
                })
                .catch(() => {})
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

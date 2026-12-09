<template>
    <ScreenPanel auto-height class="freight-facility" title="公路货运场地" :body-padding="16">
        <!-- 遮罩只盖内容区；"查看更多"请求期间同样显示 -->
        <div v-loading="loading || moreLoading" class="freight-facility__loading">
            <template v-if="sections.length">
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
            </template>
            <Empty v-else auto />
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import { buildSections } from './data'
import { getFacilitiesOverview, getFacilities } from '@/api/screen/freight'
import { getBusinessYear, getRegionCode, pickData } from '../../../../utils'

export default {
    name: 'FreightFacilityPanel',
    components: { ScreenPanel, Empty },
    data() {
        return {
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            regionCode: getRegionCode(),
            // 数据加载中：面板遮罩盖在骨架之上，请求结束后按数据情况展示内容或空状态
            loading: true,
            // "查看更多"列表请求 loading：请求期间面板内容区显示遮罩
            moreLoading: false,
            sections: []
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            this.loading = true
            getFacilitiesOverview({ year: this.year })
                .then(res => {
                    const data = pickData(res)
                    // 失败 / NO_DATA：types 为空对象 → 区块不渲染，展示空状态
                    this.sections = buildSections((data && data.types) || {})
                })
                .catch(err => {
                    console.warn('[物畅其流] 货运场地总览接口请求失败', err)
                    this.sections = []
                })
                .finally(() => {
                    this.loading = false
                })
        },
        // TODO 查看更多弹层预留：已接入"货运场地查看更多"接口，列表展示待后续实现
        handleMore(type) {
            this.moreLoading = true
            getFacilities({ type, year: this.year, regionCode: this.regionCode, page: 1, pageSize: 999 })
                .then(res => pickData(res))
                .then(list => {
                    this.$emit('more', { type, list })
                })
                .catch(err => {
                    console.warn('[物畅其流] 货运场地查看更多接口请求失败', err)
                    this.$emit('more', { type, list: null })
                })
                .finally(() => {
                    this.moreLoading = false
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

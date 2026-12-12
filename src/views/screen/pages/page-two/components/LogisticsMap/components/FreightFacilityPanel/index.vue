<template>
    <ScreenPanel auto-height class="freight-facility" title="货运场站" :body-padding="16">
        <div v-loading="loading" class="freight-facility__loading">
            <template v-if="sections.length">
                <section
                    v-for="section in sections"
                    :key="section.key"
                    class="freight-facility__section logistics-hotspot"
                    role="button"
                    tabindex="0"
                    :aria-label="`查看${section.title}详情`"
                    @click="handleMore(section.key)"
                    @keydown.enter.prevent="handleMore(section.key)"
                    @keydown.space.prevent="handleMore(section.key)"
                >
                    <header class="freight-facility__head">
                        <h3 class="freight-facility__title">
                            <i class="freight-facility__diamond" />{{ section.title }}
                        </h3>
                    </header>

                    <div
                        class="freight-facility__card-grid"
                        :class="{ 'is-three-column': section.items.length === 3 }"
                    >
                        <div v-for="item in section.items" :key="item.key" class="freight-facility__card">
                            <span class="freight-facility__card-icon" aria-hidden="true">
                                <img v-if="item.icon" :src="item.icon" alt="">
                                <i v-else :class="item.iconClass" />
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
import { getFacilitiesOverview } from '@/api/screen/freight'
import { getBusinessYear, pickData } from '../../../../utils'

export default {
    name: 'FreightFacilityPanel',
    components: { ScreenPanel, Empty },
    data() {
        return {
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            // 数据加载中：面板遮罩盖在骨架之上，请求结束后按数据情况展示内容或空状态
            loading: true,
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
                    console.warn('[物畅其流] 货运场站总览接口请求失败', err)
                    this.sections = []
                })
                .finally(() => {
                    this.loading = false
                })
        },
        handleMore(type) {
            this.$emit('drill', { kind: 'facility', type })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

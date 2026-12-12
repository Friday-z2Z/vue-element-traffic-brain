<template>
    <ScreenModule title="基础分析" gap="8px" class="basic-analysis__module">
        <div class="basic-analysis">
            <div
                :class="['basic-analysis__overview', { 'is-active': activeKey === 'all' }]"
                @click="handleSelect('all')"
            >
                <div
                    v-for="item in overviewItems"
                    :key="item.label"
                    :class="['basic-analysis__overview-item', { 'is-enterprise': item.enterprise }]"
                    @click.stop="item.enterprise ? $emit('enterprises', item.group) : handleSelect('all')"
                >
                    <span class="basic-analysis__overview-icon">
                        <img :src="item.icon" alt="">
                    </span>
                    <span class="basic-analysis__overview-value"><span class="basic-analysis__number">{{ item.value }}</span><em v-if="item.value !== '-'">{{ item.unit }}</em></span>
                    <span class="basic-analysis__overview-label">{{ item.label }}</span>
                </div>
            </div>

            <div
                :class="['basic-analysis__group', { 'is-active': activeKey === 'bike' }]"
                @click="handleSelect('bike')"
            >
                <div class="basic-analysis__group-label basic-analysis__group-label--bike">
                    <img :src="singleBikeIcon" alt="">
                    <span>单车</span>
                </div>
                <div class="basic-analysis__group-stats">
                    <div
                        v-for="item in singleBikeItems"
                        :key="item.label"
                        :class="['basic-analysis__stat', { 'is-enterprise': item.enterprise }]"
                        @click.stop="item.enterprise ? $emit('enterprises', item.group) : handleSelect(item.group)"
                    >
                        <span class="basic-analysis__stat-label">{{ item.label }}</span>
                        <span class="basic-analysis__stat-value basic-analysis__stat-value--blue">
                            <span class="basic-analysis__number">{{ item.value }}</span><em v-if="item.value !== '-'">{{ item.unit }}</em>
                        </span>
                    </div>
                </div>
            </div>

            <div
                :class="['basic-analysis__group', { 'is-active': activeKey === 'electricBike' }]"
                @click="handleSelect('electricBike')"
            >
                <div class="basic-analysis__group-label basic-analysis__group-label--electric">
                    <img :src="electricBikeIcon" alt="">
                    <span>电单车</span>
                </div>
                <div class="basic-analysis__group-stats">
                    <div
                        v-for="item in electricBikeItems"
                        :key="item.label"
                        :class="['basic-analysis__stat', { 'is-enterprise': item.enterprise }]"
                        @click.stop="item.enterprise ? $emit('enterprises', item.group) : handleSelect(item.group)"
                    >
                        <span class="basic-analysis__stat-label">{{ item.label }}</span>
                        <span class="basic-analysis__stat-value basic-analysis__stat-value--orange">
                            <span class="basic-analysis__number">{{ item.value }}</span><em v-if="item.value !== '-'">{{ item.unit }}</em>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import enterpriseIcon from '@/assets/page-three/icon-enterprise.png'
import maintainerIcon from '@/assets/page-three/icon-maintainer.png'
import vehicleIcon from '@/assets/page-three/icon-vehicle.png'
import singleBikeIcon from '@/assets/page-three/icon-single-bike.png'
import electricBikeIcon from '@/assets/page-three/icon-electric-bike.png'

export default {
    name: 'BasicAnalysis',
    components: { ScreenModule },
    props: {
        activeKey: { type: String, default: 'all' },
        capacity: { type: Object, default: () => ({}) }
    },
    data() {
        return {
            singleBikeIcon,
            electricBikeIcon
        }
    },
    computed: {
        overviewItems() { return this.items('total') },
        singleBikeItems() { return this.items('bike') },
        electricBikeItems() { return this.items('electricBike') }
    },
    methods: {
        items(key) {
            const v = this.capacity[key] || {}
            const fmt = x => x === null || x === undefined ? '-' : Number(x).toLocaleString()
            const icons = [enterpriseIcon, maintainerIcon, vehicleIcon, vehicleIcon]
            return ['enterpriseCount', 'staffCount', 'filedCount', 'activeCount'].map((field, i) => ({
                label: (key === 'total' ? ['企业数', '运维人员', '备案车辆', '活跃车辆'] : ['企业数', '运维人员', '备案车辆', '活跃车辆'])[i],
                value: fmt(v[field]), unit: ['家', '人', '辆', '辆'][i], icon: icons[i], enterprise: i === 0, group: key === 'total' ? 'all' : key
            }))
        },
        handleSelect(key) {
            this.$emit('select', key)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './BasicAnalysis.scss';
</style>

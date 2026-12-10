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
                    class="basic-analysis__overview-item"
                >
                    <span class="basic-analysis__overview-icon">
                        <img :src="item.icon" alt="">
                    </span>
                    <span class="basic-analysis__overview-value">{{ item.value }}<em>{{ item.unit }}</em></span>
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
                        class="basic-analysis__stat"
                    >
                        <span class="basic-analysis__stat-label">{{ item.label }}</span>
                        <span class="basic-analysis__stat-value basic-analysis__stat-value--blue">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </span>
                    </div>
                </div>
            </div>

            <div
                :class="['basic-analysis__group', { 'is-active': activeKey === 'electric' }]"
                @click="handleSelect('electric')"
            >
                <div class="basic-analysis__group-label basic-analysis__group-label--electric">
                    <img :src="electricBikeIcon" alt="">
                    <span>电单车</span>
                </div>
                <div class="basic-analysis__group-stats">
                    <div
                        v-for="item in electricBikeItems"
                        :key="item.label"
                        class="basic-analysis__stat"
                    >
                        <span class="basic-analysis__stat-label">{{ item.label }}</span>
                        <span class="basic-analysis__stat-value basic-analysis__stat-value--orange">
                            {{ item.value }}<em>{{ item.unit }}</em>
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

const overviewItems = [
    { label: '企业数', value: '2,000', unit: '人', icon: enterpriseIcon },
    { label: '运维人员', value: '1,600', unit: '辆', icon: maintainerIcon },
    { label: '备案车辆', value: '10', unit: '家', icon: vehicleIcon },
    { label: '活跃车辆', value: '10', unit: '家', icon: vehicleIcon }
]

const singleBikeItems = [
    { label: '从业人员', value: '1,200', unit: '人' },
    { label: '备案车辆', value: '950', unit: '辆' },
    { label: '营运公司', value: '6', unit: '家' },
    { label: '班车线路数', value: '250', unit: '条' }
]

const electricBikeItems = [
    { label: '从业人员', value: '800', unit: '人' },
    { label: '备案车辆', value: '650', unit: '辆' },
    { label: '营运公司', value: '4', unit: '家' },
    { label: '包车趟次数', value: '800', unit: '趟' }
]

export default {
    name: 'BasicAnalysis',
    components: { ScreenModule },
    props: {
        activeKey: { type: String, default: 'all' }
    },
    data() {
        return {
            singleBikeIcon,
            electricBikeIcon,
            overviewItems,
            singleBikeItems,
            electricBikeItems
        }
    },
    methods: {
        handleSelect(key) {
            this.$emit('select', key)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './BasicAnalysis.scss';
</style>

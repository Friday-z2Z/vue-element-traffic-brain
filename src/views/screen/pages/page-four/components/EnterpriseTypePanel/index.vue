<template>
    <ScreenPanel class="enterprise-type" title="企业类型占比" :body-padding="8">
        <div class="enterprise-type__summary">
            <div class="enterprise-type__summary-icon">
                <img :src="totalIcon" alt="">
            </div>
            <div class="enterprise-type__summary-text">
                <div class="enterprise-type__summary-label">企业总数</div>
                <div class="enterprise-type__summary-value">
                    <strong>{{ formattedTotal }}</strong><span>家</span>
                </div>
            </div>
        </div>

        <div class="enterprise-type__body">
            <div class="enterprise-type__chart">
                <Pie3DChart :data="enterpriseTypes" :distance="130" unit="家" />
            </div>
            <ul class="enterprise-type__legend">
                <li v-for="item in enterpriseTypes" :key="item.name" class="enterprise-type__legend-item">
                    <i class="enterprise-type__legend-dot" :style="{ background: item.color }" />
                    <span class="enterprise-type__legend-name">{{ item.name }}</span>
                    <strong class="enterprise-type__legend-value">{{ item.value }}</strong>
                </li>
            </ul>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import totalIcon from '@/assets/page-four/enterprise-total-icon.png'

export default {
    name: 'EnterpriseTypePanel',
    components: { ScreenPanel, Pie3DChart },
    props: {
        // 接口数据：{ total, types: [{ name, value, color }] }，null 表示接口不可用
        data: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            totalIcon
        }
    },
    computed: {
        panelData() {
            return this.data || { total: 0, types: [] }
        },
        enterpriseTypes() {
            return this.panelData.types || []
        },
        formattedTotal() {
            return (Number(this.panelData.total) || 0).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

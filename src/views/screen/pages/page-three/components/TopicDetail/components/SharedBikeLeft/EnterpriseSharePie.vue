<template>
    <div class="enterprise-share">
        <div class="enterprise-share__chart">
            <Pie3DChart :data="items" :distance="135" unit="%" />
        </div>
        <div class="enterprise-share__legend">
            <div v-for="(item, index) in items" :key="index" class="enterprise-share__item">
                <i :style="{ backgroundColor: item.color }" />
                <span class="enterprise-share__name" :title="item.name">{{ item.name }}</span>
                <strong>{{ item.value == null ? '-' : item.value.toFixed(2) + '%' }}</strong>
            </div>
        </div>
    </div>
</template>

<script>
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'

export default {
    name: 'EnterpriseSharePie',
    components: { Pie3DChart },
    props: { items: { type: Array, default: () => [] }}
}
</script>

<style lang="scss" scoped>
.enterprise-share { display: flex; align-items: center; flex: 1 1 auto; min-height: 0; gap: 8px; }
.enterprise-share__chart { flex: 1 1 55%; min-width: 0; height: 100%; }
.enterprise-share__legend { flex: 1 1 45%; min-width: 0; max-height: 100%; overflow-y: auto; }
.enterprise-share__item { display: flex; align-items: center; gap: 6px; padding: 3px 0; font-size: 12px; color: #4a6286; }
.enterprise-share__item i { flex: 0 0 8px; width: 8px; height: 8px; border-radius: 2px; }
.enterprise-share__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.enterprise-share__item strong { color: #1b3a63; white-space: nowrap; }
</style>

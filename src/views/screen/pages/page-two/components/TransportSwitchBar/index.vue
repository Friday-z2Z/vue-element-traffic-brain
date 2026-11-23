<template>
    <div class="transport-switch-bar">
        <button
            v-for="item in tabs"
            :key="item.key"
            type="button"
            :class="['transport-switch-bar__item', { 'is-active': item.key === activeKey }]"
            @click="activeKey = item.key"
        >{{ item.label }}</button>
    </div>
</template>

<script>
// 物流图谱 / 货运车船在线共用的底部货运方式切换栏
export default {
    name: 'TransportSwitchBar',
    data() {
        return {
            activeKey: '',
            tabs: [
                { key: 'danger', label: '危险运输' },
                { key: 'general', label: '载普货' },
                { key: 'port', label: '涉港集卡' },
                { key: 'network', label: '网络货运' },
                { key: 'ship', label: '货运船舶' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

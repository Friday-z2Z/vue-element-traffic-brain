<template>
    <div class="transport-switch-bar">
        <button
            v-for="item in tabs"
            :key="item.key"
            type="button"
            :class="['transport-switch-bar__item', { 'is-active': item.key === activeKey }]"
            @click="handleClick(item.key)"
        >{{ item.label }}</button>
    </div>
</template>

<script>
// 物流图谱 / 货运车船在线共用的底部货运方式切换栏。
// 选中状态由父级通过 activeKey 受控：点击已选中项 emit reclick，未选中项 emit select
// （与人享其行底部 MapDock 的专题切换交互一致；不传 activeKey 时退化为内部自管理）
export default {
    name: 'TransportSwitchBar',
    props: {
        activeKey: {
            type: String,
            default: undefined
        }
    },
    data() {
        return {
            innerKey: '',
            tabs: [
                { key: 'danger', label: '危险运输' },
                { key: 'general', label: '重载普货' },
                { key: 'port', label: '涉港集卡' },
                { key: 'network', label: '网络货运' },
                { key: 'ship', label: '货运船舶' }
            ]
        }
    },
    computed: {
        currentKey() {
            return this.activeKey === undefined ? this.innerKey : this.activeKey
        }
    },
    methods: {
        handleClick(key) {
            if (key === this.currentKey) {
                // 与父级受控时才抛 reclick，供父级退出专题
                if (this.activeKey !== undefined) this.$emit('reclick', key)
                this.innerKey = ''
                return
            }
            this.innerKey = key
            this.$emit('select', key)
            this.$emit('input', key)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

<template>
    <div
        class="smart-map-layer"
        :class="{ 'is-collapsed': !expanded }"
        :style="layerStyle"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
    >
        <button v-if="!expanded" type="button" class="smart-map-layer__trigger" @click="expanded = true"><i class="el-icon-map-location" /><span>图层</span></button>
        <template v-else>
            <button type="button" class="smart-map-layer__close" aria-label="收起图层" @click="expanded = false">×</button>
            <section v-for="group in groups" :key="group.title" class="smart-map-layer__group">
                <div class="smart-map-layer__title">{{ group.title }}</div>
                <div v-for="item in group.items" :key="item.key" class="smart-map-layer__item">
                    <el-checkbox v-model="item.checked" @change="emitChange" />
                    <i class="smart-map-layer__swatch" :style="{ background: item.color }" />
                    <span class="smart-map-layer__label">{{ item.label }}</span>
                </div>
            </section>
            <div class="smart-map-layer__search">
                <el-input
                    v-model="keyword"
                    size="mini"
                    placeholder="请输入企业名称"
                    clearable
                    @clear="handleSearch"
                    @keyup.enter.native="handleSearch"
                />
                <el-button type="primary" size="mini" @click="handleSearch">查询</el-button>
            </div>
        </template>
    </div>
</template>

<script>
const GROUPS = [
    {
        title: '驾驶行业',
        items: [
            { key: 'coach-site', label: '教练场地', color: '#22A06B', checked: false },
            { key: 'driving', label: '驾培企业', color: '#2F6BFF', checked: true }
        ]
    },
    {
        title: '汽车维修',
        items: [
            { key: 'repair', label: '维修企业', color: '#2F6BFF', checked: true },
            { key: 'level1', label: '一类', color: '#F5A623', checked: false },
            { key: 'level2', label: '二类', color: '#F5A623', checked: false },
            { key: 'level3', label: '三类', color: '#F5A623', checked: false }
        ]
    },
    {
        title: '交通场站',
        items: [
            { key: 'parking', label: '停车场', color: '#22A06B', checked: true },
            { key: 'stop', label: '公交车站', color: '#2F6BFF', checked: true },
            { key: 'rail', label: '轨道站点', color: '#2F6BFF', checked: true },
            { key: 'bike', label: '公共自行车站点', color: '#F5A623', checked: true }
        ]
    }
]

export default {
    name: 'SmartMapLayer',
    data() {
        return {
            groups: GROUPS.map(group => ({
                title: group.title,
                items: group.items.map(item => ({ ...item }))
            })),
            keyword: '',
            expanded: false,
            appliedKeyword: '',
            leftCollapsed: false,
            sideWidth: 500,
            isMapFullscreen: false
        }
    },
    computed: {
        layerStyle() {
            const left = this.isMapFullscreen
                ? 16
                : (this.leftCollapsed ? 56 : (Number(this.sideWidth) || 500) + 56)
            return { left: `${left}px` }
        }
    },
    created() {
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    methods: {
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        },
        onPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.sideWidth = Number.isFinite(width) ? width : 500
            this.leftCollapsed = Boolean(payload.leftCollapsed)
        },
        handleSearch() {
            this.appliedKeyword = this.keyword.trim()
            this.emitChange()
        },
        emitChange() {
            const layers = {}
            this.groups.forEach(group => {
                group.items.forEach(item => {
                    layers[item.key] = Boolean(item.checked)
                })
            })
            this.$emit('change', { layers, keyword: this.appliedKeyword })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>

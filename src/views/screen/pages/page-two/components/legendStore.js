import Vue from 'vue'

const PORT_GROUPS = [
    {
        title: '设施节点',
        items: [
            { key: 'parking', label: '集卡停车场', color: '#2F6BFF', checked: true },
            { key: 'yard', label: '堆场', color: '#FF9A3D', checked: true },
            { key: 'port', label: '港区', color: '#22C7A5', checked: true }
        ]
    },
    {
        title: '运行状态',
        items: [
            { key: 'heat', label: '车辆聚集热力', color: '#F26D6D', checked: true }
        ]
    }
]

const VEHICLE_ITEMS = [
    { key: 'bus', label: '公交车', color: '#2D87FF', checked: false },
    { key: 'rail', label: '轨道交通', color: '#1E3A5F', checked: true },
    { key: 'cruise-taxi', label: '巡游出租车', color: '#FF8A3D', checked: true },
    { key: 'online-taxi', label: '网约出租车', color: '#7FA9F5', checked: true },
    { key: 'shared-bike', label: '互联网租赁自行车(电动车)', color: '#2FBF9B', checked: true },
    { key: 'public-bike', label: '公共自行车', color: '#9DB4D6', checked: true },
    { key: 'coach', label: '两客车', color: '#4B93F5', checked: true },
    { key: 'ship', label: '客运船舶', color: '#22C6F0', checked: true }
]

const LOGISTICS_GROUPS = [
    {
        title: '设施节点',
        items: [
            { key: 'rail', label: '铁路场站', color: '#2F6BFF', checked: true },
            { key: 'port', label: '货运码头', color: '#22C7A5', checked: true },
            { key: 'road', label: '公路场站', color: '#FF9A3D', checked: true },
            { key: 'network', label: '网络货运平台', color: '#7B5CFF', checked: true }
        ]
    },
    {
        title: '线路与底数',
        items: [
            { key: 'highway', label: '高速出入口', color: '#F5A623', checked: true },
            { key: 'district', label: '区县底数', color: '#70AAFF', checked: true }
        ]
    }
]

const cloneGroups = groups => groups.map(group => ({
    ...group,
    items: group.items.map(item => ({ ...item }))
}))

/**
 * 图例共享状态：普通模式与地图全屏模式各有一个图例实例，
 * 通过 Vue.observable 读写同一份勾选/关键词状态，两处完全同步。
 */
export const legendStore = Vue.observable({
    port: { groups: cloneGroups(PORT_GROUPS), keyword: '' },
    vehicle: { items: VEHICLE_ITEMS.map(item => ({ ...item })), keyword: '' },
    logistics: { groups: cloneGroups(LOGISTICS_GROUPS), keyword: '' }
})

import TabPlaceholder from './components/TabPlaceholder'

// page-four 的二级页面配置：新增一页只需追加一项 + 新建对应组件
export const tabs = [
    {
        key: 'enterprise-governance-code',
        label: '企业智治码',
        component: TabPlaceholder,
        props: { title: '企业智治码' }
    },
    {
        key: 'product-map',
        label: '产业地图',
        component: TabPlaceholder,
        props: { title: '产业地图' }
    },
    {
        key: 'service-expansion',
        label: '服务与扩容',
        component: TabPlaceholder,
        props: { title: '服务与扩容' },
        // 暂无内容，先从二级菜单隐藏（保留配置，后续要做把 hidden 去掉即可）
        hidden: true
    }
]

// 默认选中「企业智治码」
export const defaultTab = 'enterprise-governance-code'

import { formatNumberOrDash, missText } from '../../../../utils'
import railTotalStations from '@/assets/page-two/rail-total-stations.png'
import railFreightStations from '@/assets/page-two/rail-freight-stations.png'
import airCargoThroughput from '@/assets/page-two/air-cargo-throughput.png'
import airWaterRatio from '@/assets/page-two/air-water-ratio.png'
import postalTotal from '@/assets/page-two/postal-total.png'
import expressVolume from '@/assets/page-two/express-volume.png'

// 各运输方式区块：统计口径与图标（value 由 /v1/freight/facilities/overview 的 types 回填）
const SECTION_FIELDS = {
    road: {
        title: '公路货运场站',
        items: [
            { key: 'facilityCount', label: '全市场站数', unit: '个', iconClass: 'el-icon-s-home' },
            { key: 'enterpriseCount', label: '运营企业数', unit: '家', iconClass: 'el-icon-office-building' },
            { key: 'area', label: '占比面积', unit: '万㎡', iconClass: 'el-icon-full-screen' },
            { key: 'nodeCount', label: '物流节点数', unit: '个', iconClass: 'el-icon-connection' }
        ]
    },
    water: {
        title: '水路货运场站',
        items: [
            { key: 'portCount', label: '港口数', unit: '个', iconClass: 'el-icon-ship' },
            { key: 'dockCount', label: '码头数', unit: '座', iconClass: 'el-icon-coordinate' },
            { key: 'largeEnterpriseCount', label: '万吨级企业数', unit: '家', iconClass: 'el-icon-office-building' }
        ]
    },
    rail: {
        title: '铁路货运场站',
        items: [
            { key: 'facilityCount', label: '铁路场站总数', unit: '个', icon: railTotalStations },
            { key: 'freightStationCount', label: '铁路货运场站数', unit: '个', icon: railFreightStations }
        ]
    },
    air: {
        title: '民航货运场站',
        items: [
            { key: 'cargoMailVolume', label: '年货邮吞吐量', unit: '万吨', icon: airCargoThroughput },
            // TODO "水路占比"标签沿用设计稿文案，实际字段为水路货运量（waterFreightVolume），口径待与后端确认
            { key: 'waterFreightVolume', label: '水路占比', unit: '万吨', icon: airWaterRatio }
        ]
    },
    postal: {
        title: '邮政快递',
        items: [
            { key: 'businessAmount', label: '邮政业务总量', unit: '亿元', icon: postalTotal },
            { key: 'expressVolume', label: '快递业务量', unit: '万件', icon: expressVolume }
        ]
    }
}

// 组装面板区块：types 为货运场地总览接口返回的 types 对象；
// 统计值缺失时展示 '-'（真实 0 正常展示）
export function buildSections(types = {}) {
    return Object.keys(SECTION_FIELDS).map(key => {
        const config = SECTION_FIELDS[key]
        const stat = types[key] || {}
        return {
            key,
            title: config.title,
            items: config.items.map(item => ({
                ...item,
                // 邮政业务总量接口为字符串，直接展示；其余走数值兜底
                value: item.key === 'businessAmount'
                    ? missText(stat[item.key])
                    : formatNumberOrDash(stat[item.key])
            }))
        }
    })
}

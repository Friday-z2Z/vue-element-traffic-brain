import roadTotalStations from '@/assets/page-two/road-total-stations.png'
import roadOperatingCompanies from '@/assets/page-two/road-operating-companies.png'
import roadArea from '@/assets/page-two/road-area.png'
import roadLogisticsNodes from '@/assets/page-two/road-logistics-nodes.png'
import waterPort from '@/assets/page-two/water-port.png'
import waterTerminal from '@/assets/page-two/water-terminal.png'
import waterEnterprise from '@/assets/page-two/water-enterprise.png'
import railTotalStations from '@/assets/page-two/rail-total-stations.png'
import railFreightStations from '@/assets/page-two/rail-freight-stations.png'
import airCargoThroughput from '@/assets/page-two/air-cargo-throughput.png'
import airWaterRatio from '@/assets/page-two/air-water-ratio.png'
import postalTotal from '@/assets/page-two/postal-total.png'
import expressVolume from '@/assets/page-two/express-volume.png'

export const freightFacilitySections = [
    {
        key: 'road',
        title: '公路货运场地',
        layout: 'road',
        items: [
            { label: '全市场站数', value: '65', unit: '个', icon: roadTotalStations },
            { label: '运营企业数', value: '48', unit: '家', icon: roadOperatingCompanies },
            { label: '占比面积', value: '7957', unit: '万㎡', icon: roadArea },
            { label: '物流节点数', value: '38', unit: '个', icon: roadLogisticsNodes }
        ]
    },
    {
        key: 'water',
        title: '水路货运场地',
        layout: 'water',
        items: [
            { label: '港口数', value: '12', unit: '家', icon: waterPort },
            { label: '码头数', value: '28', unit: '座', icon: waterTerminal },
            { label: '万吨级企业数', value: '36', unit: '家', icon: waterEnterprise }
        ]
    },
    {
        key: 'rail',
        title: '铁路货运场站',
        layout: 'card',
        items: [
            { label: '铁路场站总数', value: '18', unit: '个', icon: railTotalStations },
            { label: '铁路货运场站数', value: '12', unit: '个', icon: railFreightStations }
        ]
    },
    {
        key: 'air',
        title: '民航货运场站',
        layout: 'card',
        items: [
            { label: '年货邮吞吐量', value: '14.2', unit: '万吨', icon: airCargoThroughput },
            { label: '水路占比', value: '1.18', unit: '万吨', icon: airWaterRatio }
        ]
    },
    {
        key: 'postal',
        title: '邮政快递',
        layout: 'card',
        items: [
            { label: '邮政业务总量', value: '286', unit: '亿元', icon: postalTotal },
            { label: '快递业务量', value: '18.6', unit: '亿件', icon: expressVolume }
        ]
    }
]

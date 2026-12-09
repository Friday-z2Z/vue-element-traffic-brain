// 设施设备清单弹窗（公路/港航共用）：下拉配置 + 接口行映射
// 接口 GET /v1/link/devices（分页）+ GET /v1/shared/regions/tree（区县下拉）
import { deviceTypeLabels, formatDateTime } from '../../constants'

export const scopeOptions = [
    { label: '公路口径', value: 'road' },
    { label: '港航口径', value: 'port' }
]

// 设备类型下拉：枚举以接口文档为准（type: camera / sensor / scale）
export const deviceTypeOptions = [
    { label: '全部设备类型', value: 'all' },
    { label: deviceTypeLabels.camera, value: 'camera' },
    { label: deviceTypeLabels.sensor, value: 'sensor' },
    { label: deviceTypeLabels.scale, value: 'scale' }
]

export const statusOptions = [
    { label: '全部状态', value: 'all' },
    { label: '在线', value: 'online' },
    { label: '离线', value: 'offline' },
    { label: '停用', value: 'disabled' }
]

export const deviceColumns = [
    { key: 'index', label: '序号', flex: 0.45 },
    { key: 'code', label: '设备编号', flex: 1.05 },
    { key: 'name', label: '设备名称', flex: 1.7 },
    { key: 'type', label: '设备类型', flex: 1.55 },
    { key: 'district', label: '所属区县', flex: 0.7 },
    { key: 'route', label: '所属路线', flex: 1.1 },
    { key: 'location', label: '安装位置', flex: 1.45 },
    { key: 'network', label: '联网状态', flex: 0.7 },
    { key: 'rate', label: '在线率', flex: 0.65 },
    { key: 'time', label: '最近上报', flex: 1.25 },
    { key: 'status', label: '状态', flex: 0.55 },
    { key: 'action', label: '操作', flex: 0.55 }
]

export const detailItems = [
    { key: 'code', label: '设备编号' },
    { key: 'name', label: '设备名称' },
    { key: 'type', label: '设备类型' },
    { key: 'district', label: '所属区县' },
    { key: 'route', label: '所属路线' },
    { key: 'location', label: '安装位置' },
    { key: 'network', label: '联网状态' },
    { key: 'rate', label: '在线率' },
    { key: 'time', label: '最近上报' },
    { key: 'status', label: '状态' }
]

// 列表/详情记录映射：接口字段 → 表格行
export const mapDeviceRow = (item = {}) => ({
    id: item.id,
    code: item.recordCode || '',
    name: item.name || '',
    type: deviceTypeLabels[item.type] || item.type || '',
    district: item.regionName || '',
    route: item.routeName || '',
    location: item.installLocation || '',
    network: item.networkState || '',
    online: item.status === 'online',
    rate: item.onlineRate != null ? `${item.onlineRate}%` : '',
    time: formatDateTime(item.lastReportedAt),
    status: item.status == null ? '' : ({ online: '在线', offline: '离线', disabled: '停用' }[item.status] || item.status)
})

export const mapDeviceDetail = mapDeviceRow

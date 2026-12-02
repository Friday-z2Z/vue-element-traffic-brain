// 轨迹查询演示数据；接入真实接口后替换这两份数据即可。
export const VEHICLE_INFO = [
    { label: '车牌号', value: '浙BW4567' },
    { label: '车牌颜色', value: '黄' },
    { label: '经营范围', value: '道路普通货物运输' },
    { label: '车辆类型', value: '重型货车' },
    { label: '营运证号', value: '甬运管字330220222545' },
    { label: '道路运输证有效期起', value: '2024-04-15' },
    { label: '道路运输证有效期止', value: '2027-06-14' },
    { label: '营运状态', value: '报停' },
    { label: '行政区', value: '宁海县' },
    { label: '接入平台', value: '全国重点营运车辆联网' }
]

const DIRECTIONS = ['西南', '南', '东南', '东', '东北', '北', '西北', '西']

const SPEEDS = [71, 37, 46, 70, 58, 63, 41, 52, 66, 44, 39, 61, 73, 48, 55, 42, 68, 51, 35, 59]

// 以宁波市区为中心向外扩展的演示点位，前 4 条与设计稿一致
const BASE_POINTS = [
    { time: '2026-11-30 08:00', speed: 71, direction: '西南', lng: 121.59830, lat: 29.90510 },
    { time: '2026-11-30 08:05', speed: 37, direction: '西南', lng: 121.57778, lat: 29.87084 },
    { time: '2026-11-30 08:10', speed: 46, direction: '南', lng: 121.57264, lat: 29.84702 },
    { time: '2026-11-30 08:15', speed: 70, direction: '南', lng: 121.57199, lat: 29.80933 }
]

const pad = value => String(value).padStart(2, '0')

function buildTrackPoints() {
    const points = BASE_POINTS.slice()
    let minutes = 8 * 60 + 15
    for (let i = BASE_POINTS.length; i < 42; i++) {
        minutes += 5
        const hour = Math.floor(minutes / 60)
        const minute = minutes % 60
        const index = i - BASE_POINTS.length
        points.push({
            time: `2026-11-30 ${pad(hour)}:${pad(minute)}`,
            speed: SPEEDS[index % SPEEDS.length],
            direction: DIRECTIONS[index % DIRECTIONS.length],
            lng: Number((121.57199 - index * 0.0021).toFixed(5)),
            lat: Number((29.80933 - index * 0.0016).toFixed(5))
        })
    }
    return points
}

export const TRACK_POINTS = buildTrackPoints()

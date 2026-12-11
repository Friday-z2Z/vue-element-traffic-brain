import request from '@/utils/request'

// 人享其行 · 客运车船在线专题（巡游出租车 taxi / 网约出租车 rideHailing / 公共自行车 publicBike）
// 接口文档：03_人享其行客运车船在线三个专题接口文档.md
// 空结果表示该范围无记录，页面不回填演示值。null 不是 0。

const get = (url, params) => request({
    url,
    method: 'get',
    params,
    silent: true
})

// §1 专题对象清单：企业下拉/企业清单传 topic+kind=enterprise；车辆定位 kind=vehicle；网点 kind=station
export function getTopicObjects(params) {
    return get('/v1/travel/topics/objects', params)
}

// §2 专题对象基本信息（path 为清单行 id）
export function getTopicObjectDetail(id, params) {
    return get(`/v1/travel/topics/objects/${id}`, params)
}

// §3 专题对象详情指标/历史/关联明细（企业、车辆档案 panel=profile；网点桩位 series=docks）
export function getTopicObjectObservations(id, params) {
    return get(`/v1/travel/topics/objects/${id}/observations`, params)
}

// §4~§19 专题板块指标：/v1/travel/topics/{topic}/{module}/overview
// module：capacity 基础运力、ranking 驾驶员及企业排名、orders 订单量、mileage 里程、revenue 营收、
// stations 服务网点数、docks 桩位数、weekly-orders 周订单、monthly-orders 月度趋势、annual-orders 年度趋势
export function getTopicPanelOverview(topic, module, params) {
    return get(`/v1/travel/topics/${topic}/${module}/overview`, params)
}

// 从 data.list 中按 series(+dimension) 定位记录并取 value，未命中返回 null
export function pickValue(list, series, dimension) {
    const row = (list || []).find(item =>
        item.series === series &&
        (dimension === undefined || item.dimension === dimension))
    return row ? row.value : null
}

// 取某 series 的全部记录，按 recordDate 升序（趋势数据）
export function pickSeries(list, series) {
    return (list || [])
        .filter(item => item.series === series)
        .sort((a, b) => String(a.recordDate || '').localeCompare(String(b.recordDate || '')))
}

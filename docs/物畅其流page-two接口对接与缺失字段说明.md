# 物畅其流（page-two）接口对接说明与缺失字段梳理

> 依据接口文档 `trans-brain.md`（共 21 个接口）完成对接。
> 接口封装：`src/api/screen/freight.js`；公共参数/兜底工具：`src/views/screen/pages/page-two/utils.js`。

## 一、接口封装清单（src/api/screen/freight.js）

| 分组 | 接口函数 | 路径 | 关键参数 |
| --- | --- | --- | --- |
| 甬港畅通 | getParkingOverview | GET /v1/freight/parking/overview | year, month, regionCode |
| 甬港畅通 | getYardsOverview | GET /v1/freight/yards/overview | year, month, regionCode |
| 甬港畅通 | getReservationsOverview | GET /v1/freight/reservations/overview | year, month, regionCode |
| 甬港畅通 | getPortCapacity | GET /v1/freight/port/capacity | year, month, regionCode |
| 甬港畅通 | getPortFlows | GET /v1/freight/port/flows | year, month, regionCode |
| 甬港畅通 | getBillsOverview | GET /v1/freight/port/bills/overview | year, month, regionCode |
| 货运车船在线 | getCapacityOverview | GET /v1/freight/capacity/overview | year, subjectType |
| 货运车船在线 | getCapacityIndustries | GET /v1/freight/capacity/industries | year, subjectType |
| 货运车船在线 | getCapacityDistricts | GET /v1/freight/capacity/districts | year, subjectType |
| 货运车船在线 | getEnterpriseRankings | GET /v1/freight/enterprise-rankings | year |
| 货运车船在线 | getSupplyDemand | GET /v1/freight/supply-demand | year |
| 货运车船在线 | getWarningsOverview | GET /v1/freight/warnings/overview | period(7d/30d/year), year |
| 货运车船在线 | getVehicleTracks | GET /v1/freight/vehicle-tracks | **plateNo(必填)**, plateColor, view, startTime, endTime, page, pageSize |
| 物流图谱 | getFacilitiesOverview | GET /v1/freight/facilities/overview | year |
| 物流图谱 | getFacilitiesDistricts | GET /v1/freight/facilities/districts | year, type(road/water/rail/air/postal) |
| 物流图谱 | getFacilities | GET /v1/freight/facilities | **type(必填)**, year, keyword, regionCode, regionName, page, pageSize |
| 物流图谱 | getFreightVolumes | GET /v1/freight/volumes | year |
| 物流图谱 | getFreightTurnovers | GET /v1/freight/turnovers | year |
| 物流图谱 | getCargoFlowsOverview | GET /v1/freight/cargo-flows/overview | year |
| 总览/地图 | getFreightOverview | GET /v1/freight/overview | year, month, regionCode |
| 总览/地图 | getMapFeatures | GET /v1/freight/map/features | mapView(port/vehicles/logistics), keyword, page, pageSize, layer… |

## 二、组件对接映射

| 组件 | 数据来源 |
| --- | --- |
| FreightOnline 顶部 4 统计卡 | 运力规模总览 × 4（enterprise/vehicle/ship/practitioner）取 total |
| FreightOnline 业态环图 | 货运业态分析 × 4 取 items（value/share） |
| FreightOnline 区县堆叠条 | 货运区县分布 × 4 取 items + industries 分布 |
| CapacityOverview 运力规模总览 | getCapacityOverview（trend：normalCount/expiredCount/newCount） |
| SafetyWarning 安全预警总览 | getWarningsOverview（stats + types + qualificationCount/operationCount） |
| CreditRanking 企业预警数量分析 | getEnterpriseRankings（ranking） |
| SupplyDemand 注册地分析 | getSupplyDemand（priceIndex/emptyRate/monthlyTurnovers/districts） |
| PortSmooth 停车场/堆场 | getParkingOverview + getYardsOverview + getReservationsOverview |
| BillAnalysis 提箱单/流量流向 | getBillsOverview + getPortFlows（overview + trend） |
| PortTransport 港口运输量 | getPortFlows（overview.volume + trend.volume） |
| FreightFacilityPanel 货运场地总览 | getFacilitiesOverview（types.road/water/rail/air/postal） |
| DistrictSharePanel 区县场地占比 | getFacilitiesDistricts（按 tab type 切换请求并缓存） |
| FreightVolumePanel / TurnoverAnalysisPanel | getFreightVolumes / getFreightTurnovers（total/waterShare/series） |
| CargoAnalysisPanel 货运分析 | getCargoFlowsOverview（dailyTrips/containerInProvinceShare/directions） |
| TrackQuery 轨迹查询 | getVehicleTracks（vehicle + list，车牌号必填校验） |
| MapLegend ×3 / VehicleLegend 查询 | getMapFeatures（mapView 对应 port/logistics/vehicles） |
| FreightFacilityPanel 查看更多 | getFacilities（type 必填，已预留调用） |

## 三、请求参数预留（需从字典/配置取，当前先留空）

| 参数 | 涉及接口 | 当前处理 | 预留位置 |
| --- | --- | --- | --- |
| regionCode 地区编码 | 甬港畅通 6 个、物畅其流总览、货运场地查看更多、地图要素 | 统一传空（全域） | `page-two/utils.js` 的 `getRegionCode()`，接入字典后一处修改全局生效 |
| subjectType 统计主体 | 运力规模总览（CapacityOverview） | 暂定 vehicle | 组件内 `subjectType` 字段，待确认是否与顶部 tab 联动 |
| 业务年度 year | 全部接口 | 默认当前年 | 各组件 `year`，待接入统一筛选后替换 |
| 统计月份 month | 甬港畅通类接口 | 默认当前月（YYYY-MM） | `getBusinessMonth()`，月份格式（MM 还是 YYYY-MM）待联调确认 |

## 四、必填字段 / 数据缺口清单（重点）

### A. 接口完全没有对应字段（当前保留演示数据，需后端补充）

| # | 页面位置 | 缺失内容 | 说明 |
| --- | --- | --- | --- |
| 1 | 甬港畅通-港口整体运输能力统计 | 货代企业数、船代企业数、年业务量过亿企业数 | 21 个接口中无对应字段（getPortCapacity 仅货运企业在营/停业数）；仅"本月港口运输量"已接 getPortFlows.volume |
| 2 | 甬港畅通-预警清单表格 | 预警对象 / 所属企业 / 预警类型 / 处置状态明细 | 仅有安全预警统计总览接口，无明细列表查询接口，表格当前展示演示数据 |
| 3 | 货运车船在线-对外货运流向图 | 去程 / 回程两个流向数据 | getCargoFlowsOverview.directions 仅有单流向 dailyTrips，无去/回程拆分；图表已改为单系列渲染 |

### B. 接口有字段但编码/单位/口径待字典确认（响应侧映射预留）

| # | 页面位置 | 待确认项 | 当前处理 |
| --- | --- | --- | --- |
| 1 | 停车场/堆场-预约排名 | enterpriseRankings.dimension 为编码，编码→企业/场地名称字典缺失 | dimension 是名称时直接展示，否则兜底演示值（configs.js `buildRankItems`） |
| 2 | 停车场/堆场-业态构成 & 区县分布 | distribution 分组维度 key 与 dimension 编码字典缺失 | 解析不到分组时兜底演示值（configs.js `buildChartItems`/`buildDistrictItems`，`DIMENSION_KEY` 待替换） |
| 3 | 停车场/堆场-预约统计拆分 | 预约统计接口无停车场/堆场类型拆分参数，两个 tab 共用同一数据 | 已按文档对接，拆分口径待后端确认 |
| 4 | 堆场-周转率仪表盘 | 接口仅 turnoverCount（周转次数求和），无"次/月周转率"百分比口径 | 数值展示 turnoverCount，仪表盘环形比例暂用演示值 |
| 5 | 堆场-堆场能力 | capacity 计量单位未定义 | 页面按"万TEU"展示 |
| 6 | 港口运输量 | overview.volume 单位为吨 | 页面按万吨换算（/10000）展示 |
| 7 | 安全预警-预警种类 | types 的 key 为预警类型编码，编码→名称字典缺失 | `TYPE_NAMES` 预留映射，缺失时展示原始 key |
| 8 | 货运车船在线-区县分布堆叠 | 区县明细 industries 分布的 key 与展示业态映射字典缺失 | 按业态名称、兜底展示 key 双重匹配，匹配不上计 0（FreightOnline/data.js `buildDistricts`） |
| 9 | 货运量/周转量折线 | series 的年份与运输方式均为 additionalProperties，编码→中文名字典缺失 | 按系列中文名直取，取不到的系列不渲染（`buildVolumeSeries`/`buildTurnoverSeries`） |
| 10 | 提箱单/流量流向折线 | trend.dimension 统计周期粒度未定义（日/月） | 通用格式化：2026-01→"1月"、2026-01-05→"1-5"、其余原样（`formatPeriodLabel`） |
| 11 | 运力规模总览折线 | trend.month 月份标签格式未定义 | 同上走 `formatPeriodLabel` |
| 12 | 民航货运场站 | "水路占比"标签实际字段为 waterFreightVolume（水路货运量），口径不一致 | 沿用设计稿文案，data.js 已注释待确认 |
| 13 | 邮政快递 | expressVolume / businessAmount 单位口径未定义 | 页面按"万件/亿元"展示，接口有 amountUnit 字段可回填 |
| 14 | 区县场地占比 | type 枚举无"全部"，全部 tab 无对应枚举值 | 全部 tab 不传 type |
| 15 | 轨迹查询 | plateColor 传中文（黄/蓝…），接口可能要编码；startTime/endTime 格式（当前 YYYY-MM-DD HH:mm:ss） | 待联调确认，组件内 `toApiTime` 统一转换 |
| 16 | 货运地图要素 | 搜索结果点位绘制到地图 | 已接 getMapFeatures 并 emit `search-result`，绘制逻辑待联调 |

### C. 已封装暂未使用的接口

| 接口 | 说明 |
| --- | --- |
| getPortCapacity（货运企业经营状态统计） | 页面无对应展示模块，已预留 |
| getFreightOverview（物畅其流总览） | 模块级汇总接口，page-two 无直接消费组件，已预留 |

## 五、验证方式

1. 启动开发环境后进入"物畅其流"二级页，三个 tab（甬港畅通 / 货运车船在线 / 物流图谱）全部模块自动请求接口；
2. 接口异常时各组件静默兜底为 0 / 空列表（null ≠ 0 的兜底统一在 `page-two/utils.js` 的 `toNum`/`toRate`）；
3. 轨迹查询：不填车牌号点击查询会提示"请输入车牌号码"；填入车牌号后展示车辆信息 + 轨迹列表并在地图绘制轨迹线；
4. 图表纵/横轴上限均改为按接口数据自适应，避免写死截断。

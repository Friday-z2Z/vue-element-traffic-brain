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

### A. 接口完全没有对应字段（演示数据已移除，无数据期间展示 '-' / 空状态，需后端补充）

| # | 页面位置 | 缺失内容 | 说明 |
| --- | --- | --- | --- |
| 1 | 甬港畅通-港口整体运输能力统计 | 货代企业数、船代企业数、年业务量过亿企业数 | 21 个接口中无对应字段（getPortCapacity 仅货运企业在营/停业数）；统计卡固定展示 '-'，仅"本月港口运输量"已接 getPortFlows.volume |
| 2 | 甬港畅通-预警清单表格 | 预警对象 / 所属企业 / 预警类型 / 处置状态明细 | 仅有安全预警统计总览接口，无明细列表查询接口；演示数据文件（WarningList/data.js）已删除，无数据期间展示空状态 |
| 3 | 货运车船在线-对外货运流向图 | 去程 / 回程两个流向数据 | getCargoFlowsOverview.directions 仅有单流向 dailyTrips，无去/回程拆分；图表已改为单系列渲染 |

### B. 接口有字段但编码/单位/口径待字典确认（响应侧映射预留）

| # | 页面位置 | 待确认项 | 当前处理 |
| --- | --- | --- | --- |
| 1 | 停车场/堆场-预约排名 | enterpriseRankings.dimension 为编码，编码→企业/场地名称字典缺失 | dimension 是名称时直接展示；解析不到时返回空数组，列表展示空状态（configs.js `buildRankItems`） |
| 2 | 停车场/堆场-业态构成 & 区县分布 | distribution 分组维度 key 与 dimension 编码字典缺失 | 解析不到分组时返回空数组，图表/列表展示空状态（configs.js `buildChartItems`/`buildDistrictItems`，`DIMENSION_KEY` 待替换） |
| 3 | 停车场/堆场-预约统计拆分 | 预约统计接口无停车场/堆场类型拆分参数，两个 tab 共用同一数据 | 已按文档对接，拆分口径待后端确认 |
| 4 | 堆场-周转率仪表盘 | 接口仅 turnoverCount（周转次数求和），无"次/月周转率"百分比口径 | 数值展示 turnoverCount（缺失 '-'），仪表盘环形比例无百分比口径，待确认前不填充 |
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
| 15 | 轨迹查询 | plateColor 传中文（黄/蓝…），接口可能要编码；startTime/endTime 格式（当前 YYYY-MM-DD HH:mm:ss） | 已接入字典接口 `plate_color`（见「六、无数据与异常处理约定」第 5 条）：字典返回后下拉传编码、车辆信息按编码转名称；字典未覆盖时回退静态枚举（中文）。时间格式由组件内 `toApiTime` 统一转换 |
| 16 | 货运地图要素 | 搜索结果点位绘制到地图 | 已接 getMapFeatures 并 emit `search-result`，绘制逻辑待联调 |

### C. 已封装暂未使用的接口

| 接口 | 说明 |
| --- | --- |
| getPortCapacity（货运企业经营状态统计） | 页面无对应展示模块，已预留 |
| getFreightOverview（物畅其流总览） | 模块级汇总接口，page-two 无直接消费组件，已预留 |

## 五、验证方式

1. 启动开发环境后进入"物畅其流"二级页，三个 tab（甬港畅通 / 货运车船在线 / 物流图谱）全部模块自动请求接口；
2. 接口正常时展示真实数据（真实 0 正常展示为 0）；接口异常 / 无数据时各点位按「六、无数据与异常处理约定」展示 '-' 或空状态；
3. 轨迹查询：不填车牌号点击查询会提示"请输入车牌号码"；填入车牌号后展示车辆信息 + 轨迹列表并在地图绘制轨迹线；
4. 图表纵/横轴上限均改为按接口数据自适应，避免写死截断。

## 六、无数据与异常处理约定

> 本节口径与工程在线（page-one）缺陷说明文档第四节一致，适用于 page-two 全部组件。

### 1. 无数据的两种展示形态

| 形态 | 适用点位 | 示例 |
| --- | --- | --- |
| `'-'` | 统计卡、单值字段、列表行内字段 | 顶部 4 主体卡、安全预警统计卡、空驶率/运价指数、区县合计、车辆信息行内字段等 |
| 空状态 `<Empty auto />` | 列表、图表、明细表格 | 供需柱状图、业态环图、企业排名列表、预警清单、轨迹列表等 |

- 容器高度较小处（估算显示高度 < 120px 的卡片/条状区，如轨迹查询的车辆信息面板）使用 `<Empty auto icon-hide />`（只显示"暂无内容"文本，不渲染图标）。
- 模板仅通过 `v-if / v-else` 切换空状态，原有 DOM 结构、类名、样式不变。

### 2. 关键口径

- **null / undefined / 空串 = 无数据 = '-'**；**真实 0 是有值**，正常展示 0（0 ≠ 缺失）。
- 统一工具：`page-two/utils.js` 新增 `hasValue(value)`、`missText(value, fallback='-')`（列表/单值展示）、`formatNumberOrDash(value)`（统计卡数值）、`formatRateOrDash(value)`（统计卡比率，负数按 0 展示）。
- **请求失败与 `meta.dataState === 'NO_DATA'` 同语义**：`pickData(res)`（utils.js）统一提取接口 data，请求失败（组件 catch 后传 null）或 dataState 为 NO_DATA 时返回 null，组件据此置空数据并展示 '-' / 空状态。
- 所有请求 catch 统一 `console.warn('[物畅其流] xxx接口请求失败', err)` 并置空数据；不抛错、不弹 Message（轨迹查询车牌号必填校验的提示除外，属于表单校验）。
- 图表类数据的补充口径：列表/柱状数据中**指标缺失的周期/区县不参与绘制**（构建行时过滤）；统计值缺失时图表轴/图例展示 '-'（如区县堆叠条的合计标签）。

### 3. 各点位无数据表现速查

| 点位 | 失败 / NO_DATA / 空数据时的表现 |
| --- | --- |
| FreightOnline 顶部 4 主体统计卡 | '-' |
| FreightOnline 业态环图 + 图例 | `<Empty auto />`（中心合计 '-'） |
| FreightOnline 区县堆叠条 | `<Empty auto />` |
| CapacityOverview 运力规模折线 | 统计区 '-' + 图表 `<Empty auto />` |
| SafetyWarning 统计卡 / 资质计数 | '-' |
| SafetyWarning 预警种类环图 | `<Empty auto />` |
| CreditRanking 企业排名列表 | `<Empty auto />` |
| SupplyDemand 统计卡 / 柱状图 / 汇总行 | 统计卡 '-'、图表 `<Empty auto />`、汇总行 '-' |
| ParkingYardService 统计卡 / 预约数 / 覆盖县区 | '-' |
| FacilityView 业态环图 | `<Empty auto />` |
| ReservationPanel / DistrictPanel 列表 | `<Empty auto />` |
| PortTransport 统计卡（货代/船代/过亿企业为缺口字段） | '-' |
| PortTransport / BillAnalysis 柱状图 | `<Empty auto />`（统计卡 '-'） |
| WarningList 预警清单 | `<Empty auto />`（明细接口缺失前恒为空状态） |
| FreightFacilityPanel 场地总览区块 | 整体 `<Empty auto />` |
| DistrictSharePanel 环图 + 图例 | `<Empty auto />`（中心合计 '-'） |
| FreightVolumePanel / TurnoverAnalysisPanel / CargoAnalysisPanel | 统计卡 '-' + 图表 `<Empty auto />` |
| TrackQuery 车辆信息面板 | `<Empty auto icon-hide />` |
| TrackQuery 轨迹列表 | `<Empty auto />` |

### 4. 字典接入说明

- 新增封装：`src/api/screen/freight-dict-miss.js`，对应字典接口 `GET /v1/shared/dictionaries/{type}`（返回 `data: [{ dictValue, dictLabel }]`）。
- `getDictOptions(type)` 返回选项数组，`getDictLabelMap(type)` 返回 `{ dictValue: dictLabel }` 映射；同一 type 内存缓存（Promise 级），全局只请求一次，避免重复请求；请求失败不缓存、下次调用自动重试，失败/NO_DATA 返回空数组，不抛错不弹提示。
- 已接入点位：TrackQuery 车牌颜色（type=`plate_color`）——下拉选项、查询参数（传编码）、车辆信息"车牌颜色"字段（编码转名称）。字典未覆盖或请求失败时回退静态枚举（蓝/黄/绿/白/黑，中文直传），保证表单可用。
- 保留的静态枚举（字典无法覆盖，非接口数据）：系列图例名（在册正常/资质过期/新增备案等字段标签）、预警类型 `TYPE_NAMES` 映射（待预警类型字典确认后替换）、表单页签/列名等纯静态文案。

### 5. 演示数据清理结论

- 已删除纯演示数据文件：`CreditRanking/data.js`（creditRows 演示行）、`PortSmooth/components/WarningList/data.js`（warningRows 演示行）。
- 保留的 `data.js` / `configs.js` 均为图表构建逻辑（`buildXxxOption`/`buildTabData` 等），非演示数据；其中的兜底演示内容已移除：FreightOnline/data.js 的业态名称兜底文案（缺失展示 '-'）、ParkingYardService/configs.js 的全部 `FALLBACK_*` 演示数组、堆场周转率仪表盘演示比例。
- 组件 `data()` 中的统计卡初始值统一由 '0' / 240 / 96 / 50 等演示值改为 '-'，空列表初始为 `[]`。

### 6. 验证方式（无数据场景）

1. 联调后端关闭 / 断网重试：各点位应展示 '-' 或空状态，控制台出现 `[物畅其流] xxx接口请求失败` warn，页面无报错弹窗；
2. 后端返回 `meta.dataState === 'NO_DATA'`：表现与请求失败一致；
3. 后端返回真实 0：统计卡展示 0（不是 '-'），列表展示 0 行数据；
4. 字典接口正常返回 `plate_color`：轨迹查询车牌颜色下拉切换为字典项、查询参数传编码；字典接口异常时下拉回退静态枚举。


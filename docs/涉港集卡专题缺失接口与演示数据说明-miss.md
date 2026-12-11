# 涉港集卡专题（物畅其流-货运车船在线）缺失接口与演示数据说明

> 依据接口文档《02_物畅其流货运车船在线专题接口文档(1).md》第 25~36 节共 12 个涉港集卡专属接口完成对接（2026-12-11）。
> 接口封装：`src/api/screen/port-container-miss.js`（前缀 `/v1/freight/topics/container/cards/`，均为 GET）。
> 数据策略：**有接口的模块已全部切换真实数据**——初始为空值，接口成功后覆盖；NO_DATA / 请求失败显示 0 或空态，不再兜底假数据；**缺接口的模块保留原型演示数据**，代码中以 `TODO-miss` 注释标注，待后端补充接口后替换。

## 一、已对接接口清单（12 个，均为真实数据）

| # | 接口 | 路径 | 对接组件 |
| --- | --- | --- | --- |
| 1 | 涉港企业 总览 | GET /v1/freight/topics/container/cards/enterprises/overview（无参） | PortLeft.vue |
| 2 | 涉港企业 详情 | GET .../enterprises/detail（section=main/s1/s2/s3/s4 + dataVersion） | PortEnterpriseDrill-miss.vue、PortFacilityPanel-miss.vue |
| 3 | 集卡车辆 总览 | GET .../vehicles/overview（无参） | PortLeft.vue |
| 4 | 集卡车辆 详情 | GET .../vehicles/detail（section=main） | PortVehicleDrill-miss.vue |
| 5 | 从业人员 总览 | GET .../practitioners/overview（无参） | PortLeft.vue |
| 6 | 从业人员 详情 | GET .../practitioners/detail（section=main） | PortStaffDrill-miss.vue |
| 7 | 集卡供需运行 总览 | GET .../supply-demand/overview（无参） | PortRight.vue |
| 8 | 集卡供需运行 详情 | GET .../supply-demand/detail（section=main） | PortSupplyDrill-miss.vue |
| 9 | 提箱效率 总览 | GET .../pickup-efficiency/overview（无参） | PortRight.vue |
| 10 | 提箱效率 详情 | GET .../pickup-efficiency/detail（section=main） | PortPickupDrill-miss.vue |
| 11 | 安全预警 总览 | GET .../safety-warnings/overview（无参） | PortRight.vue |
| 12 | 安全预警 详情 | GET .../safety-warnings/detail（section=main） | PortSafetyDrill-miss.vue |

说明：

- overview 均无参数；detail 均传 `section` + `dataVersion`（取自总览响应 `meta.dataVersion`，逐级下发）。
- 涉港企业弹窗 s1 运量折线支持 grains 粒度切换（近 3 个月 / 近 6 个月 / 全年 12 个月），各粒度一次请求后客户端缓存切换。

## 二、缺失接口清单（重点，当前保留演示数据）

### A. 明细表格行数据——文档仅提供表格列 / 筛选项定义，无 rows 数据接口

以下 8 处明细列表的「列定义、筛选项」文档中有描述，但**全部文档中没有返回明细行的数据接口**，当前展示为原型演示数据：

| # | 弹窗 / 位置 | 明细列表 | 已实现的列定义（与文档一致） | 代码位置 |
| --- | --- | --- | --- | --- |
| 1 | 涉港企业弹窗 | 涉港集卡企业列表 TOP8 | 企业名称 / 所在区县 / 信用等级 / 车辆数（辆）/ 上月运量（万吨） | PortEnterpriseDrill-miss.vue |
| 2 | 涉港企业弹窗 | 上月运力排名 TOP8（按运量横条） | 企业名称 + 运量 | PortEnterpriseDrill-miss.vue（enterpriseRank） |
| 3 | 涉港企业弹窗-配套设施分析页签 | 停车场明细列表 | 停车场名称 / 所在区县 / 停车位数（个）/ 今日预约量（单）/ 类型 | PortFacilityPanel-miss.vue（parkingRows） |
| 4 | 涉港企业弹窗-配套设施分析页签 | 堆场明细列表 | 堆场名称 / 所在区县 / 堆场能力（TEU）/ 空箱率 / 今日预约量（单） | PortFacilityPanel-miss.vue（yardRows） |
| 5 | 集卡车辆弹窗 | 集卡车辆明细列表 | 车牌 / 所属企业 / 能源类型 / 注册地 / 车龄 / 是否从事危险货物运输 / 运行状态 | PortVehicleDrill-miss.vue |
| 6 | 从业人员弹窗 | 人员明细列表 | 姓名 / 所属企业 / 岗位 / 年龄 / 是否从事危险货物运输 | PortStaffDrill-miss.vue |
| 7 | 集卡供需运行弹窗 | 主要线路运价明细 TOP8 | 线路 / 运价（元/车）/ 环比 / 样本量（车）/ 市场状态 | PortSupplyDrill-miss.vue（portPriceRows） |
| 8 | 集卡供需运行弹窗 | 堆场作业明细 TOP8 | 堆场名称 / 区县 / 在场箱量（TEU）/ 空箱率 / 周转率 / 状态 | PortSupplyDrill-miss.vue（yardEmptyRows） |
| 9 | 提箱效率弹窗 | 提箱超时明细 TOP8 | 提箱单号 / 所属企业 / 车牌 / 预约时间 / 实际提箱 / 时长 / 状态 | PortPickupDrill-miss.vue |
| 10 | 安全预警弹窗 | 安全预警明细 | 预警类型 / 预警类别 / 预警数（条）/ 占比 / 涉及企业 / 状态 | PortSafetyDrill-miss.vue |

> 需要后端补充：各明细列表的分页查询接口（含筛选参数）。补充后替换对应组件内 `TODO-miss` 标注的演示数据即可，列定义无需变动。

### B. 二级详情视图——9 个详情视图无对应 section

detail 接口仅覆盖弹窗一级分析视图（main / s1~s4），以下 **9 个二级详情视图文档中没有对应 section 与数据结构**，当前除「名称类字段取自点击行」外均为固定演示数据：

| # | 详情视图 | 入口交互 | 代码位置 |
| --- | --- | --- | --- |
| 1 | 涉港企业详情 | 涉港企业弹窗 · 企业列表行点击 | PortEnterpriseDetail-miss.vue |
| 2 | 停车场详情 | 配套设施分析 · 停车场列表行点击 | PortParkingDetail-miss.vue |
| 3 | 堆场详情 | 配套设施分析 · 堆场列表行点击 | PortYardDetail-miss.vue |
| 4 | 集卡车辆详情 | 集卡车辆弹窗 · 明细行点击 | PortVehicleDetail-miss.vue |
| 5 | 从业人员详情 | 从业人员弹窗 · 明细行点击 | PortStaffDetail-miss.vue（身份证号 / 联系电话已脱敏） |
| 6 | 线路运价详情 | 集卡供需运行弹窗 · 线路明细行点击 | PortRouteDetail-miss.vue |
| 7 | 堆场作业详情 | 集卡供需运行弹窗 · 堆场作业明细行点击 | PortYardWorkDetail-miss.vue |
| 8 | 提箱超时详情 | 提箱效率弹窗 · 超时明细行点击 | PortPickupDetail-miss.vue |
| 9 | 预警类型详情 | 安全预警弹窗 · 预警明细行点击 | PortSafetyDetail-miss.vue |

> 需要后端补充：9 个详情视图的数据结构定义（建议在 detail 接口扩展 section，或提供独立详情接口）。

### C. 功能性缺口（接口有定义，暂无对应 UI / 交互）

| # | 缺口 | 说明 | 当前处理 |
| --- | --- | --- | --- |
| 1 | overview 的 chart.seriesFilter | 涉港企业总览接口返回「企业类型切换」筛选定义，但专题面板无对应切换 UI | 面板固定使用 series[0] |
| 2 | detail main 的 s2（配套设施分析）分区 | main 返回 s2 分区，但弹窗页签未为其设计独立 UI | 配套设施分析页签直接对接 s3（停车场）/ s4（堆场） |

## 三、口径 / 原型待确认项（接口与原型不一致处，代码已注释标注）

| # | 位置 | 问题 | 当前处理 |
| --- | --- | --- | --- |
| 1 | 右列 · 集卡供需运行第 3 统计卡 | 原型「月度吞吐量（标箱）」，接口口径为「进出港趟次（趟）」 | 按接口口径展示 |
| 2 | 右列 · 集卡供需运行折线 | 原型「月度吞吐量走势」，接口为「近 12 个月集卡运价指数（2024 年=100）」 | 按接口口径展示 |
| 3 | 右列 · 安全预警监测卡 1 | 原型「预警异常处置（起）」，接口口径为「经营资质预警（条）」 | 按接口口径展示 |
| 4 | 涉港企业弹窗 · 筛选区 | 原型重复出现两个「企业名称」输入框 | 按法定代表人口径实现，待原型确认 |
| 5 | 提箱超时详情 | 原型栅格「车牌号」列的值为提箱单号（疑似错位） | 按车牌口径取点击行数据 |
| 6 | 线路运价详情 | 详情统计卡运价 632 元/车 与列表行运价 4180 口径不一致 | 按原型保留固定值，待接口确认 |
| 7 | 人员详情 | 原型统计卡「押运员」与栅格「装卸管理员」口径不一致；原型日期笔误「208-02-10」 | 统计卡按原型「押运员」保留；日期修正为 2008-02-10 |
| 8 | 车辆详情 | 统计卡「正常营运」与列表「运行状态（在途/领驶中/停驶）」口径不同 | 统计卡按原型固定展示「正常营运」 |
| 9 | 堆场作业详情 | 详情作业箱量 3195 与列表行在场箱量 3960 口径不一致 | 按原型保留固定值，待接口确认 |

## 四、演示数据保留位置索引（待接口补充后替换）

| 文件 | TODO-miss 位置 | 保留内容 |
| --- | --- | --- |
| PortEnterpriseDrill-miss.vue | L121 | 企业运力排名 + 企业列表明细行 |
| PortFacilityPanel-miss.vue | L147 | 停车场 / 堆场明细列表行 |
| PortVehicleDrill-miss.vue | L105 | 集卡车辆明细行 |
| PortStaffDrill-miss.vue | L92 | 从业人员明细行 |
| PortSupplyDrill-miss.vue | L155 | 线路运价 / 堆场作业明细行 |
| PortPickupDrill-miss.vue | L86 | 提箱超时明细行 |
| PortSafetyDrill-miss.vue | L129 | 安全预警明细行 |
| PortEnterpriseDetail-miss.vue | L138 | 企业详情固定档案 / 列表 |
| PortParkingDetail-miss.vue | L132 | 停车场详情固定档案 / 列表 |
| PortYardDetail-miss.vue | L132 | 堆场详情固定档案 / 列表 |
| PortVehicleDetail-miss.vue | L133 | 车辆详情固定档案 / 列表 |
| PortStaffDetail-miss.vue | L135 | 人员详情固定档案 / 列表 |
| PortRouteDetail-miss.vue | L130 | 线路运价详情固定档案 / 列表 |
| PortYardWorkDetail-miss.vue | L123 | 堆场作业详情固定档案 / 列表 |
| PortPickupDetail-miss.vue | L128 | 提箱超时详情固定档案 / 列表 |
| PortSafetyDetail-miss.vue | L130 | 预警类型详情固定档案 / 列表 |

> 备注：危险运输专题（DangerLeft.vue / DangerRight.vue）当前整体为静态演示数据（无对应接口文档），不在本文档范围内，待提供接口文档后另行对接。

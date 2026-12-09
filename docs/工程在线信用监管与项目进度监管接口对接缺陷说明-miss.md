# 内畅外联-工程在线 信用监管 / 项目进度监管 接口对接与缺陷说明

> 对接范围：仅「工程在线」右列两大模块 —— **信用监管**（CreditContent / CreditSupervise / LevelDialog）与**项目进度监管**（ProgressContent / ProgressDetail / InvestSupervise 全部 4 个页签及弹窗）。
> 接口文档：`trans-brain (1).md`「内畅外联接口/工程在线」章节（业务接口）、`trans-brain (3).md`（字典接口）。
> 说明：本文档由本次对接整理，供后端补字段、前端后续迭代与联调测试参考。所有新建文件均带 `-miss` 标注（多人协同防重名），代码中保留演示数据处均有 `TODO-miss` 注释可全局搜索。

---

## 一、新建 / 修改文件清单

### 接口封装（新建，均带 -miss 标注）
| 文件 | 内容 |
|---|---|
| `src/api/screen/project-online-credit-miss.js` | 信用监管 6 个接口封装（+ 1 个待实现接口注释占位） |
| `src/api/screen/project-online-progress-miss.js` | 项目进度监管 15 个接口封装（3 个接口评估后不适用，文件头注明原因） |
| `src/api/screen/project-online-dict-miss.js` | 字典接口 `GET /v1/shared/dictionaries/{type}`（两模块共用） |
| `.../ProjectOnline/miss-utils.js` | 公共兜底工具：toNum（null/缺失→0，计算用）、missText（null/缺失→'-'，展示用）、toRate（负数→0）、formatNumber、getMissYear、getMissMonth、getMissRegionCode、missPageParams |
| `.../ProjectOnline/progress-miss.js` | 进度模块枚举映射表 + 参数/取数工具 + 全部接口→UI 数据映射构建函数 |
| `.../ProjectOnline/components/CreditSupervise/credit-miss.js` | 信用模块枚举映射 + 数据构建函数（缺失字段返回 null，展示层显示 '-'） |
| `src/components/Empty/index.vue` | 空状态统一使用项目全局组件 src/components/Empty（`<Empty auto />`） |

### 组件改造（模板/DOM/样式均未动，仅数据源切换为接口驱动）
- **信用监管**：`CreditContent/index.vue`（右列面板卡）、`CreditSupervise/index.vue`（查看详情页）、`CreditSupervise/LevelDialog/index.vue`（等级认定弹窗）
- **项目进度监管**：`ProgressContent/index.vue`、`ProgressContent/ProgressExtra.vue`、`ProgressContent/ProgressDetail/index.vue` 及 `tables/` 两表格；`InvestSupervise/index.vue`（invest 页签）、`InvestProjectDetail/index.vue`、`PreProgress/index.vue`、`IssueMonitor/index.vue`、`ProjectAdvance/index.vue` 及 `ProjectDetail / StartingDetail / ToBuildingDetail` 三个详情弹窗

### 删除的演示数据文件（7 个，已确认全仓库无其他引用）
- `CreditContent/credit.js`、`CreditSupervise/credit-supervise.js`
- `ProgressContent/progress.js`、`InvestSupervise/invest.js`、`pre.js`、`issue.js`、`advance.js`

> 组件 data() 初始值全部改为 null / 空数组；无数据时数值显示 `-`、列表/图表显示空状态组件（详见第四节）。

---

## 二、组件 ↔ 接口映射总表

### 信用监管（`/v1/link/credit/*`）
| UI 点位 | 接口 / 取数 |
|---|---|
| 面板卡·参评企业 | 总览 `overview.participatingEnterprises` |
| 面板卡·扣分明细（条） | 单位扣分 total + 人员扣分 total 聚合 |
| 面板卡·扣分总额（分） | 两类扣分记录 `scoreChange` 求和 |
| 面板卡·信用等级五档 + 合计 | 等级认定列表 `grade` 聚合，合计取接口 `total` |
| 面板卡·单位/人员扣分条数 | 加扣分列表 `subjectType` + `adjustmentType=deduction` 的 `total` |
| 面板卡·信用附加分 | 加分记录 `scoreChange` 求和 |
| 详情页·总览 stats | 参评企业=总览；加分审定=加分记录按企业去重计数；扣分总数=扣分求和 |
| 详情页·单位/人员扣分列表 | 加扣分列表（name / scoreChange / processStatus 映射，`sortBy=scoreChange&sortDirection=asc` 扣分多在前） |
| 详情页·企业附加分卡 | score=加分求和；desc=首条 `reason` |
| LevelDialog 弹窗 | 等级认定列表（grade 筛选、档位 chips 计数、表格七列，`sortBy=determinedAt&sortDirection=desc`） |

### 项目进度监管（`/v1/link/projects/*`）
| UI 点位 | 接口 / 取数 |
|---|---|
| 面板卡·全部项目/已开工 | 总览 `projectSummary.total / startedCount` |
| 面板卡·续建/促开工/促开工转在建 柱 | 总览 `categoryCounts` |
| 面板卡+Extra·正常/关注/滞后 | 总览 `lightCounts`（green/yellow/red） |
| 总览弹窗·类别进度表 | 总览×4（合计 + 三类各一次，取各类 `projectSummary`，开工率按页面口径重算） |
| 总览弹窗·重点项目清单表 | 项目列表查询（进度=年度进度完成率，状态=light 映射） |
| 详情页·投资汇总表/项目卡片 | 总览 `investmentSummary` + 项目列表（`sortBy=annualPlan&sortDirection=desc`） |
| InvestProjectDetail 弹窗 | 项目详情查询为主 + 结构进度/征地迁改兜底 |
| PreProgress 页签 | 前期储备总览 + 列表（覆盖领域/规模分档前端计算） |
| ProjectAdvance 页签+3 弹窗 | 总览类别计数 + 项目列表本地筛选 + 批复节点时间轴（计划日期升序） |
| IssueMonitor 页签 | 项目列表（亮灯/分类/重点关注）+ 问题监测总览（状态分布）+ 问题记录列表（类型分布） |

---

## 三、缺陷与待确认事项（重点）

### A 类：接口完全没有对应字段（页面显示 `-`，后端补充字段后回填映射）

**信用监管**
1. 单位/人员扣分列表「项目名称」列：接口仅返回 `projectId` / `projectSectionId` 标识，**无项目名称字段** → 当前恒显示 `-`。
2. 企业附加分卡片 `title`（项目名）、`rule`（加分规则说明）无字段 → 当前显示 `-`；`desc` 取首条加分记录 `reason`。
3. **建议后端补充**：加扣分记录返回体增加 `projectName`；总览或附加分接口增加加分规则说明。

**项目进度监管**
1. 四个详情弹窗底部「数据来源」文字（附件1/附件2/挂图作战统计表名）：接口无来源字段 → 当前固定显示「数据来源：-」。
2. ToBuildingDetail「二季度目标」：接口无 q2Target 字段 → 沿用「年度目标 × 50%」前端估算口径（代码已注释）。
3. 结构进度条目标为「实际值 × 60%」前端估算（接口无对应字段）。

### B 类：字段编码 / 单位 / 口径待确认

**两个模块共有**
1. **分页 pageSize 冲突（高优先级）**：多个分页接口文档声明 `pageSize` 上限 100，但按本项目「一次拉全量」约定统一传 999。若后端按 100 截断：信用五档聚合数、弹窗 chips 计数将小于真实 `total`；重点项目清单/项目卡片可能只显示 100 条。**需后端确认实际行为**。
2. `regionCode` 全局预留为空（全域统计），统一入口 `getMissRegionCode()`；`year` 统一取当前年度。

**信用监管**
1. 加扣分记录 `processStatus` 文档未定义枚举 → 原值直显，缺失回退演示状态；非「已扣分」按待审核样式。
2. LevelDialog「类别」取 `industryCategory`（无枚举说明）原值，为空回退 `scheme` 枚举映射（建设/货运/客运/维修）；「更新时间」取 `determinedAt` 时间戳（单位未明确，按毫秒/秒自适应）。
3. 「加分审定」口径：加分记录按 `enterpriseId` 去重计数（沿用设计稿「家」单位）；扣分总额未用总览 `score`（其为平均评分），改用记录聚合。

**项目进度监管**
1. **投资金额单位**：文档投资字段单位为元（CNY），页面统一 `/1e8` 展示亿元保留 2 位；若后端实际为万元，改 `progress-miss.js` 的 `missCnyToYi` 一处即可。
2. 总览 `lightCounts` 文档未列明键名，按 light 枚举 `green/yellow/red` 读取，读不到显示 0。
3. 总览 `startRate` 定义为 已开工÷总数，页面口径为 已开工÷计划开工 → 类别进度表沿用页面口径重算。
4. `ownerOrgId` / `orgId` **无单位名称映射**：详情弹窗「实施单位」、重点问题卡片「单位」、前期清单「org」目前只能显示 ID 或地名，需后端提供单位名称字典或字段。
5. 页面行业下拉仅 公路/水运/市政/铁路 4 项，接口 `industryCode` 枚举 8 项（轨道交通/城市公交/邮政物流/低空新基建 无法被筛选选中）；「市政」在接口枚举中不存在。
6. 前期储备 `status` 映射：stock/adjusted → 在库、removed → 待删除（「待删除」与「移除」语义是否一致待确认）；前期储备接口未提供「覆盖领域 10 类」「部门中文名」。
7. 问题监测总览状态分布中心数为**问题记录数**，页面文案为「共 N 个项目」，口径差异（文案未改，需确认）。
8. 项目详情 `nodes` 文档未承诺顺序，促开工弹窗按 `plannedDate` 升序自行排序。

### C 类：已封装未使用 / 待实现接口

**信用监管**
- 已封装未接 UI（现有界面无入口）：加扣分记录详情、信用等级认定详情（含加扣分明细）、标段信用评分明细分页查询。
- `POST /v1/link/credit/reward-applications` 企业奖励加分申请：后端标注**待实现**（响应 501/MODULE_NOT_IMPLEMENTED），未接 UI，封装文件中以注释占位（跟踪号 TODO-CREDIT-REWARD-001）。
- 总览响应中 `trend / yearOnYear / distribution / enterpriseRankings / details` 等字段现有 UI 无对应展示位，未消费。

**项目进度监管**
- 已封装未用（无对应 UI 区块）：进度填报记录列表、标段分页、工程分项计划与实绩分页。
- 页面无详情入口未接：前期阶段子事项分页、问题记录详情、前期储备项目详情。
- 评估后**不适用未封装**：项目标签列表（标签编码与现有筛选无对应）、规划项目分页（展示位已被前期储备接口覆盖）、来源标识映射分页（无展示位）。

---

## 四、无数据与异常处理约定（供测试理解页面行为）

1. **无演示数据**：所有组件初始值为 null / 空数组，页面不再内置任何演示数据；后端不可用时页面显示 `-` 与空状态，而非假数据。
2. **`-` 与空状态的区分**：统计卡/单值字段无数据 → 显示 `-`；列表/图表/表格无数据 → 显示通用空状态组件（全局 Empty 组件，auto 模式）。
3. **请求失败与 NO_DATA 同语义**：接口报错（catch，console.warn 记录不弹窗）与 `meta.dataState === 'NO_DATA'` 均置空数据 → 显示 `-` / 空状态。
4. **真实 0 正常展示**：后端返回的真实 0（含聚合和为 0）显示 0，与缺失（null → `-`）严格区分；计算层用 toNum（缺失按 0 参与运算），展示层用 missText。
5. **弹窗请求时机**：LevelDialog 首次打开拉取（失败下次打开重试）；四个进度详情弹窗在 `visible` 变 true 时请求。
6. **筛选联动**：ProgressDetail 弹窗「项目阶段/区域/年度」变更即重新请求并回显；全局年度/地区参数统一由 `miss-utils` 注入，后续调整只改一处。
7. **验证方式**：改动文件 ESLint 0 错误；ProjectOnline 全模块相对导入机械校验 0 失败。启动 dev server 后进入大屏 page-one「工程在线」，正常联调看真实数据；断网/后端无数据时确认各点位为 `-` 或空状态、无 JS 报错。

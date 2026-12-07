# 项目约束

## 地图 API

所有地图相关操作必须严格使用天地图 JS API 4.0：

- 官方文档：http://lbs.tianditu.gov.cn/api/js4.0/class.html
- 适用范围包括但不限于地图初始化、中心点/缩放、视野适配、覆盖物（Marker、Label、Polygon、Polyline、Circle）、事件绑定、图层增删与地图控件。
- 禁止使用其他地图 SDK、ECharts 地图、自绘 SVG/Canvas 或直接操作地图 DOM 来替代天地图 API。
- 新增地图能力时，应先查阅上述文档，确认使用官方类与方法后再实现。

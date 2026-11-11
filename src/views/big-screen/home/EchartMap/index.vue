<template>
    <div class="map-layout">
        <span v-if="chart" class="tool">
            <!-- 返回 -->
            <el-button v-if="currentCity !== 'zhejiang'" type="primary" plain circle @click="handleBack">
                <svg-icon icon-class="back" />
            </el-button>
            <!-- 搜索 -->
            <el-button type="primary" plain circle @click="searchToggle">
                <svg-icon :icon-class="searchVisible ? 'search' : 'search-off'" />
            </el-button>
            <!-- 刷新 -->
            <el-button v-debounce="reLaunchMap" type="primary" plain circle>
                <svg-icon icon-class="refresh" />
            </el-button>
            <!-- 复位 -->
            <el-button v-if="reCenterVisible" type="primary" plain circle @click="reCenterMap">
                <svg-icon icon-class="recenter" />
            </el-button>
            <!-- 路网筛选 -->
            <el-button type="primary" plain circle @click="roadVisibleChange">
                <svg-icon :icon-class="roadVisible ? 'road' : 'road-off'" />
            </el-button>
            <!-- 路网标识筛选 -->
            <el-button type="primary" plain circle @click="pointVisibleChange">
                <svg-icon :icon-class="pointVisible ? 'flag' : 'flag-off'" />
            </el-button>
        </span>
        <!-- marker视图筛选 -->
        <el-checkbox-group v-if="markerView.length > 0" v-model="markerViewChecked" class="marker-view" @change="markerViewChange">
            <el-checkbox v-for="(item, index) in markerView" :key="index" :label="item.name">
                <svg class="marker-view-icon" viewBox="0 0 24 24" :style="{'color': item.color}"><path fill="currentColor" :d="item.symbol || defaultSymbol" /></svg>
                {{ item.name }}
                <span class="marker-view-value" :style="{'color': item.color}">{{ (item.data || []).length }}</span>
            </el-checkbox>
        </el-checkbox-group>
        <el-card header="收费站检索" :class="['search-card', { 'searchable': searchVisible }]">
            <template slot="header">
                <div class="search-header">
                    <el-input
                        v-model="searchForm.tollName"
                        placeholder="请输入收费站名称搜索"
                        style="width: 400px;"
                        clearable
                        @keyup.enter.native="inputSearchChange"
                    >
                        <i slot="suffix" class="el-input__icon el-icon-search cursor" @click="inputSearchChange" />
                    </el-input>
                    <el-link type="danger" icon="el-icon-delete" class="icon-clear" @click="resetSearch">清空</el-link>
                </div>
            </template>
            <el-form ref="searchForm" :model="searchForm">
                <div v-if="searchCityOptions.length > 0" class="search-type-layout">
                    <el-tag type="success" effect="plain">地市</el-tag>
                    <el-form-item prop="cityCheckList">
                        <el-checkbox-group v-model="searchForm.cityCheckList" @change="searchCityChange">
                            <el-checkbox v-for="item in searchCityOptions" :key="item.adcode" border :label="item.adcode">{{ item.name }}</el-checkbox>
                        </el-checkbox-group>
                    </el-form-item>
                </div>
            </el-form>
        </el-card>
        <!-- 地图 -->
        <div ref="chart" class="echart-map" />
    </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { debounce } from '@/utils'
import isEqual from 'lodash/isEqual'
import { defaultSymbol } from './default'
import { congestionLevel } from '@/constant'

export default {
    name: 'EchartMap',
    data() {
        return {
            congestionLevel,
            chart: null,
            searchVisible: false, // 是否开启搜索
            searchForm: {
                roadCheckList: [],
                cityCheckList: []
            }, // 搜索form
            reCenterVisible: false, // 刷新按钮
            roadVisible: true, // 是否显示路网
            pointVisible: true, // 是否显示路网标记
            currentCity: 'zhejiang',
            citys: {
                '杭州市': 'hangzhou',
                '宁波市': 'ningbo',
                '温州市': 'wenzhou',
                '嘉兴市': 'jiaxing',
                '湖州市': 'huzhou',
                '绍兴市': 'shaoxing',
                '金华市': 'jinhua',
                '衢州市': 'quzhou',
                '舟山市': 'zhoushan',
                '台州市': 'taizhou',
                '丽水市': 'lishui'
            },
            defaultSymbol,
            regionMap: new Map(), // 行政区划映射
            roadsMap: new Map(), // 路网
            pointMap: new Map(), // 路网标记
            markerMap: new Map(), // 收费站标记
            markerView: [],
            markerViewChecked: [] // 当前展示的marker type集合
        }
    },
    computed: {
        ...mapGetters(['themeMode']),
        // 地市搜索选项
        searchCityOptions() {
            const province = 'zhejiang'
            const hasRegion = this.regionMap.has(province)
            const features = this.currentCity === province ? (hasRegion ? this.regionMap.get(province).features : require(`@/assets/geo/region/${province}.json`).features) : []
            return features.map(it => it.properties)
        }
    },
    watch: {
        themeMode() {
            this.initChartByThemeMode()
        }
    },
    beforeRouteLeave(to, from, next) {
        this.disposeChart()
        next()
    },
    beforeDestroy() {
        this.disposeChart()
    },
    mounted() {
        this.launchMap()
    },
    methods: {
        launchMap(cityName) {
            this.initMap(cityName)
            this.$emit('complete', this.chart)
        },
        reLaunchMap() {
            this.resetSearch()
            this.disposeChart()
            setTimeout(() => {
                this.launchMap()
            }, 0)
        },
        // 地图初始化
        initMap(cityName) {
            this.currentCity = cityName || 'zhejiang'
            this.registerMap()
            this.setGeoFeatures(this.currentCity)
        },
        // 返回
        handleBack() {
            this.initMap()
            this.$emit('featureClick', {})
        },
        // 搜索
        searchToggle() {
            this.searchVisible = !this.searchVisible
        },
        // 搜索清空
        resetSearch() {
            this.$refs.searchForm.resetFields()
            this.setMarker([])
            this.setRegions([])
        },
        searchChange() {
            this.$emit('searchChange', this.searchForm)
        },
        inputSearchChange() {
            this.searchVisible = false
            this.searchChange()
        },
        // 地市搜索变化
        searchCityChange() {
            const provinceRegion = this.regionMap.get('zhejiang')
            const features = provinceRegion.features.filter(it => this.searchForm.cityCheckList.includes(it.properties.adcode))
            const regions = features.map(it => {
                return {
                    name: it.properties.name,
                    itemStyle: {
                        areaColor: '#6965ea'
                    },
                    label: {
                        color: '#fff'
                    }
                }
            })
            this.setRegions(regions)
            this.searchChange()
        },
        // 复位
        reCenterMap() {
            const option = {
                geo: {
                    zoom: 1.2,
                    center: undefined
                }
            }
            this.setOption(option)
            this.reCenterVisible = false
        },
        // theme切换重新渲染当前地图
        initChartByThemeMode() {
            this.resetSearch()
            this.disposeChart()
            this.launchMap(this.currentCity)
        },
        // 注册地图
        registerMap() {
            this.chart && this.chart.clear()
            if (!this.chart) {
                this.chart = this.$Echarts.init(this.$refs['chart'], this.themeMode === 'dark' ? 'purple-dark' : 'purple-light')

                this.chart.off('click')
                this.chart.on('click', e => {
                    // this.$Echarts.util.stopEvent(e.event)
                    switch (e.seriesId) {
                        case 'map':
                            // eslint-disable-next-line no-case-declarations
                            const name = this.citys[e.name]
                            if (name) {
                                this.currentCity = name
                                this.setGeoFeatures(name)
                                this.$emit('featureClick', e.data)
                            }
                            break
                        case 'marker':
                            this.$emit('markerClick', e.data)
                            break
                        default:
                            break
                    }
                })
                this.chart.off('georoam')
                const roamHandler = debounce(() => this.setPoints(this.currentCity), 500)
                this.chart.on('georoam', e => {
                    this.reCenterVisible = true
                    if (e.dy || e.dx) return
                    roamHandler()
                })

                const resizeHandler = debounce(this.chart.resize, 500)
                this.$Erd.listenTo(this.$refs['chart'], () => {
                    resizeHandler()
                })
            }
        },
        // 设置行政区划、道路、poi
        setGeoFeatures(cityName) {
            // 设置行政区划
            this.setRegin(cityName)
            // 设置路网
            this.setRoads(cityName)
            // 设置路网点标记
            this.setPoints(cityName)
            // 清空marker
            this.setMarker([])
        },
        // 设置行政区划
        setRegin(cityName) {
            !this.regionMap.has(cityName) && this.regionMap.set(cityName, require(`@/assets/geo/region/${cityName}.json`))
            const geoJson = this.regionMap.get(cityName)

            this.$Echarts.registerMap(this.currentCity, geoJson)
            const option = {
                tooltip: { trigger: 'none' },
                geo: {
                    map: this.currentCity,
                    zoom: 1.2,
                    aspectScale: 1,
                    scaleLimit: {
                        min: 1.2,
                        max: 4
                    },
                    roam: true,
                    animationDurationUpdate: 0,
                    tooltip: { show: false },
                    label: {
                        show: true
                    },
                    itemStyle: {
                        shadowBlur: 12,
                        shadowOffsetX: 0,
                        shadowOffsetY: 0,
                        shadowOpacity: 0.5
                    },
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 12,
                            shadowOffsetX: 0,
                            shadowOffsetY: 0,
                            shadowOpacity: 0.5
                        }
                    },
                    select: {
                        itemStyle: {
                            shadowBlur: 12,
                            shadowOffsetX: 0,
                            shadowOffsetY: 0,
                            shadowOpacity: 0.5
                        }
                    }
                },
                series: [{
                    type: 'map',
                    id: 'map',
                    map: this.currentCity,
                    data: this.regionMap.get(this.currentCity).features.map(it => it.properties),
                    geoIndex: 0
                }, {
                    type: 'scatter',
                    id: 'highway_poi',
                    coordinateSystem: 'geo',
                    animationDuration: 250,
                    animationDurationUpdate: 150,
                    label: {
                        show: true,
                        color: '#fff',
                        height: 20,
                        offset: [0, 3],
                        formatter: function(params) {
                            return params.data.ref
                        }
                    }
                }, {
                    type: 'scatter',
                    id: 'marker',
                    coordinateSystem: 'geo',
                    animationDuration: 250,
                    animationDurationUpdate: 0,
                    label: {
                        show: false
                    },
                    tooltip: {
                        show: true,
                        trigger: 'item',
                        formatter: function(params) {
                            return params.data.tollName + '-' + params.data.sceneName
                        }
                    },
                    z: 3
                }, {
                    type: 'lines',
                    id: 'lines',
                    polyline: true,
                    // silent: true,
                    coordinateSystem: 'geo',
                    tooltip: {
                        show: true,
                        trigger: 'item',
                        // eslint-disable-next-line space-before-function-paren
                        formatter: function (params) {
                            const { ref, name } = params.data
                            return ref ? (ref + '-' + name) : name
                        }
                    },
                    lineStyle: {
                        color: '#13ce66',
                        opacity: 0.35,
                        width: 4
                    },
                    progressiveThreshold: 500,
                    progressive: 200,
                    animation: false,
                    z: 2
                }, {
                    type: 'lines',
                    id: 'lines_effect',
                    polyline: true,
                    silent: true,
                    coordinateSystem: 'geo',
                    lineStyle: {
                        width: 0
                    },
                    progressiveThreshold: 500,
                    progressive: 200,
                    animation: false,
                    effect: {
                        constantSpeed: 50,
                        show: true,
                        trailLength: 0.5,
                        symbolSize: 3,
                        color: '#13ce66'
                    },
                    z: 2
                }]
            }
            this.chart && this.chart.clear()
            this.setOption(option)
        },
        // 设置路网
        setRoads(cityName) {
            !this.roadsMap.has(cityName) && this.roadsMap.set(cityName, require(`@/assets/geo/roads/${cityName}.json`))
            const geoJson = this.roadsMap.get(cityName)

            const lines = geoJson.features.map(it => {
                return {
                    ...it.properties,
                    coords: it.geometry.coordinates
                }
            })
            const option = {
                series: [
                    {
                        id: 'lines',
                        data: this.roadVisible ? lines : []
                    }, {
                        id: 'lines_effect',
                        data: this.roadVisible ? lines : []
                    }
                ]
            }
            this.setOption(option)
        },
        // 设置路网点标记
        setPoints(cityName) {
            !this.pointMap.has(cityName) && this.pointMap.set(cityName, require(`@/assets/geo/point/${cityName}.json`))
            const geoJson = this.pointMap.get(cityName)

            const prevOption = this.chart.getOption()
            const { zoom } = prevOption.geo[0]
            if (geoJson.features.length <= 0) return
            const drawPoint = this.pointVisible ? geoJson.features.filter(it => zoom >= it.properties.level).map(it => {
                // eslint-disable-next-line no-eval
                const symbol = it.properties.ref ? 'image://' + require(`@/assets/geo/image/poi/highway/highway_poi_${it.properties.ref.slice(0, 1)}.png`) : 'none'
                return {
                    ...it.properties,
                    value: it.geometry.coordinates,
                    symbol: symbol,
                    symbolSize: [44, 20],
                    label: {
                        show: true
                    }
                }
            }) : []
            const nextPointValues = drawPoint.map(it => it.value)
            const prevPointValues = ((prevOption.series.filter(it => it.id === 'highway_poi')[0] || {}).data || []).map(it => it.value)
            if (isEqual(nextPointValues, prevPointValues)) return

            const option = {
                series: [{
                    id: 'highway_poi',
                    data: drawPoint
                }]
            }
            this.setOption(option)
        },
        // 设置echart配置
        setOption(option, ...rest) {
            this.chart.setOption(option, ...rest)
        },
        // 设置regions
        setRegions(regions) {
            const option = {
                geo: {
                    regions: regions
                }
            }
            this.setOption(option)
        },
        // 道路筛选
        roadVisibleChange() {
            this.roadVisible = !this.roadVisible
            this.setRoads(this.currentCity)
        },
        // 路网标识筛选
        pointVisibleChange() {
            this.pointVisible = !this.pointVisible
            this.setPoints(this.currentCity)
        },
        // 打点预处理
        setMarker(markers) {
            this.markerMap.clear()
            markers.forEach(it => {
                this.markerMap.set(it.name, it)
            })
            this.markerView = [...this.markerMap.values()]
            this.markerViewChecked = [...this.markerMap.keys()]
            this.__setMarker(markers)
        },
        // 设置打点
        __setMarker(markers) {
            const markers2D = markers.map(it => {
                return it.data.map(o => {
                    return {
                        ...o,
                        value: o.coord,
                        symbol: 'path://' + (it.symbol || defaultSymbol),
                        symbolSize: it.symbolSize || [20, 26],
                        symbolOffset: [0, '-50%'],
                        itemStyle: {
                            color: it.color
                        }
                    }
                })
            })
            const _markers = markers2D.reduce((result, subArr) => {
                return result.concat(subArr)
            }, [])
            const option = {
                series: [{
                    id: 'marker',
                    data: _markers
                }]
            }
            this.setOption(option)
        },
        // 打点筛选
        markerViewChange(value) {
            const markers = value.map(it => {
                return this.markerMap.get(it)
            })
            this.__setMarker(markers)
        },
        disposeChart() {
            this.$Erd.uninstall(this.$refs['chart'])
            this.chart && (this.chart.dispose(), this.chart = null)
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>

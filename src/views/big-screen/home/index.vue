<template>
    <div class="view-content">
        <div id="fullscreen" ref="fullscreen" class="home-fullscreen">
            <div class="ScreenAdapter" :style="style">
                <div class="home">
                    <!--
                        @complete 初始化完成回调 params: 地图实例
                        @markerClick marker点击回调 params: marker
                        @searchChange 搜索条件变化触发
                        @featureClick 区域点击事件
                    -->
                    <echart-map
                        ref="map"
                        @complete="mapComplete"
                        @markerClick="markerClick"
                        @searchChange="searchChange"
                        @featureClick="featureClick"
                    />
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { debounce } from '@/utils'
import EchartMap from './EchartMap'
import isEqual from 'lodash/isEqual'

export default {
    name: 'Home',
    components: { EchartMap },
    props: {
        width: {
            type: String,
            default: '1920'
        },
        height: {
            type: String,
            default: '1080'
        }
    },
    data() {
        return {
            style: {
                width: this.width + 'px',
                height: this.height + 'px',
                transform: 'scale(1) translate(-50%, -50%)'
            },
            markerInfo: {},
            markersCache: [], // 缓存的markers
            congestionLevel: {
                '-1': { text: '断连', color: '#999999', rgb: '153, 153, 153' },
                0: { text: '畅通', color: '#13ce66', rgb: '19, 206, 102' },
                1: { text: '轻微拥堵', color: '#f4be49', rgb: '244, 190, 73' },
                2: { text: '一般拥堵', color: '#f56c6c', rgb: '245, 108, 108' },
                3: { text: '严重拥堵', color: '#ff0000', rgb: '255, 0, 0' },
                'undefined': { text: '--', color: '#303133', rgb: '48, 49, 51' }
            }
        }
    },
    mounted() {
        setTimeout(() => {
            this.setScale()
            const resizeHandler = debounce(this.setScale, 500)
            this.$Erd.listenTo(this.$refs['fullscreen'], () => {
                resizeHandler()
            })
        }, 500)
    },
    methods: {
        getScale() {
            const w = this.$refs.fullscreen.offsetWidth / this.width
            const h = this.$refs.fullscreen.offsetHeight / this.height
            return w < h ? w : h
        },
        setScale() {
            this.style.transform =
				'scale(' + this.getScale() + ') translate(-50%, -50%)'
        },
        mapComplete() {
            const data = [
                { tollName: '柯桥西（杨汛桥）收费站', queueLevel: 3, longitude: '121.624303', latitude: '29.858578', cityName: '宁波市', cityCode: '330200' }
            ]

            if (isEqual(data, this.markersCache)) return
            this.markersCache = data
            const markersMap = new Map()
            data.forEach(item => {
                markersMap.has(item.queueLevel) ? markersMap.get(item.queueLevel).push(item) : markersMap.set(item.queueLevel, [item])
            })

            const markers = []
            // eslint-disable-next-line no-unused-vars
            for (const [key, value] of markersMap.entries()) {
                markers.push(value.length > 0 ? {
                    name: this.congestionLevel[key].text,
                    color: this.congestionLevel[key].color,
                    data: value.map(it => { return { ...it, coord: [it.longitude, it.latitude] } })
                } : null)
            }

            this.$refs.map.setMarker(markers.filter(Boolean))
        },
        markerClick(marker) {
            console.log(marker, '点位信息')
        },
        searchChange(value) {
            console.log(value, '搜索条件')
        },
        featureClick(data) {
            console.log(data, '点击的行政区划数据')
        }
    }
}
</script>
<style lang="scss" scoped>
.home-fullscreen {
    height: 100%;
    position: relative;
    overflow: hidden;
    .ScreenAdapter {
        height: 100%;
        transform-origin: 0 0;
        position: absolute;
        left: 50%;
        top: 50%;
        transition: 0.3s;
        overflow: hidden;
    }
    .home {
        height: 100%;
    }
}
</style>

<template>
    <div class="overview-extra">
        <ScreenSegmenter :value="category" :options="categoryOptions" variant="screen" @change="handleCategoryChange" />
        <el-select v-model="region" popper-class="screen-select-dropdown" class="overview-extra__select">
            <el-option v-for="item in regions" :key="item.code" :label="item.name" :value="item.code" />
        </el-select>
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import { loadRegions } from './constants'

export default {
    name: 'OverviewExtra',
    components: { ScreenSegmenter },
    props: {
        value: {
            type: String,
            default: 'road'
        }
    },
    data() {
        return {
            categoryOptions: [
                { label: '公路', value: 'road' },
                { label: '港航', value: 'port' }
            ],
            region: '',
            regions: []
        }
    },
    computed: {
        category() {
            return this.value
        }
    },
    watch: {
        region(val) {
            if (val) this.$emit('region-change', val)
        }
    },
    created() {
        this.fetchRegions()
    },
    methods: {
        handleCategoryChange(payload) {
            this.$emit('input', payload.value)
        },
        // 区县下拉使用 getSharedRegions：value=code、label=name，code 透传给业务接口
        fetchRegions() {
            loadRegions().then(({ options }) => {
                this.regions = options
                if (options.length && !options.some(item => item.code === this.region)) {
                    this.region = options[0].code
                }
            })
        }
    }
}
</script>
<style lang="scss" scoped>
.overview-extra {
  display: flex;
  align-items: center;
  gap: 6px;

  // 公路/港航：选中为蓝色渐变实心胶囊、未选中为浅灰实心胶囊，无阴影/描边
  ::v-deep .screen-segmenter.is-screen {
    .el-segmenter {
      height: 32px;
      padding: 2px;
      gap: 4px;
    }

    .el-segmenter__item {
      height: 28px;
      line-height: 28px;
      padding: 0 6px;
      border: 0;
      box-shadow: none;
      color: #686e7b;
      font-size: 14px;
      background: #fff;
      border-radius: 4px 4px 4px 4px;
      border: 1px solid #BCDAFF;

      &.is-active {
        color: #fff;
        border: 0;
        border-radius: 5px;
        box-shadow: none;
        background: linear-gradient(180deg, #4a88fe 0%, #286bef 100%);
      }
    }
  }

  &__select {
    width: 92px;
  }
}
</style>

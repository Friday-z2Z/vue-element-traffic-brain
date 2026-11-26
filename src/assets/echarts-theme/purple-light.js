(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        // AMD. Register as an anonymous module.
        define(['exports', 'echarts'], factory);
    } else if (typeof exports === 'object' && typeof exports.nodeName !== 'string') {
        // CommonJS
        factory(exports, require('echarts/core'));
    } else {
        // Browser globals
        factory({}, root.echarts);
    }
}(this, function (exports, echarts) {
    var log = function (msg) {
        if (typeof console !== 'undefined') {
            console && console.error && console.error(msg);
        }
    };
    if (!echarts) {
        log('ECharts is not Loaded');
        return;
    }
    echarts.registerTheme('purple-light', {
        "color": [
            "#6965ea",
            "#f4be49",
            "#13ce66",
            "#cbb0e3",
            "#d3758f",
            "#76f2f2",
            "#fe8463",
            "#7bd9a5",
            "#edafda",
            "#9b8bba"
        ],
        "backgroundColor": "rgba(255,255,255,0)",
        "textStyle": {},
        "title": {
            "textStyle": {
                "color": "#909399"
            },
            "subtextStyle": {
                "color": "#606266"
            }
        },
        "line": {
            "itemStyle": {
                "borderWidth": "2"
            },
            "lineStyle": {
                "width": "3"
            },
            "symbolSize": "7",
            "symbol": "circle",
            "smooth": true
        },
        "pictorialBar": {
            "markLine": {
                "label": {
                    "color": "#909399"
                },
                "lineStyle": {
                    "color": "#EBEEF5"
                }
            },
            "label": {
                "color": "#909399"
            },
            "itemStyle": {
                "color": '#fff'
            }
        },
        "radar": {
            "itemStyle": {
                "borderWidth": "2"
            },
            "lineStyle": {
                "width": "3"
            },
            "symbolSize": "7",
            "symbol": "circle",
            "smooth": true
        },
        "bar": {
            "itemStyle": {
                "barBorderWidth": "0",
                "barBorderColor": "#cccccc"
            }
        },
        "pie": {
            "itemStyle": {
                "borderWidth": "2",
                "borderColor": "#ffffff"
            }
        },
        "scatter": {
            "itemStyle": {
                "borderWidth": "0",
                "borderColor": "#cccccc"
            }
        },
        "boxplot": {
            "itemStyle": {
                "borderWidth": "0",
                "borderColor": "#cccccc"
            }
        },
        "parallel": {
            "itemStyle": {
                "borderWidth": "0",
                "borderColor": "#cccccc"
            }
        },
        "sankey": {
            "itemStyle": {
                "borderWidth": "0",
                "borderColor": "#cccccc"
            }
        },
        "funnel": {
            "itemStyle": {
                "borderWidth": "0",
                "borderColor": "#cccccc"
            }
        },
        "gauge": {
            "itemStyle": {
                "borderWidth": "0",
                "borderColor": "#cccccc"
            }
        },
        "candlestick": {
            "itemStyle": {
                "color": "#b392f0",
                "color0": "#f4be49",
                "borderColor": "#b392f0",
                "borderColor0": "#f4be49",
                "borderWidth": "2"
            }
        },
        "graph": {
            "itemStyle": {
                "borderWidth": "0",
                "borderColor": "#cccccc"
            },
            "lineStyle": {
                "width": 1,
                "color": "#aaaaaa"
            },
            "symbolSize": "7",
            "symbol": "circle",
            "smooth": true,
            "color": [
                "#b392f0",
                "#f4be49",
                "#13ce66",
                "#cbb0e3",
                "#d3758f",
                "#76f2f2",
                "#fe8463",
                "#7bd9a5",
                "#edafda",
                "#9b8bba"
            ],
            "label": {
                "color": "#ffffff"
            }
        },
        "map": {
            "itemStyle": {
                "areaColor": "#eee",
                "borderColor": "#c0c4cc",
                "borderWidth": 0.5,
                "shadowColor": 'transparent'
            },
            "label": {
                "color": "#606266"
            },
            "emphasis": {
                "itemStyle": {
                    "areaColor": '#6965ea',
                    "borderColor": '#6965ea',
                    "borderWidth": 0.5,
                    "shadowColor": '#6965ea',
                },
                "label": {
                    "color": "#ffffff"
                }
            },
            "select": {
                "label": {
                    "color": '#fff'
                },
                "itemStyle": {
                    "areaColor": 'rgba(105, 101, 234, 0.1)',
                    "borderColor": '#6965ea',
                    "shadowColor": '#6965ea',
                }
            },
        },
        "geo": {
            "itemStyle": {
                "areaColor": "#eee",
                "borderColor": "#c0c4cc",
                "borderWidth": 0.5,
                "shadowColor": 'transparent'
            },
            "label": {
                "color": "#606266"
            },
            "emphasis": {
                "itemStyle": {
                    "areaColor": '#6965ea',
                    "borderColor": '#6965ea',
                    "borderWidth": 0.5,
                    "shadowColor": '#6965ea',
                },
                "label": {
                    "color": "#ffffff"
                }
            },
            "select": {
                "label": {
                    "color": '#606266'
                },
                "itemStyle": {
                    "areaColor": '#eee',
                    "borderColor": '#c0c4cc',
                    "shadowColor": 'transparent',
                }
            },
            "regions": [{
                "itemStyle": {
                    "areaColor": '#6965ea',
                    "borderColor": '#6965ea',
                    "borderWidth": 0.5,
                    "shadowColor": '#6965ea',
                },
                "label": {
                    "color": "#ffffff"
                }
            }]
        },
        "categoryAxis": {
            "nameTextStyle": {
                "color": '#909399'
            },
            "axisLine": {
                "show": true,
                "lineStyle": {
                    "color": "#EBEEF5"
                }
            },
            "axisTick": {
                "show": false,
                "lineStyle": {
                    "color": "#EBEEF5"
                }
            },
            "axisLabel": {
                "show": true,
                "color": "#909399"
            },
            "splitLine": {
                "show": false,
                "lineStyle": {
                    "color": [
                        "#EBEEF5",
                        "#EBEEF5"
                    ]
                }
            },
            "splitArea": {
                "show": false,
                "areaStyle": {
                    "color": [
                        "rgba(250,250,250,0.05)"
                    ]
                }
            }
        },
        "valueAxis": {
            "nameTextStyle": {
                "color": '#909399'
            },
            "axisLine": {
                "show": true,
                "lineStyle": {
                    "color": "#EBEEF5"
                }
            },
            "axisTick": {
                "show": false,
                "lineStyle": {
                    "color": "#EBEEF5"
                }
            },
            "axisLabel": {
                "show": true,
                "color": "#909399"
            },
            "splitLine": {
                "show": false,
                "lineStyle": {
                    "color": [
                        "#EBEEF5",
                        "#EBEEF5"
                    ]
                }
            },
            "splitArea": {
                "show": false,
                "areaStyle": {
                    "color": [
                        "rgba(250,250,250,0.05)"
                    ]
                }
            }
        },
        "logAxis": {
            "axisLine": {
                "show": true,
                "lineStyle": {
                    "color": "#909399"
                }
            },
            "axisTick": {
                "show": false,
                "lineStyle": {
                    "color": "#909399"
                }
            },
            "axisLabel": {
                "show": true,
                "color": "#909399"
            },
            "splitLine": {
                "show": false,
                "lineStyle": {
                    "color": [
                        "#909399",
                        "#909399"
                    ]
                }
            },
            "splitArea": {
                "show": false,
                "areaStyle": {
                    "color": [
                        "rgba(250,250,250,0.05)"
                    ]
                }
            }
        },
        "timeAxis": {
            "axisLine": {
                "show": true,
                "lineStyle": {
                    "color": "#909399"
                }
            },
            "axisTick": {
                "show": false,
                "lineStyle": {
                    "color": "#909399"
                }
            },
            "axisLabel": {
                "show": true,
                "color": "#909399"
            },
            "splitLine": {
                "show": false,
                "lineStyle": {
                    "color": [
                        "#909399",
                        "#909399"
                    ]
                }
            },
            "splitArea": {
                "show": false,
                "areaStyle": {
                    "color": [
                        "rgba(250,250,250,0.05)"
                    ]
                }
            }
        },
        "toolbox": {
            "iconStyle": {
                "borderColor": "#909399"
            },
            "emphasis": {
                "iconStyle": {
                    "borderColor": "#606266"
                }
            }
        },
        "legend": {
            "itemStyle": {
                "borderWidth": 2
            },
            "textStyle": {
                "color": "#303133",
            },
            "inactiveColor": "#a8abb2",
            "inactiveBorderWidth": "2",
            "inactiveBorderColor": "#a8abb2"
        },
        "tooltip": {
            "axisPointer": {
                "lineStyle": {
                    "color": "rgba(0, 0, 0, 0.25)",
                    "width": 1
                },
                "label": {
                    "backgroundColor": "rgba(0, 0, 0, 0.5)"
                },
                "crossStyle": {
                    "color": "rgba(0, 0, 0, 0.25)",
                    "width": 1
                }
            }
        },
        "timeline": {
            "lineStyle": {
                "color": "#b392f0",
                "width": 1
            },
            "itemStyle": {
                "color": "#b392f0",
                "borderWidth": "0"
            },
            "controlStyle": {
                "color": "#b392f0",
                "borderColor": "#b392f0",
                "borderWidth": 0.5
            },
            "checkpointStyle": {
                "color": "#f4be49",
                "borderColor": "#f4be49"
            },
            "label": {
                "color": "#b392f0"
            },
            "emphasis": {
                "itemStyle": {
                    "color": "#b392f0"
                },
                "controlStyle": {
                    "color": "#b392f0",
                    "borderColor": "#b392f0",
                    "borderWidth": 0.5
                },
                "label": {
                    "color": "#b392f0"
                }
            }
        },
        "visualMap": {
            "color": [
                "#b392f0",
                "#f4be49",
                "#22c3aa"
            ]
        },
        "dataZoom": {
            "backgroundColor": "rgba(0,0,0,0)",
            "dataBackgroundColor": "rgba(255,255,255,0.3)",
            "fillerColor": "rgba(167,183,204,0.4)",
            "handleColor": "#a7b7cc",
            "handleSize": "100%",
            "textStyle": {
                "color": "#333"
            }
        },
        "markPoint": {
            "label": {
                "color": "#ffffff"
            },
            "emphasis": {
                "label": {
                    "color": "#ffffff"
                }
            }
        }
    });
}));

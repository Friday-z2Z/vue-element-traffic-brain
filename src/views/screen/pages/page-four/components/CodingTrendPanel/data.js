export const codingTrendDates = ['10-4', '10-9', '10-14', '10-15', '10-19', '11-2', '11-6', '11-11', '11-16']

export const codingTrendByCode = {
    'port-safety': {
        red: [24, 14, 13, 26, 37, 32, 50, 56, 35],
        yellow: [63, 39, 67, 58, 66, 88, 90, 81, 85]
    },
    dangerous: {
        red: [18, 22, 28, 24, 32, 36, 42, 39, 46],
        yellow: [48, 52, 44, 58, 63, 59, 72, 68, 75]
    },
    'construction-credit': {
        red: [12, 18, 16, 24, 29, 34, 31, 38, 42],
        yellow: [72, 68, 76, 81, 78, 86, 92, 88, 94]
    },
    repair: {
        red: [6, 9, 8, 12, 15, 14, 18, 21, 19],
        yellow: [28, 32, 36, 34, 41, 46, 44, 52, 55]
    }
}

export const getCodingTrendData = code => ({
    dates: codingTrendDates,
    ...(codingTrendByCode[code] || codingTrendByCode['port-safety'])
})

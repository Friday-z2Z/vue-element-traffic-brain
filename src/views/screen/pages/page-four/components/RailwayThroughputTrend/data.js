export const years = ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024']

const buildSeries = (send, arrive) => [
    {
        name: '发送量',
        color: '#2F6BFF',
        area: 'rgba(47,107,255,0.12)',
        data: send
    },
    {
        name: '到达量',
        color: '#8DBCF7',
        area: 'rgba(141,188,247,0.12)',
        data: arrive
    }
]

export const seriesByKey = {
    passenger_year: buildSeries(
        [400, 440, 490, 485, 480, 465, 510, 560, 460, 590],
        [480, 455, 430, 490, 550, 470, 455, 465, 575, 570]
    ),
    passenger_month: buildSeries(
        [35, 40, 44, 42, 46, 43, 48, 52, 45, 55],
        [42, 39, 40, 45, 50, 44, 43, 46, 53, 52]
    ),
    freight_year: buildSeries(
        [300, 330, 360, 410, 390, 420, 460, 500, 480, 540],
        [320, 350, 380, 400, 430, 450, 470, 490, 520, 560]
    ),
    freight_month: buildSeries(
        [28, 32, 36, 40, 38, 42, 45, 48, 46, 52],
        [30, 34, 38, 39, 42, 44, 47, 49, 51, 54]
    )
}

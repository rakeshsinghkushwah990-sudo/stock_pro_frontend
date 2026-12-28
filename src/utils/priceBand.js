// A chart plugin that shades the area between two prices, behind the series.
export function createPriceBand({ from, to, color }) {
  let series = null

  const renderer = {
    draw(target) {
      if (!series?.options().visible) return
      const top = series.priceToCoordinate(to)
      const bottom = series.priceToCoordinate(from)
      if (top === null || bottom === null) return
      target.useMediaCoordinateSpace(({ context, mediaSize }) => {
        context.fillStyle = color
        context.fillRect(0, top, mediaSize.width, bottom - top)
      })
    },
  }
  const views = [{ zOrder: () => 'bottom', renderer: () => renderer }]

  return {
    attached(chart) {
      series = chart.series
    },
    detached() {
      series = null
    },
    paneViews: () => views,
  }
}

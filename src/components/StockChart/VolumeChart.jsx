import IndicatorPanel from './IndicatorPanel'

// Volume is an indicator too, in a shorter panel than the others.
function VolumeChart(props) {
  return <IndicatorPanel stretch={0.7} {...props} />
}

export default VolumeChart

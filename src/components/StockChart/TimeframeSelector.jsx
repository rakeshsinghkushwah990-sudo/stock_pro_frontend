import { INTERVALS } from '../../utils/chartHelpers'
import Segmented from '../Segmented'

function TimeframeSelector({ value, onChange }) {
  return (
    <Segmented
      small
      label="Candle length"
      options={INTERVALS}
      value={value}
      onChange={onChange}
      className="flex-wrap"
    />
  )
}

export default TimeframeSelector

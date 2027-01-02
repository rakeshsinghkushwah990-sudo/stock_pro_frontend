import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { checkAlerts, loadAlerts } from '../store/alertSlice'
import { isMarketOpen } from '../utils/chartHelpers'

const CHECK_EVERY = 60 // seconds, while the market is open

// Checks alerts on every page. This only happens while the app is open.
export function useAlertChecker() {
  const dispatch = useDispatch()
  const sessionCount = useSelector((state) => state.stocks.sessionCount)
  const hasActive = useSelector((state) =>
    state.alerts.items.some(({ active }) => active),
  )

  useEffect(() => {
    dispatch(loadAlerts())
  }, [dispatch])

  useEffect(() => {
    if (!hasActive) return
    const check = () => isMarketOpen() && dispatch(checkAlerts(Date.now()))
    check()
    const timer = setInterval(check, CHECK_EVERY * 1000)
    return () => clearInterval(timer)
  }, [dispatch, hasActive, sessionCount])
}

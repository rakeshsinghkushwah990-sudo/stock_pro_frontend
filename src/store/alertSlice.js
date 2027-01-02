import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as service from '../services/alertService.js'

export const loadAlerts = createAsyncThunk('alerts/load', service.fetchAlerts, {
  condition: (_, { getState }) => getState().alerts.status !== 'loading',
})
export const createAlert = createAsyncThunk('alerts/create', service.createAlert)
export const updateAlert = createAsyncThunk(
  'alerts/update',
  ({ id, ...changes }) => service.updateAlert(id, changes),
)
export const deleteAlert = createAsyncThunk('alerts/delete', service.deleteAlert)
export const checkAlerts = createAsyncThunk('alerts/check', service.checkAlerts, {
  condition: (_, { getState }) => !getState().alerts.checking,
})

const replace = (state, alert) => {
  const index = state.items.findIndex(({ id }) => id === alert.id)
  if (index < 0) state.items.unshift(alert)
  else state.items[index] = alert
}

const alertSlice = createSlice({
  name: 'alerts',
  initialState: {
    status: 'idle',
    items: [], // see alertService.js, newest first
    error: null, // why the last load or change failed
    checking: false,
    checkedAt: null,
    checkError: null, // why the last check failed, or which stocks it missed
    notices: [], // triggered alerts that haven't been dismissed
  },
  reducers: {
    noticeDismissed(state, { payload }) {
      state.notices = state.notices.filter(({ id }) => id !== payload)
    },
  },
  extraReducers: (builder) => {
    const failed = (state, { error }) => {
      state.error = error.message
    }
    const started = (state) => {
      state.error = null
    }
    builder
      .addCase(loadAlerts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadAlerts.fulfilled, (state, { payload }) => {
        state.status = 'ready'
        state.items = payload
      })
      .addCase(loadAlerts.rejected, (state, { error }) => {
        state.status = 'error'
        state.error = error.message
      })
      .addCase(createAlert.fulfilled, (state, { payload }) => {
        replace(state, payload)
      })
      .addCase(updateAlert.fulfilled, (state, { payload }) => {
        replace(state, payload)
      })
      .addCase(deleteAlert.fulfilled, (state, { meta }) => {
        state.items = state.items.filter(({ id }) => id !== meta.arg)
      })
      .addCase(checkAlerts.pending, (state) => {
        state.checking = true
      })
      .addCase(checkAlerts.fulfilled, (state, { payload, meta }) => {
        state.checking = false
        state.checkedAt = meta.arg
        state.checkError =
          payload.failed.length > 0
            ? `Couldn’t check ${payload.failed.map(({ symbol }) => symbol).join(', ')}.`
            : null
        for (const alert of payload.triggered) {
          replace(state, alert)
          state.notices.push(alert)
        }
      })
      .addCase(checkAlerts.rejected, (state, { error }) => {
        state.checking = false
        state.checkError = `Couldn’t check prices. ${error.message}`
      })
    for (const thunk of [createAlert, updateAlert, deleteAlert]) {
      builder.addCase(thunk.pending, started).addCase(thunk.rejected, failed)
    }
  },
})

export const { noticeDismissed } = alertSlice.actions
export default alertSlice.reducer

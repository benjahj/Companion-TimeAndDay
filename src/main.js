import { InstanceBase, InstanceStatus, runEntrypoint } from '@companion-module/base'
import { UpdateFeedbacks } from './feedbacks.js'
import { UpdateVariableDefinitions } from './variables.js'
import { UpgradeScripts } from './upgrades.js'

class TimezoneInstance extends InstanceBase {
	constructor(internal) {
		super(internal)
	}

	async init(config) {
		this.config = config
		this.updateStatus(InstanceStatus.Ok)

		// Register components
		this.updateFeedbacks()
		this.updateVariableDefinitions()

		// Set initial variable values
		this._updateTimeVariables()

		// Start time check every second
		this._startTimer()
	}

	async destroy() {
		this._stopTimer()
		this.log('debug', 'destroy')
	}

	async configUpdated(config) {
		this.config = config
		// Update variables immediately with new timezone
		this._updateTimeVariables()
	}

	getConfigFields() {
		return [
			{
				type: 'static-text',
				id: 'info',
				label: 'Information',
				width: 12,
				value: 'Select a timezone below. All conditions and variables use the selected timezone.',
			},
			{
				type: 'dropdown',
				id: 'timezone',
				label: 'Timezone',
				width: 6,
				default: 'Europe/Copenhagen',
				allowCustom: true,
				choices: [
					{ id: 'Europe/Copenhagen', label: 'Europe/Copenhagen' },
					{ id: 'Europe/London', label: 'Europe/London' },
					{ id: 'Europe/Berlin', label: 'Europe/Berlin' },
					{ id: 'Europe/Paris', label: 'Europe/Paris' },
					{ id: 'Europe/Stockholm', label: 'Europe/Stockholm' },
					{ id: 'Europe/Oslo', label: 'Europe/Oslo' },
					{ id: 'Europe/Helsinki', label: 'Europe/Helsinki' },
					{ id: 'Europe/Amsterdam', label: 'Europe/Amsterdam' },
					{ id: 'Europe/Rome', label: 'Europe/Rome' },
					{ id: 'Europe/Madrid', label: 'Europe/Madrid' },
					{ id: 'Europe/Zurich', label: 'Europe/Zurich' },
					{ id: 'Europe/Warsaw', label: 'Europe/Warsaw' },
					{ id: 'Europe/Athens', label: 'Europe/Athens' },
					{ id: 'Europe/Moscow', label: 'Europe/Moscow' },
					{ id: 'America/New_York', label: 'America/New_York (EST)' },
					{ id: 'America/Chicago', label: 'America/Chicago (CST)' },
					{ id: 'America/Denver', label: 'America/Denver (MST)' },
					{ id: 'America/Los_Angeles', label: 'America/Los_Angeles (PST)' },
					{ id: 'Asia/Tokyo', label: 'Asia/Tokyo' },
					{ id: 'Asia/Shanghai', label: 'Asia/Shanghai' },
					{ id: 'Asia/Dubai', label: 'Asia/Dubai' },
					{ id: 'Australia/Sydney', label: 'Australia/Sydney' },
					{ id: 'Pacific/Auckland', label: 'Pacific/Auckland' },
					{ id: 'UTC', label: 'UTC' },
				],
				minChoicesForSearch: 5,
			},
		]
	}

	// ── Timezone helper ──

	/** Returns a Date-like object with hours/minutes/seconds/day in the configured timezone */
	getNow() {
		const tz = this.config?.timezone || 'Europe/Copenhagen'
		try {
			const now = new Date()
			// Use Intl to get time in the selected timezone
			const parts = new Intl.DateTimeFormat('en-US', {
				timeZone: tz,
				hour: 'numeric', minute: 'numeric', second: 'numeric',
				weekday: 'short', hour12: false,
			}).formatToParts(now)

			const get = (type) => parts.find((p) => p.type === type)?.value || '0'

			return {
				getHours: () => parseInt(get('hour'), 10),
				getMinutes: () => parseInt(get('minute'), 10),
				getSeconds: () => parseInt(get('second'), 10),
				getDay: () => _weekdayToNumber(get('weekday')),
			}
		} catch (err) {
			this.log('warn', `Invalid timezone "${tz}", falling back to system time: ${err.message}`)
			return new Date()
		}
	}

	// ── Timer ──

	_startTimer() {
		this._stopTimer()
		this.tickTimer = setInterval(() => {
			this._updateTimeVariables()
			this.checkFeedbacks('day_and_time_in_range')
		}, 1000)
	}

	_stopTimer() {
		if (this.tickTimer) {
			clearInterval(this.tickTimer)
			this.tickTimer = null
		}
	}

	// ── Variable update ──

	_updateTimeVariables() {
		const now = this.getNow()
		const hh = String(now.getHours()).padStart(2, '0')
		const mm = String(now.getMinutes()).padStart(2, '0')
		const ss = String(now.getSeconds()).padStart(2, '0')

		const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
		const dayNum = now.getDay()

		this.setVariableValues({
			current_time: `${hh}:${mm}:${ss}`,
			current_time_hm: `${hh}:${mm}`,
			current_hours: hh,
			current_minutes: mm,
			current_seconds: ss,
			current_day: dayNames[dayNum],
			current_day_number: dayNum,
			timezone: this.config?.timezone || 'Europe/Copenhagen',
		})
	}

	updateFeedbacks() {
		UpdateFeedbacks(this)
	}
	updateVariableDefinitions() {
		UpdateVariableDefinitions(this)
	}
}

/** Convert Intl weekday abbreviation to JS day number (0=Sun, 1=Mon, ...) */
function _weekdayToNumber(abbr) {
	const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
	return map[abbr] ?? 0
}

runEntrypoint(TimezoneInstance, UpgradeScripts)

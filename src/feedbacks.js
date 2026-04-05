import { combineRgb } from '@companion-module/base'

// Weekdays — matches Date.getDay() where 0=Sunday, 1=Monday, etc.
const DAY_CHOICES = [
	{ id: 1, label: 'Monday' },
	{ id: 2, label: 'Tuesday' },
	{ id: 3, label: 'Wednesday' },
	{ id: 4, label: 'Thursday' },
	{ id: 5, label: 'Friday' },
	{ id: 6, label: 'Saturday' },
	{ id: 0, label: 'Sunday' },
]

/**
 * @param {import('./main.js').TimezoneInstance} self
 */
export function UpdateFeedbacks(self) {
	self.setFeedbackDefinitions({
		// Combined condition — check day AND time in one feedback
		day_and_time_in_range: {
			type: 'boolean',
			name: 'Day and time is within range',
			description: 'True if current weekday AND time are both within the selected ranges. Handles overnight and wrap-around.',
			defaultStyle: {
				bgcolor: combineRgb(0, 200, 0),
				color: combineRgb(255, 255, 255),
			},
			options: [
				{
					type: 'dropdown',
					id: 'day_from',
					label: 'From day',
					default: 1,
					choices: DAY_CHOICES,
				},
				{
					type: 'dropdown',
					id: 'day_to',
					label: 'To day',
					default: 5,
					choices: DAY_CHOICES,
				},
				{
					type: 'textinput',
					id: 'time_from',
					label: 'Start time (HH:MM)',
					default: '08:00',
					regex: '/^([01]\\d|2[0-3]):([0-5]\\d)$/',
				},
				{
					type: 'textinput',
					id: 'time_to',
					label: 'End time (HH:MM)',
					default: '17:00',
					regex: '/^([01]\\d|2[0-3]):([0-5]\\d)$/',
				},
			],
			callback: (feedback) => {
				const now = self.getNow()

				// Check weekday
				const dayFrom = parseInt(feedback.options.day_from, 10)
				const dayTo = parseInt(feedback.options.day_to, 10)
				const today = now.getDay()

				let dayMatch = false
				if (dayFrom <= dayTo) {
					dayMatch = today >= dayFrom && today <= dayTo
				} else {
					dayMatch = today >= dayFrom || today <= dayTo
				}

				if (!dayMatch) return false

				// Check time
				const timeFrom = _parseTime(feedback.options.time_from)
				const timeTo = _parseTime(feedback.options.time_to)
				if (timeFrom === null || timeTo === null) return false

				const currentMinutes = now.getHours() * 60 + now.getMinutes()

				if (timeFrom <= timeTo) {
					return currentMinutes >= timeFrom && currentMinutes < timeTo
				}

				return currentMinutes >= timeFrom || currentMinutes < timeTo
			},
		},
	})
}

/**
 * Parse HH:MM to minutes since midnight
 * @param {string} timeStr
 * @returns {number|null}
 */
function _parseTime(timeStr) {
	if (!timeStr || typeof timeStr !== 'string') return null
	const parts = timeStr.split(':')
	if (parts.length !== 2) return null
	const hours = parseInt(parts[0], 10)
	const minutes = parseInt(parts[1], 10)
	if (isNaN(hours) || isNaN(minutes)) return null
	if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
	return hours * 60 + minutes
}

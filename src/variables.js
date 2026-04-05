/**
 * @param {import('./main.js').TimezoneInstance} self
 */
export function UpdateVariableDefinitions(self) {
	self.setVariableDefinitions([
		{ variableId: 'current_time', name: 'Current Time (HH:MM:SS)' },
		{ variableId: 'current_time_hm', name: 'Current Time (HH:MM)' },
		{ variableId: 'current_hours', name: 'Current Hours' },
		{ variableId: 'current_minutes', name: 'Current Minutes' },
		{ variableId: 'current_seconds', name: 'Current Seconds' },
		{ variableId: 'current_day', name: 'Current Weekday' },
		{ variableId: 'current_day_number', name: 'Current Weekday (number 0-6)' },
		{ variableId: 'timezone', name: 'Active Timezone' },
	])
}

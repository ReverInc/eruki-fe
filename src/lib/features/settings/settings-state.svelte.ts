// Settings modal open state, shared across the app so any control (drawer row,
// future shortcuts, etc.) can open it without prop drilling.
export const settingsOpen: { value: boolean } = $state({ value: false });

export function openSettingsModal(): void {
	settingsOpen.value = true;
}

import { getPref, setPref } from './prefs.ts';

/**
 * The Hide spoilers setting, shared so the episode lists follow the switch at
 * once. On by default; it only acts once the viewer has history for a title,
 * since only then is there anything ahead of them to hide.
 */
export const spoilers = $state({ hide: getPref('pref:spoilers', 'on') === 'on' });

export function setHideSpoilers(on: boolean): void {
	spoilers.hide = on;
	setPref('pref:spoilers', on ? 'on' : 'off');
}

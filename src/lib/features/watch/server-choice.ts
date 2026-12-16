/**
 * Index of the server to mount for a freshly loaded list: the viewer's last
 * pick when this episode still offers it, else the backend's first. Stored by
 * provider id, not index, because the list's length and order vary by title
 * and category.
 */
export function preferredServerIndex(servers: readonly { id: string }[], preferredId: string): number {
	if (!preferredId) return 0;
	const i = servers.findIndex((s) => s.id === preferredId);
	return i === -1 ? 0 : i;
}

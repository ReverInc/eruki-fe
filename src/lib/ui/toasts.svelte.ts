export type ToastType = 'info' | 'error' | 'success';

export interface Toast {
	id: number;
	message: string;
	type: ToastType;
}

let nextId = 0;

export const toasts: Toast[] = $state([]);

export function addToast(message: string, type: ToastType = 'info'): void {
	const id = nextId++;
	toasts.push({ id, message, type });
	setTimeout(() => dismissToast(id), 4000);
}

export function dismissToast(id: number): void {
	const index = toasts.findIndex((toast) => toast.id === id);
	if (index !== -1) {
		toasts.splice(index, 1);
	}
}

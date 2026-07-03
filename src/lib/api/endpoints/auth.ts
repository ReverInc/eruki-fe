import { z } from 'zod';
import { apiGet, apiSend, type Ctx } from '../client';
import { AuthProvidersSchema } from '../schemas/user';

const AuthUserSchema = z.looseObject({
	id: z.string(),
	email: z.string(),
	name: z.string(),
	image: z.string().nullable(),
	emailVerified: z.boolean(),
	createdAt: z.string(),
	updatedAt: z.string()
});

const SignUpResponseSchema = z.looseObject({
	token: z.string().nullable(),
	user: AuthUserSchema
});

const SignInResponseSchema = z.looseObject({
	redirect: z.boolean(),
	token: z.string(),
	user: AuthUserSchema
});

const SignOutResponseSchema = z.looseObject({
	success: z.boolean()
});

const SessionResponseSchema = z
	.looseObject({
		session: z.looseObject({}),
		user: AuthUserSchema
	})
	.nullable();

export function getAuthProviders(ctx: Ctx) {
	return apiGet(ctx, '/api/auth-providers', AuthProvidersSchema);
}

export function signIn(ctx: Ctx, email: string, password: string) {
	return apiSend(ctx, '/api/auth/sign-in/email', SignInResponseSchema, {
		method: 'POST',
		body: { email, password }
	});
}

export function signUp(ctx: Ctx, email: string, password: string, name: string) {
	return apiSend(ctx, '/api/auth/sign-up/email', SignUpResponseSchema, {
		method: 'POST',
		body: { email, password, name }
	});
}

export function signOut(ctx: Ctx) {
	return apiSend(ctx, '/api/auth/sign-out', SignOutResponseSchema, { method: 'POST', body: {} });
}

export function getSession(ctx: Ctx) {
	return apiGet(ctx, '/api/auth/get-session', SessionResponseSchema, { credentials: 'include' });
}

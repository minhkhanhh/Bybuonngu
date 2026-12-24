import { recordEvent, type AnalyticsEventType } from '../../../../lib/server/analytics';

export const POST = async (event) => {
	let body: { type?: string; mediaId?: string | null } | null = null;
	try {
		body = await event.request.json();
	} catch {
		return new Response(null, { status: 204 });
	}

	const type = body?.type;
	if (type !== 'visit' && type !== 'media_view') {
		return new Response(null, { status: 204 });
	}

	await recordEvent(event, { type: type as AnalyticsEventType, mediaId: body?.mediaId ?? null });
	return new Response(null, { status: 204 });
};

export const GET = async () => new Response('Method Not Allowed', { status: 405 });

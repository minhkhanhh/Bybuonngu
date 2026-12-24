export type AnalyticsEventType = 'visit' | 'media_view';

export function trackEvent(type: AnalyticsEventType, mediaId?: string) {
	if (typeof window === 'undefined') return;

	void fetch('/api/analytics/event', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ type, mediaId }),
		keepalive: true
	}).catch(() => undefined);
}

type QueryValue = string | number | boolean | null | undefined;

export default class API {
	public static async fetchData<T>(endpoint: string, options?: Record<string, QueryValue>): Promise<T> {
		const baseUrl = String(import.meta.env.VITE_APP_BASE_API_URL ?? '').replace(/\/$/, '');
		let url = `${baseUrl}/${endpoint}`;

		Object.entries(options ?? {}).forEach(([key, value]) => {
			if (value !== undefined && value !== null) {
				const encoded = encodeURIComponent(String(value));
				url += url.includes('?') ? `&${key}=${encoded}` : `?${key}=${encoded}`;
			}
		});

		const response = await fetch(url, {
			method: 'GET',
			headers: {
				Accept: 'application/json',
			},
		});

		if (!response.ok) {
			throw new Error(`Error fetching data: ${response.statusText}`);
		}

		return response.json() as Promise<T>;
	}
}

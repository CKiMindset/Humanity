export default class API {
	public static async fetchData<T>(endpoint: string, options: any): Promise<T> {
		const baseUrl: string = import.meta.env.VITE_APP_BASE_API_URL;

		let url = `${baseUrl}/${endpoint}`;

		Object.entries(options || {}).forEach(([key, value]) => {
			if (value !== undefined && value !== null) {
				url += url.includes('?') ? `&${key}=${encodeURIComponent(value)}` : `?${key}=${encodeURIComponent(value)}`;
			}
		});

		const headers = {
			Accept: "application/json"
		};

		const response = await fetch(url, {
			method: 'GET',
			headers
		});

		if (!response.ok) {
			throw new Error(`Error fetching data: ${response.statusText}`);
		}

		return response.json();
	}
}

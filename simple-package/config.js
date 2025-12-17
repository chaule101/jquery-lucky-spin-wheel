// ============================================
// API CONFIGURATION
// ============================================
// Backend developers: Update these settings to connect to your API

const API_CONFIG = {
	// Set to true to use real API, false for mock data
	USE_REAL_API: false,

	// Your API base URL
	BASE_URL: 'https://your-api-domain.com/api',

	// API Endpoints
	ENDPOINTS: {
		// GET endpoint to fetch wheel items
		GET_ITEMS: '/spin/items',

		// POST endpoint to get spin result
		SPIN: '/spin/result'
	},

	// Authentication (optional)
	AUTH: {
		// Set to true if your API requires authentication
		ENABLED: false,

		// Authentication token (if needed)
		TOKEN: 'your-bearer-token-here',

		// Or use a function to get token dynamically
		getToken: function() {
			// Example: return localStorage.getItem('auth_token');
			return this.TOKEN;
		}
	},

	// Request headers (customize as needed)
	HEADERS: {
		'Content-Type': 'application/json',
		// Add more headers here if needed
		// 'X-Custom-Header': 'value'
	}
};

// ============================================
// MOCK DATA (for testing without backend)
// ============================================
// This data is used when USE_REAL_API is false

const MOCK_DATA = {
	items: [
		{
			id: 1,
			label: 'Green',
			color: '#fee4a7',
			textColor: '',
			value: 'hoa-hiep',
			image: 'https://picsum.photos/200/300',
			imageSize: 80
		},
		{
			id: 2,
			label: 'Ron',
			color: '#fee4a7',
			textColor: '#8B4513',
			value: 'bach-bao',
			image: 'https://picsum.photos/seed/picsum/200/300',
			imageSize: 80
		},
		{
			id: 3,
			label: 'Alex',
			color: '#fee4a7',
			textColor: '#0066CC',
			value: 'tinh-long',
			image: 'https://picsum.photos/200/300?grayscale',
			imageSize: 80
		},
		{
			id: 4,
			label: 'July',
			color: '#fee4a7',
			textColor: '#1E88E5',
			value: 'huyen-thien',
			image: 'https://picsum.photos/200/300',
			imageSize: 80
		},
		{
			id: 5,
			label: 'Ellis',
			color: '#fee4a7',
			textColor: '#C62828',
			value: 'chien-than',
			image: 'https://picsum.photos/200/300',
			imageSize: 80
		},
		{
			id: 6,
			label: 'Nate',
			color: '#fee4a7',
			textColor: '#8B6914',
			value: 'kim-ngan',
			image: 'https://picsum.photos/200/300',
			imageSize: 80
		}
	]
};

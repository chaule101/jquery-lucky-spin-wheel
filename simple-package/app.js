$(document).ready(async function() {
	let items = [];
	let scrollPosition = 0;

	// ============================================
	// API FUNCTIONS
	// ============================================

	// Build request headers with authentication
	function getHeaders() {
		const headers = { ...API_CONFIG.HEADERS };

		if (API_CONFIG.AUTH.ENABLED) {
			const token = typeof API_CONFIG.AUTH.getToken === 'function'
				? API_CONFIG.AUTH.getToken()
				: API_CONFIG.AUTH.TOKEN;

			if (token) {
				headers['Authorization'] = `Bearer ${token}`;
			}
		}

		return headers;
	}

	// Fetch items from API or use mock data
	async function fetchItems() {
		if (!API_CONFIG.USE_REAL_API) {
			console.log('📋 Using mock data (set USE_REAL_API to true in config.js)');
			return MOCK_DATA.items;
		}

		try {
			console.log('📡 Fetching items from API...');

			const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.GET_ITEMS}`, {
				method: 'GET',
				headers: getHeaders()
			});

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data = await response.json();
			console.log('✅ Items fetched successfully:', data);

			// Support both { items: [...] } and direct array response
			return data.items || data;
		} catch (error) {
			console.error('❌ Error fetching items:', error);
			console.log('⚠️ Falling back to mock data');
			return MOCK_DATA.items;
		}
	}

	// Get spin result from API or mock
	async function getSpinResult() {
		if (!API_CONFIG.USE_REAL_API) {
			// Mock API - random item with delay
			return new Promise((resolve) => {
				const delay = Math.random() * 2000 + 1000;
				setTimeout(() => {
					const randomItem = items[Math.floor(Math.random() * items.length)];
					console.log(`✅ Mock API responded after ${delay.toFixed(0)}ms with:`, randomItem.label);
					resolve({
						itemId: randomItem.id,
						itemLabel: randomItem.label
					});
				}, delay);
			});
		}

		try {
			console.log('🎯 Calling real spin API...');

			const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SPIN}`, {
				method: 'POST',
				headers: getHeaders(),
				body: JSON.stringify({
					items: items.map(item => ({ id: item.id, label: item.label }))
				})
			});

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data = await response.json();
			console.log('✅ API returned winning item:', data);

			return {
				itemId: data.itemId || data.id,
				itemLabel: data.itemLabel || data.label
			};
		} catch (error) {
			console.error('❌ API call failed:', error);

			// Fallback to random selection
			const randomItem = items[Math.floor(Math.random() * items.length)];
			console.log('⚠️ Using fallback random selection:', randomItem.label);

			return {
				itemId: randomItem.id,
				itemLabel: randomItem.label
			};
		}
	}

	// ============================================
	// INITIALIZE SPIN WHEEL
	// ============================================

	try {
		// Fetch items first
		items = await fetchItems();

		if (!items || items.length === 0) {
			throw new Error('No items available');
		}

		console.log(`✅ Loaded ${items.length} items`);

		// Initialize the spin wheel
		$('#spinWheel').spinWheel({
			items: items,
			size: 600,
			spinButtonText: 'RUN',
			borderPatternImage: 'assets/greek-key-pattern.png',
			onSpinStart: async function() {
				console.log('🎯 Spin started!');

				// Hide previous result dialog
				closeCongratsDialog();

				try {
					// Get spin result from API
					const data = await getSpinResult();
					console.log('✅ Setting winner to item ID:', data.itemId);

					// Set the result
					$('#spinWheel').spinWheel('setSpinResult', data.itemId);
				} catch (error) {
					console.error('❌ Error during spin:', error);
					alert('Error during spin. Please try again.');
				}
			},

			onSpinEnd: function(item, index) {
				console.log('🎉 Spin ended!', item.label, 'at index:', index);

				// Show congratulations dialog
				showCongratsDialog(item);
			}
		});

		console.log('✅ Spin wheel initialized successfully!');

	} catch (error) {
		console.error('❌ Failed to initialize spin wheel:', error);
		alert('Failed to load spin wheel. Please check console for details.');
	}

	// ============================================
	// MODAL & CONFETTI FUNCTIONS
	// ============================================

	function showCongratsDialog(item) {
		$('#winnerLabel').text(item.label);
		if (item.image) {
			$('#winnerImage').attr('src', item.image).attr('alt', item.label);
			$('#winnerImageContainer').show();
		} else {
			$('#winnerImageContainer').hide();
		}

		// Save current scroll position
		scrollPosition = window.pageYOffset || document.documentElement.scrollTop;

		$('#congratsOverlay').addClass('show');
		$('body').addClass('modal-open').css('top', `-${scrollPosition}px`);

		// Trigger confetti celebration
		triggerConfetti();
	}

	function triggerConfetti() {
		const duration = 3000;
		const animationEnd = Date.now() + duration;
		const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

		function randomInRange(min, max) {
			return Math.random() * (max - min) + min;
		}

		const interval = setInterval(function() {
			const timeLeft = animationEnd - Date.now();

			if (timeLeft <= 0) {
				return clearInterval(interval);
			}

			const particleCount = 50 * (timeLeft / duration);

			// Launch confetti from the left
			confetti({
				...defaults,
				particleCount,
				origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
			});

			// Launch confetti from the right
			confetti({
				...defaults,
				particleCount,
				origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
			});
		}, 250);

		// Big burst in the center
		confetti({
			...defaults,
			particleCount: 100,
			origin: { x: 0.5, y: 0.5 },
			colors: ['#fadd4c', '#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b', '#6c5ce7']
		});
	}

	function closeCongratsDialog() {
		$('#congratsOverlay').removeClass('show');
		$('body').removeClass('modal-open').css('top', '');

		// Restore scroll position
		window.scrollTo(0, scrollPosition);
	}

	// ============================================
	// EVENT LISTENERS
	// ============================================

	// Make function globally available
	window.closeCongratsDialog = closeCongratsDialog;

	// Close dialog when clicking X button
	$('#closeBtnX').on('click', function(e) {
		e.stopPropagation();
		closeCongratsDialog();
	});

	// Close dialog when clicking Close button
	$('#closeBtn').on('click', function(e) {
		e.stopPropagation();
		closeCongratsDialog();
	});

	// Close dialog when clicking on overlay (outside the dialog)
	$('#congratsOverlay').on('click', function(e) {
		if ($(e.target).hasClass('congrats-overlay')) {
			closeCongratsDialog();
		}
	});

	// Close dialog with Escape key
	$(document).on('keydown', function(e) {
		if (e.key === 'Escape' && $('#congratsOverlay').hasClass('show')) {
			closeCongratsDialog();
		}
	});

	// Alternative: Using jQuery events
	$('#spinWheel').on('spinStart', function() {
		console.log('📌 Spin start event triggered');
	});

	$('#spinWheel').on('spinEnd', function(e, item, index) {
		console.log('📌 Spin end event triggered:', item, index);
	});
});

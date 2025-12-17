$(document).ready(function() {
	const items = [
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
		},
	];

	// Mock API simulator - returns a random winning item after a delay
	async function mockApiCall() {
		return new Promise((resolve) => {
			// Simulate random API response time between 1-3 seconds
			const delay = Math.random() * 2000 + 1000;

			setTimeout(() => {
				// Randomly select a winning item
				const randomItem = items[Math.floor(Math.random() * items.length)];
				console.log(`✅ API responded after ${delay.toFixed(0)}ms with winning item:`, randomItem.label, 'ID:', randomItem.id);

				resolve({
					itemId: randomItem.id,
					itemLabel: randomItem.label
				});
			}, delay);
		});
	}

	// Initialize the spin wheel
	$('#spinWheel').spinWheel({
		items: items,
		size: 600,
		spinButtonText: 'RUN',
		borderPatternImage: '../assets/greek-key-pattern.png',
		onSpinStart: async function() {
			console.log('🎯 Spin started! Calling API...');

			// Hide previous result dialog
			closeCongratsDialog();

			try {
				// Simulate API call
				const data = await mockApiCall();
				console.log('✅ Server returned winning item ID:', data.itemId);

				// Set the result
				$('#spinWheel').spinWheel('setSpinResult', data.itemId);
			} catch (error) {
				console.error('❌ Error fetching spin result:', error);
			}
		},

		onSpinEnd: function(item, index) {
			console.log('🎉 Spin ended!', item.label, 'at index:', index);

			// Show congratulations dialog
			showCongratsDialog(item);
		}
	});

	// Alternative: Using jQuery events
	$('#spinWheel').on('spinStart', function() {
		console.log('Spin start event triggered');
	});

	$('#spinWheel').on('spinEnd', function(e, item, index) {
		console.log('Spin end event triggered:', item, index);
	});

	// Store scroll position before opening modal
	let scrollPosition = 0;

	// Function to show congratulations dialog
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

	// Function to trigger confetti animation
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

	// Function to close congratulations dialog
	function closeCongratsDialog() {
		$('#congratsOverlay').removeClass('show');
		$('body').removeClass('modal-open').css('top', '');

		// Restore scroll position
		window.scrollTo(0, scrollPosition);
	}

	// Make function globally available for inline onclick (if needed)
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
});

(function($) {
	'use strict';

		// Default options
	const defaults = {
		items: [],
		segmentColor: '#fee4a7',
		size: 600,
		borderWidth: 1,
		borderColor: '#d7c078',
		textColor: '#a88a43',
		fontSize: 18,
		fontWeight: 'bold',
		spinButtonText: 'SPIN',
		centerButtonSize: 80,
		centerButtonFontSize: 16,
		pointerPosition: 'top', // top, bottom, left, right
		pointerColor: '#ff4444',
		pointerSize: 20,
		duration: 8000,
		spins: 10,
		borderPatternImage: null,
		postResultSpinDuration: 3000, // Duration to keep spinning after API returns
		initialRounds: 2, // Number of rounds before calling API
		decelerationDuration: 3000,
		onSpinStart: null,
		onSpinEnd: null
	};

	class SpinWheel {
		constructor(element, options) {
			this.$element = $(element);
			this.options = $.extend({}, defaults, options);
			this.rotation = 0;
			this.isSpinning = false;
			this.isFinalizing = false;
			this.serverResultId = null;
			this.postResultSpinDuration = this.options.postResultSpinDuration || 3000;
			this.spinningSpeed = 800; // degrees per second
			this.spinningAnimationId = null;
			this.initialRotation = 0;
			this.borderPatternImageUrl = this.options.borderPatternImage || null;

			this.init();
		}

		init() {
			if (!this.options.items || this.options.items.length === 0) {
				console.error('SpinWheel: items array is required');
				return;
			}

			this.radius = this.options.size / 2 - this.options.borderWidth;
			this.anglePerItem = 360 / this.options.items.length;

			this.render();
			this.attachEvents();
		}

		render() {
			const size = this.options.size;
			const container = $('<div>')
				.addClass('spin-wheel-container')
				.css({
					'--wheel-size': size + 'px',
					position: 'relative',
					display: 'inline-block',
					borderRadius: '50%',
					backgroundColor: '#fbbf24',
					overflow: 'visible'
				});

			// Set width and height with !important to override CSS
			container[0].style.setProperty('width', size + 'px', 'important');
			container[0].style.setProperty('height', size + 'px', 'important');
			container[0].style.setProperty('max-width', size + 'px', 'important');

			// Create SVG with proper namespace
			const svg = $(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))
				.attr('viewBox', `0 0 ${size} ${size}`)
				.attr('width', size)
				.attr('height', size)
				.addClass('spin-wheel-svg')
				.css({
					display: 'block',
					width: size + 'px',
					height: size + 'px',
					userSelect: 'none',
					transform: `rotate(${this.rotation}deg)`,
					transition: 'transform 0.3s ease-out',
					position: 'relative',
					zIndex: 1
				})
				.attr('preserveAspectRatio', 'xMidYMid meet');

			// SVG defs - use proper namespace
			const svgNS = 'http://www.w3.org/2000/svg';
			const xlinkNS = 'http://www.w3.org/1999/xlink';
			const defs = $(document.createElementNS(svgNS, 'defs'));

			// Greek key pattern
			const greekKeyPattern = $(document.createElementNS(svgNS, 'pattern'))
				.attr('id', 'greekKeyBlock')
				.attr('width', '0.08')
				.attr('height', '1')
				.attr('patternUnits', 'objectBoundingBox');

			const greekKeyPath = $(document.createElementNS(svgNS, 'path'))
				.attr('d', 'M0 40 L0 10 L30 10 L30 30 L10 30 L10 20 L20 20 L20 0 L40 0 L40 20 L60 20 L60 10 L30 10')
				.attr('stroke', '#FFD700')
				.attr('stroke-width', '10')
				.attr('fill', 'none');

			greekKeyPattern.append(greekKeyPath);
			defs.append(greekKeyPattern);

			// Border pattern image - create unique ID to avoid conflicts (only if image provided)
			let patternId = null;
			if (this.borderPatternImageUrl) {
				patternId = 'borderPatternImage_' + Math.random().toString(36).substr(2, 9);
				const borderPattern = $(document.createElementNS(svgNS, 'pattern'))
					.attr('id', patternId)
					.attr('x', '0')
					.attr('y', '0')
					.attr('width', '100')
					.attr('height', '100')
					.attr('patternUnits', 'userSpaceOnUse');

				const borderImage = $(document.createElementNS(svgNS, 'image'));
				const imageUrl = this.borderPatternImageUrl;
				borderImage[0].setAttributeNS(null, 'href', imageUrl);
				borderImage[0].setAttributeNS(xlinkNS, 'href', imageUrl);
				borderImage.attr('x', '0')
					.attr('y', '0')
					.attr('width', '100')
					.attr('height', '100')
					.attr('preserveAspectRatio', 'xMidYMid slice')
					.on('error', function() {
						console.warn('Border pattern image failed to load:', imageUrl);
					});

				borderPattern.append(borderImage);
				defs.append(borderPattern);
			}
			// Store pattern ID for use in segments
			this.borderPatternId = patternId;

			svg.append(defs);

			// Greek key circular border
			const borderCircle = $(document.createElementNS(svgNS, 'circle'))
				.attr('cx', size / 2)
				.attr('cy', size / 2)
				.attr('r', (size / 2) - 10)
				.attr('stroke', 'url(#greekKeyBlock)')
				.attr('stroke-width', this.options.borderWidth)
				.attr('fill', 'none');

			svg.append(borderCircle);

			// Items group
			const itemsGroup = $(document.createElementNS(svgNS, 'g'))
				.attr('transform', `translate(${size / 2}, ${size / 2})`);

			this.options.items.forEach((item, index) => {
				const itemGroup = $(document.createElementNS(svgNS, 'g'));

				// Sector path - must come first so border pattern overlays it
				const sectorPath = $(document.createElementNS(svgNS, 'path'))
					.attr('d', this.getSectorPath(index))
					.attr('fill', item.color || this.options.segmentColor)
					.attr('stroke', this.options.borderColor)
					.attr('stroke-width', this.options.borderWidth)
					.attr('stroke-linejoin', 'round')
					.addClass('sector');

				itemGroup.append(sectorPath);

				// Border pattern path (only if pattern image is provided)
				if (this.borderPatternId) {
					const borderPath = $(document.createElementNS(svgNS, 'path'))
						.attr('d', this.getSegmentBorderPath(index))
						.addClass('sector-border-pattern')
						.attr('fill', 'url(#' + this.borderPatternId + ')');

					itemGroup.append(borderPath);
				}

				// Image if provided
				if (item.image) {
					const imageGroup = $(document.createElementNS(svgNS, 'g'))
						.attr('transform', this.getImageTransform(index));

					const image = $(document.createElementNS(svgNS, 'image'));
					image[0].setAttributeNS(null, 'href', item.image);
					image[0].setAttributeNS(xlinkNS, 'href', item.image);
					image.attr('x', -(item.imageSize || 60) / 2)
						.attr('y', -(item.imageSize || 60) / 2)
						.attr('width', item.imageSize || 60)
						.attr('height', item.imageSize || 60)
						.addClass('sector-image')
						.css({
							userSelect: 'none',
							pointerEvents: 'none'
						});

					imageGroup.append(image);
					itemGroup.append(imageGroup);
				}

				// Text
				const text = $(document.createElementNS(svgNS, 'text'))
					.attr('text-anchor', 'middle')
					.attr('transform', this.getTextTransform(index))
					.attr('fill', item.textColor || this.options.textColor)
					.attr('font-size', this.options.fontSize)
					.attr('font-weight', this.options.fontWeight)
					.addClass('sector-text')
					.css({
						userSelect: 'none',
						pointerEvents: 'none'
					})
					.text(item.label);

				itemGroup.append(text);
				itemsGroup.append(itemGroup);
			});

			svg.append(itemsGroup);
			container.append(svg);

			// Center button container (matches Vue3 structure)
			const centerDiv = $('<div>')
				.addClass('spin-wheel-center')
				.css({
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					zIndex: 10,
					border: '2px solid',
					borderRadius: '50%',
					padding: (size * 0.025) + 'px',
					backgroundColor: '#feebc2',
					borderColor: '#cec19a',
					transition: 'all 0.3s',
					overflow: 'visible'
				});

			// Red arrow pointer - positioned inside centerDiv with seamless connection
			// Calculate button's outer radius to match the curve
			const buttonSize = this.options.centerButtonSize;
			const centerPadding = size * 0.025;
			const borderWidth = 2;
			const buttonOuterRadius = (buttonSize / 2) + centerPadding + (borderWidth / 2);

			// Triangle SVG - positioned with 8px gap from button (like Vue3)
			const pointerSvg = $(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))
				.addClass('pointer arrow-up')
				.attr('viewBox', '0 0 40 20')
				.css({
					position: 'absolute',
					bottom: 'calc(100% - 8px)', // 8px gap from button
					left: '50%',
					transform: 'translateX(-50%)',
					width: (size * 0.133) + 'px',
					height: (size * 0.05) + 'px',
					maxWidth: '80px',
					maxHeight: '30px',
					userSelect: 'none',
					pointerEvents: 'none'
				});

			// Downward pointing red triangle with curved bottom edge matching button's radius
			// The quadratic curve creates a smooth arc that matches the circular button
			const pointerPath = $(document.createElementNS('http://www.w3.org/2000/svg', 'path'))
				.attr('d', 'M 0 20 Q 20 10, 40 20 L 20 0 Z')
				.attr('fill', '#f00');

			pointerSvg.append(pointerPath);
			// Append triangle FIRST to centerDiv (like Vue3 structure)
			centerDiv.append(pointerSvg);

			// Spin button - append AFTER triangle so it appears on top (like Vue3)
			const button = $('<button>')
				.addClass('spin-button')
				.css({
					'--button-size': this.options.centerButtonSize + 'px',
					'--button-font-size': this.options.centerButtonFontSize + 'px',
					position: 'relative' // Relative positioning so it appears above triangle
				})
				.prop('disabled', false);

			const buttonText = $('<span>')
				.addClass('spin-button-text');

			const buttonTextLines = this.getButtonTextLines();
			buttonTextLines.forEach(line => {
				const lineSpan = $('<span>')
					.addClass('spin-button-line')
					.text(line);
				buttonText.append(lineSpan);
			});

			button.append(buttonText);
			centerDiv.append(button);
			container.append(centerDiv);

			this.$element.empty().append(container);
			this.$svg = svg;
			this.$button = button;
		}

		getButtonTextLines() {
			const text = this.options.spinButtonText;
			if (text.includes(' ')) {
				return text.split(' ');
			} else if (text.includes('\n')) {
				return text.split('\n');
			}
			return [text];
		}

		getSectorPath(index) {
			const startAngle = (index * this.anglePerItem - 90) * (Math.PI / 180);
			const endAngle = ((index + 1) * this.anglePerItem - 90) * (Math.PI / 180);

			const x1 = this.radius * Math.cos(startAngle);
			const y1 = this.radius * Math.sin(startAngle);
			const x2 = this.radius * Math.cos(endAngle);
			const y2 = this.radius * Math.sin(endAngle);

			const largeArc = this.anglePerItem > 180 ? 1 : 0;

			return `M 0 0 L ${x1} ${y1} A ${this.radius} ${this.radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
		}

		getSegmentBorderPath(index) {
			const borderWidth = 15;
			const outerRadius = this.radius;
			const innerRadius = this.radius - borderWidth;

			const startAngle = (index * this.anglePerItem - 90) * (Math.PI / 180);
			const endAngle = ((index + 1) * this.anglePerItem - 90) * (Math.PI / 180);

			const x1Outer = outerRadius * Math.cos(startAngle);
			const y1Outer = outerRadius * Math.sin(startAngle);
			const x2Outer = outerRadius * Math.cos(endAngle);
			const y2Outer = outerRadius * Math.sin(endAngle);

			const x1Inner = innerRadius * Math.cos(startAngle);
			const y1Inner = innerRadius * Math.sin(startAngle);
			const x2Inner = innerRadius * Math.cos(endAngle);
			const y2Inner = innerRadius * Math.sin(endAngle);

			const largeArc = 0;

			return `M ${x1Outer} ${y1Outer}
				A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2Outer} ${y2Outer}
				L ${x2Inner} ${y2Inner}
				A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x1Inner} ${y1Inner}
				Z`;
		}

		getTextTransform(index) {
			const angle = (index * this.anglePerItem + this.anglePerItem / 2 - 90) * (Math.PI / 180);
			const textRadius = this.radius * 0.75;
			const x = textRadius * Math.cos(angle);
			const y = textRadius * Math.sin(angle);
			const rotationAngle = index * this.anglePerItem + this.anglePerItem / 2;

			return `translate(${x}, ${y}) rotate(${rotationAngle})`;
		}

		getImageTransform(index) {
			const angle = (index * this.anglePerItem + this.anglePerItem / 2 - 90) * (Math.PI / 180);
			const imageRadius = this.radius * 0.5;
			const x = imageRadius * Math.cos(angle);
			const y = imageRadius * Math.sin(angle);
			const rotationAngle = index * this.anglePerItem + this.anglePerItem / 2;
			return `translate(${x}, ${y}) rotate(${rotationAngle})`;
		}

		attachEvents() {
			const self = this;
			this.$button.on('click', function() {
				self.spin();
			});
		}

		updateRotation() {
			this.$svg.css({
				transform: `rotate(${this.rotation}deg)`,
				transition: (this.isSpinning || this.isFinalizing) ? 'none' : 'transform 0.3s ease-out'
			});
		}

		async spin() {
			if (this.isSpinning || this.options.items.length === 0) return;

			this.isSpinning = true;
			this.serverResultId = null;
			this.initialRotation = this.rotation;
			this.$button.prop('disabled', true);

			// Start constant-speed spinning immediately
			this.startConstantSpeedSpin();

			// Wait for initial rounds before calling API (configurable, default 2)
			const initialRounds = this.options.initialRounds || 2;
			await this.waitForRounds(initialRounds);

			// Emit event to request result
			if (this.options.onSpinStart) {
				this.options.onSpinStart.call(this);
			}
			this.$element.trigger('spinStart');

			// Wait until we have a result
			await this.waitForResult();

			// Keep spinning at constant speed for exactly postResultSpinDuration (3 seconds by default)
			await this.wait(this.postResultSpinDuration);

			// Decelerate smoothly to land on the target
			await this.decelerateToResult();

			this.isSpinning = false;
			this.isFinalizing = false;
			this.$button.prop('disabled', false);
		}

		startConstantSpeedSpin() {
			const self = this;
			let lastTime = performance.now();

			const step = function(now) {
				if (!self.isSpinning) return;

				const deltaTime = now - lastTime;
				lastTime = now;

				// Constant speed rotation with frame-rate independent timing
				self.rotation += (self.spinningSpeed * deltaTime) / 1000;
				self.updateRotation();

				self.spinningAnimationId = requestAnimationFrame(step);
			};

			self.spinningAnimationId = requestAnimationFrame(step);
		}

		waitForRounds(rounds) {
			const self = this;
			return new Promise((resolve) => {
				const check = function() {
					const totalRotation = self.rotation - self.initialRotation;
					const currentRounds = Math.floor(Math.abs(totalRotation) / 360);

					if (currentRounds >= rounds) {
						resolve();
					} else {
						requestAnimationFrame(check);
					}
				};
				check();
			});
		}

		waitForResult() {
			const self = this;
			const startTime = Date.now();
			const maxWaitTime = 2000; // Maximum 10 seconds to wait for result

			return new Promise((resolve) => {
				const check = function() {
					if (self.serverResultId) {
						console.log('Result received after', Date.now() - startTime, 'ms:', self.serverResultId);
						resolve();
					} else if (Date.now() - startTime > maxWaitTime) {
						console.warn('Timeout waiting for result, using fallback');
						// Fallback: select random item if API doesn't respond
						const randomIndex = Math.floor(Math.random() * self.options.items.length);
						self.serverResultId = self.options.items[randomIndex].id;
						resolve();
					} else {
						setTimeout(check, 50);
					}
				};
				check();
			});
		}

		wait(ms) {
			return new Promise(resolve => setTimeout(resolve, ms));
		}

		setSpinResult(itemId) {
			const resultIndex = this.options.items.findIndex(item => item.id === itemId);
			if (resultIndex !== -1) {
				// Allow setting result if we're still spinning (even if already set, to allow updates)
				if (this.isSpinning && !this.isFinalizing) {
					this.serverResultId = itemId;
					console.log('Spin result set:', itemId, 'at index:', resultIndex);
				} else if (!this.serverResultId) {
					// Only set if not already set and not spinning (for manual setting)
					this.serverResultId = itemId;
				}
			} else {
				console.warn('setSpinResult: Item ID not found:', itemId);
			}
		}

		async decelerateToResult() {
			// Stop the constant speed animation first
			if (this.spinningAnimationId) {
				cancelAnimationFrame(this.spinningAnimationId);
				this.spinningAnimationId = null;
			}

			// Set finalizing flag
			this.isFinalizing = true;

			// Find the result index
			const resultIndex = this.options.items.findIndex(item => item.id === this.serverResultId);
			if (resultIndex === -1) {
				this.isFinalizing = false;
				return;
			}

			// Calculate pointer offset based on position
			const pointerOffsets = { top: 0, right: 90, bottom: 180, left: 270 };
			const pointerOffset = pointerOffsets[this.options.pointerPosition] || 0;

			// Calculate target angle
			const itemCenterAngle = resultIndex * this.anglePerItem + this.anglePerItem / 2;
			const targetAngleNormalized = ((pointerOffset - itemCenterAngle) % 360 + 360) % 360;
			const currentRotationNormalized = ((this.rotation % 360) + 360) % 360;

			// Calculate angle difference (always rotate forward)
			let angleDifference = targetAngleNormalized - currentRotationNormalized;
			if (angleDifference < 0) angleDifference += 360;

			// Add extra rounds for visual effect
			const extraRounds = 2;
			const targetRotation = this.rotation + (extraRounds * 360) + angleDifference;

			// Smooth deceleration using easeOutCubic
			const self = this;
			return new Promise((resolve) => {
				const startRotation = this.rotation;
				const startTime = performance.now();
				const duration = this.options.decelerationDuration || 2000; // Configurable deceleration duration

				const animate = function(now) {
					const elapsed = now - startTime;
					const progress = Math.min(elapsed / duration, 1);

					// EaseOutCubic for smooth deceleration
					const eased = 1 - Math.pow(1 - progress, 3);
					self.rotation = startRotation + (targetRotation - startRotation) * eased;
					self.updateRotation();

					if (progress < 1) {
						requestAnimationFrame(animate);
					} else {
						self.rotation = targetRotation;
						self.updateRotation();
						self.isFinalizing = false;

						// Emit spinEnd event
						if (self.options.onSpinEnd) {
							self.options.onSpinEnd.call(self, self.options.items[resultIndex], resultIndex);
						}
						self.$element.trigger('spinEnd', [self.options.items[resultIndex], resultIndex]);

						resolve();
					}
				};

				requestAnimationFrame(animate);
			});
		}

		destroy() {
			if (this.spinningAnimationId) {
				cancelAnimationFrame(this.spinningAnimationId);
			}
			this.$element.empty();
			this.$element.removeData('spinWheel');
		}
	}

	// jQuery plugin definition
	$.fn.spinWheel = function(options) {
		return this.each(function() {
			const $this = $(this);
			let instance = $this.data('spinWheel');

			if (typeof options === 'string') {
				// Method call
				if (instance && typeof instance[options] === 'function') {
					return instance[options].apply(instance, Array.prototype.slice.call(arguments, 1));
				}
			} else {
				// Initialize
				if (!instance) {
					instance = new SpinWheel(this, options);
					$this.data('spinWheel', instance);
				}
			}

			return instance;
		});
	};

})(jQuery);


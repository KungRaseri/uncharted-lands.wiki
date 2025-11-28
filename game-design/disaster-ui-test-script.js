/**
 * Disaster UI Test Script
 *
 * Copy and paste these functions into the browser console to test disaster UI components
 * without needing a live server emitting events.
 *
 * Prerequisites:
 * 1. Navigate to a settlement page: /game/settlements/[id]
 * 2. Open browser DevTools console (F12)
 * 3. Copy/paste desired test functions below
 */

// ====================================================================
// Test 1: Warning Phase
// ====================================================================

function testDisasterWarning() {
	console.log('🚨 Testing DISASTER WARNING phase...');

	// Access the socket store
	const socket = window.__socket; // Assuming socket is exposed globally

	if (!socket) {
		console.error("❌ Socket not found. Make sure you're on a settlement page.");
		return;
	}

	// Emit disaster warning event
	socket.emit('disaster-warning', {
		disasterId: 'test-earthquake-001',
		type: 'EARTHQUAKE',
		severity: 60,
		severityLevel: 'MAJOR',
		affectedRegion: 'Coastal Plains',
		affectedBiomes: ['GRASSLAND', 'FOREST'],
		timeRemaining: 300000, // 5 minutes in milliseconds
		recommendedActions: [
			'Activate Emergency Shelters',
			'Evacuate unstable structures',
			'Secure loose items',
			'Request aid from allies'
		]
	});

	console.log('✅ Warning event emitted. Check for:');
	console.log('   - Yellow warning banner at top of page');
	console.log('   - Countdown timer in top-right corner');
	console.log('   - Disaster type: EARTHQUAKE');
	console.log('   - Time remaining: 5:00');
}

// ====================================================================
// Test 2: Impact Phase
// ====================================================================

function testDisasterImpact() {
	console.log('💥 Testing DISASTER IMPACT phase...');

	const socket = window.__socket;

	if (!socket) {
		console.error('❌ Socket not found.');
		return;
	}

	// Emit impact start
	socket.emit('disaster-impact-start', {
		disasterId: 'test-earthquake-001',
		type: 'EARTHQUAKE',
		severity: 60,
		duration: 180000 // 3 minutes
	});

	console.log('✅ Impact event emitted. Check for:');
	console.log('   - Red pulsing impact banner');
	console.log('   - "EARTHQUAKE IN PROGRESS" message');
	console.log('   - Duration countdown');

	// Simulate structure damage every 2 seconds
	let damageCount = 0;
	const damageInterval = setInterval(() => {
		damageCount++;

		socket.emit('structure-damaged', {
			settlementId: 'settlement-123',
			structureId: `structure-${damageCount}`,
			structureName: `Farm #${damageCount}`,
			health: Math.max(10, 100 - damageCount * 15),
			oldHealth: 100,
			disasterType: 'EARTHQUAKE',
			timestamp: Date.now()
		});

		console.log(`   💔 Damaged Farm #${damageCount}`);

		if (damageCount >= 10) {
			clearInterval(damageInterval);
			console.log('✅ 10 structure damage events emitted');
		}
	}, 2000);
}

// ====================================================================
// Test 3: Aftermath Phase
// ====================================================================

function testDisasterAftermath() {
	console.log('📊 Testing DISASTER AFTERMATH phase...');

	const socket = window.__socket;

	if (!socket) {
		console.error('❌ Socket not found.');
		return;
	}

	// Emit impact end
	socket.emit('disaster-impact-end', {
		disasterId: 'test-earthquake-001',
		casualties: 12,
		structuresDamaged: 18,
		structuresDestroyed: 2,
		resourcesLost: { food: 230, water: 150 }
	});

	// Emit aftermath event
	socket.emit('disaster-aftermath', {
		disasterId: 'test-earthquake-001',
		totalDamage: 450,
		structuresDamaged: 18,
		structuresDestroyed: 2,
		casualties: 12,
		emergencyRepairDiscount: 0.5, // 50% off
		emergencyRepairWindowEnd: Date.now() + 48 * 60 * 60 * 1000, // 48 hours from now
		repairCosts: {
			wood: 3450,
			stone: 2100,
			ore: 750
		},
		happinessLoss: 30,
		emigrationIncrease: 0.2,
		populationSheltered: 68
	});

	console.log('✅ Aftermath event emitted. Check for:');
	console.log('   - Aftermath summary modal');
	console.log('   - Damage statistics (18 damaged, 2 destroyed)');
	console.log('   - Emergency repair discount (50% off)');
	console.log('   - 48-hour countdown timer');
	console.log('   - Repair costs with strikethrough original prices');
}

// ====================================================================
// Test 4: Full Disaster Lifecycle
// ====================================================================

function testFullDisasterLifecycle() {
	console.log('🌪️ Testing FULL DISASTER LIFECYCLE...');
	console.log('   This will run all phases sequentially:');
	console.log('   1. WARNING (wait 10 seconds)');
	console.log('   2. IMPACT (wait 15 seconds)');
	console.log('   3. AFTERMATH (immediate)');

	// Phase 1: Warning
	testDisasterWarning();

	// Phase 2: Impact (after 10 seconds)
	setTimeout(() => {
		console.log('\n⏰ 10 seconds elapsed, transitioning to IMPACT...');
		testDisasterImpact();
	}, 10000);

	// Phase 3: Aftermath (after 25 seconds total)
	setTimeout(() => {
		console.log('\n⏰ 25 seconds elapsed, transitioning to AFTERMATH...');
		testDisasterAftermath();
	}, 25000);

	console.log('⏳ Full lifecycle test started. Watch for phase transitions.');
}

// ====================================================================
// Test 5: Stress Test (Damage Feed)
// ====================================================================

function testDamageFeedStress() {
	console.log('🔥 Testing DAMAGE FEED with 25 rapid updates...');

	const socket = window.__socket;

	if (!socket) {
		console.error('❌ Socket not found.');
		return;
	}

	// First start impact
	socket.emit('disaster-impact-start', {
		disasterId: 'test-stress-001',
		type: 'WILDFIRE',
		severity: 85,
		duration: 600000 // 10 minutes
	});

	// Emit 25 damage events rapidly
	for (let i = 1; i <= 25; i++) {
		setTimeout(() => {
			socket.emit('structure-damaged', {
				settlementId: 'settlement-123',
				structureId: `structure-${i}`,
				structureName: `Structure #${i}`,
				health: Math.max(5, 100 - i * 4),
				oldHealth: 100 - (i - 1) * 4,
				disasterType: 'WILDFIRE',
				timestamp: Date.now()
			});

			if (i % 5 === 0) {
				console.log(`   🔥 ${i}/25 damage events sent`);
			}
		}, i * 500); // 500ms between each event
	}

	console.log('✅ Stress test started. Damage feed should:');
	console.log('   - Show max 20 items (oldest should be removed)');
	console.log('   - Scroll smoothly');
	console.log('   - Update health colors correctly');
}

// ====================================================================
// Test 6: Emergency Repair Window
// ====================================================================

function testEmergencyRepairWindow() {
	console.log('⏱️ Testing EMERGENCY REPAIR WINDOW...');

	const socket = window.__socket;

	if (!socket) {
		console.error('❌ Socket not found.');
		return;
	}

	// Set emergency window to expire in 5 minutes (for testing)
	const fiveMinutesFromNow = Date.now() + 5 * 60 * 1000;

	socket.emit('disaster-aftermath', {
		disasterId: 'test-repair-001',
		totalDamage: 200,
		structuresDamaged: 8,
		structuresDestroyed: 0,
		casualties: 0,
		emergencyRepairDiscount: 0.5,
		emergencyRepairWindowEnd: fiveMinutesFromNow,
		repairCosts: {
			wood: 1000,
			stone: 500,
			ore: 200
		},
		happinessLoss: 10,
		emigrationIncrease: 0.05,
		populationSheltered: 100
	});

	console.log('✅ Emergency window test started. Check for:');
	console.log('   - Countdown timer showing ~5 minutes');
	console.log('   - 50% discount badge');
	console.log('   - Repair costs: 500W/250S/100O (with strikethrough 1000W/500S/200O)');
	console.log('   - Countdown should decrement every second');
}

// ====================================================================
// Test 7: Dismiss & Reset
// ====================================================================

function testDismissAndReset() {
	console.log('🔄 Testing DISMISS and RESET...');

	const socket = window.__socket;

	if (!socket) {
		console.error('❌ Socket not found.');
		return;
	}

	socket.emit('disaster-resolved', {
		disasterId: 'test-earthquake-001'
	});

	console.log('✅ Disaster resolved event emitted. Check for:');
	console.log('   - All banners dismissed');
	console.log('   - Countdown timer hidden');
	console.log('   - Modals closed');
	console.log('   - Damage feed cleared');
}

// ====================================================================
// Quick Test Menu
// ====================================================================

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║         DISASTER UI TEST SCRIPT LOADED                     ║');
console.log('╚════════════════════════════════════════════════════════════╝');
console.log('');
console.log('Available test functions:');
console.log('  1. testDisasterWarning()      - Test warning phase');
console.log('  2. testDisasterImpact()       - Test impact phase');
console.log('  3. testDisasterAftermath()    - Test aftermath phase');
console.log('  4. testFullDisasterLifecycle() - Test all phases sequentially');
console.log('  5. testDamageFeedStress()     - Test damage feed with 25 events');
console.log('  6. testEmergencyRepairWindow() - Test repair discount countdown');
console.log('  7. testDismissAndReset()      - Clear all disaster state');
console.log('');
console.log('Example: Type testDisasterWarning() and press Enter');
console.log('');

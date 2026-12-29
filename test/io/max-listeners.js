import assert from 'node:assert/strict';
import {PassThrough} from 'node:stream';
import test from 'node:test';
import {setImmediate} from 'node:timers/promises';
import {incrementMaxListeners} from '../../lib/utils/max-listeners.js';

for (const limit of [0, 1, 2]) {
	test(`Preserve a listener limit lowered to ${limit} before cleanup`, async () => {
		const stream = new PassThrough();
		const controller = new AbortController();
		incrementMaxListeners(stream, 2, controller.signal);
		stream.setMaxListeners(limit);
		controller.abort();
		await setImmediate();
		assert.equal(stream.getMaxListeners(), limit);
	});
}

test('Restore a low listener limit after overlapping increments', () => {
	const stream = new PassThrough().setMaxListeners(1);
	const first = new AbortController();
	const second = new AbortController();
	incrementMaxListeners(stream, 2, first.signal);
	incrementMaxListeners(stream, 2, second.signal);
	assert.equal(stream.getMaxListeners(), 5);
	first.abort();
	assert.equal(stream.getMaxListeners(), 3);
	second.abort();
	assert.equal(stream.getMaxListeners(), 1);
});

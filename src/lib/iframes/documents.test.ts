import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import * as liquidMetal from './liquid-metal-button/document.js';
import { createSketchbookDocument } from './sketchbook/sketchbookDocument.js';
import { buildSceneDocument } from './sylva-living-world/document.js';
import * as studies from './text-path-studies/studies.js';
import uplinkLoaderSource from './uplink-loader/sources/uplink-loader.html?raw';

// Length and SHA-256 of each document that the React code gave to its iframe.
// They were computed from the React files before the move. A change here means
// that the move changed the document code or a source page.
function fingerprint(html: string) {
	return [html.length, createHash('sha256').update(html).digest('hex')];
}

describe('liquid metal button documents', () => {
	test.each([
		['pill', 39551, 'ab85cf3d5d848e2d7ca0860f43b723b3091a45677bad8c49d37f6060e0b30992'],
		['circle', 39930, 'a1dda4318986d6b1fbdcccd2e41e700708f13f68a0bd20a7ee32d2f650029a0c']
	] as const)('%s is the React document', (variant, length, hash) => {
		expect(fingerprint(liquidMetal.sourceForVariant(variant))).toEqual([length, hash]);
	});

	test('play is the React document', () => {
		expect(fingerprint(liquidMetal.liquidMetalPlayButtonSource)).toEqual([
			40802,
			'720ae362c28b39c3e3c59ef1313f1a7fb91c0614d27c0867412fd6b1d3f0611f'
		]);
	});
});

describe('text path study documents', () => {
	test.each([
		['globe', 'dark', 64061, '156110b54572bc336ca284828cbb59c7dd7ce756dcb04d40888731f88141c08e'],
		['globe', 'light', 64297, 'c1793da2c60ae4075b020a05899a2d56a754f3e348aa9e7d1916ee18ad5d6ffc'],
		['outlineTypeflow', 'dark', 64085, 'a1b294529e930ec906ec455da62303916aa33903070d09f51c59439dad8069f4'],
		['outlineTypeflow', 'light', 64321, '0e4b7e0db5d59444d61841786645280fd214cd0e4fec36bad2105c761f845bf0'],
		['morphingGlyphCloud', 'dark', 64089, 'caa1f0db292b24ea6db56dab5a35194aa20b1d3fc72985ca75a4f4d3909f100f'],
		['morphingGlyphCloud', 'light', 64325, 'a025f0d2d8ffd747673d96f0b72abf8522cae1fef78da9fdd9722a6b8f116c43'],
		['cloth', 'dark', 64061, '2cad3d72f3c807afe2212e4759330b4f79bfe495d34a0109ea432da5d77fc8ca'],
		['cloth', 'light', 64297, '9f67502c160be20cccd12865176efbf36a3d939b0d5201d740542cb6ce4aee1a'],
		['ripple', 'dark', 16976, 'c3251f541e19bfec012adb3d8066521a4bce5690300ce25e19c735e43f593078'],
		['ripple', 'light', 17212, 'ce4936df42cdff587c362c0d92a8f6f79462f3595c227e2c95e99637ea082c72'],
		['ball', 'dark', 16974, '7524c553b5beffcdc03fd3ee61689cb0e757ef274cdb1e18ee62db2d7b4c34ec'],
		['ball', 'light', 17210, 'c7afccf67c2eedfe459380cf24e3cea2b5625f709e77c61f13b9fcedd4a8c5ee']
	] as const)('%s in %s mode is the React document', (key, mode, length, hash) => {
		expect(fingerprint(studies.focusedDocument(studies.STUDIES[key], mode))).toEqual([length, hash]);
	});
});

describe('uplink loader document', () => {
	test('is the React document', () => {
		expect(fingerprint(uplinkLoaderSource)).toEqual([
			15982,
			'f73bb2963501b88b1642bd94aca10d20d778f0881f70b71a30c7267a73f9b969'
		]);
	});
});

describe('sketchbook documents', () => {
	test.each([
		['/sketchbook/', 47115, 'e80ba5a830533c41427787a1b6b7f24d4fc81773fa8703942553c82a0183b4da'],
		['https://cdn.example.com/sb', 47250, 'c2197ccbd9a396f19eb827b85af133e028a67868422ead150c60faeac8a04a50']
	])('base %s gives the React document', (base, length, hash) => {
		expect(fingerprint(createSketchbookDocument(base))).toEqual([length, hash]);
	});
});

describe('sylva living world documents', () => {
	test.each([
		[false, 795840, '90f1212310026018e5d75039b5d1d99bc7076e92ff83422fa6db1166da9d69a9'],
		[true, 795854, '005b209d0e40720d721cc5e59c6062a104c6207e322219641b76b97b7f158a1f']
	])('reduced motion %s gives the React document', (reducedMotion, length, hash) => {
		expect(fingerprint(buildSceneDocument(reducedMotion))).toEqual([length, hash]);
	});
});

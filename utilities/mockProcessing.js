import JSZip from 'jszip';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * Builds a ZIP buffer matching the shape the real /images/process endpoint
 * returns: results.json + a processed/ folder with one image per camera.
 *
 * When useRealImages=true, packs the actual sealant JPEGs from testdata/images/.
 */
export async function buildMockZip(defect = 'good', useRealImages = false) {
  const zip = new JSZip();
  const cams = ['cam1.jpg', 'cam2.jpg', 'cam3.jpg', 'cam4.jpg'];

  zip.file('results.json', JSON.stringify({
    model: 'mock-model',
    summary: cams.map(filename => ({ filename, defect })),
  }));

  const processed = zip.folder('processed');
  const fallbackPng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );

  for (const cam of cams) {
    if (useRealImages) {
      processed.file(cam, readFileSync(resolve(`testdata/images/${cam}`)));
    } else {
      processed.file(cam, fallbackPng);
    }
  }

  return zip.generateAsync({ type: 'nodebuffer' });
}

/**
 * Registers page.route intercepts for the auto-processing pipeline:
 *  - POST /images/process -> mock ZIP (results.json + processed/ images)
 *  - any other /images/* endpoint (e.g. a capture/snapshot step the
 *    auto-trigger countdown may call before processing) -> generic 200 OK,
 *    so the flow isn't blocked waiting on a real camera/backend response.
 * Call this BEFORE the form submission / before the countdown starts.
 */
export async function routeImageProcessing(page, defect = 'good', useRealImages = false) {
  await page.route('**/images/process', async (route) => {
    const zipBuffer = await buildMockZip(defect, useRealImages);
    await route.fulfill({
      status: 200,
      contentType: 'application/zip',
      body: zipBuffer,
    });
  });

  // Fallback for any other /images/* call (capture, snapshot, etc.)
  await page.route('**/images/**', async (route) => {
    if (route.request().url().includes('/images/process')) {
      return route.fallback();
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true }),
    });
  });
}

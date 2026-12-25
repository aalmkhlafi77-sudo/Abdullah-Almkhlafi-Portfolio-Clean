import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultSnapshot } from './defaultSnapshot.js';
import { createPortfolioSnapshot } from './portfolioSnapshot.js';
import { getSiteAppearance, isSectionVisible, resolveProjectImage, defaultProjectImage, expertiseChildren, siteSections, publicNavLinks } from './siteAppearance.js';

test('existing snapshots retain all enabled sections and default image behavior', () => {
  const snapshot = createDefaultSnapshot();
  for (const [key] of siteSections) assert.equal(isSectionVisible(snapshot.profile, key), true);
  assert.deepEqual(resolveProjectImage(snapshot.profile, {}), defaultProjectImage);
  assert.equal(resolveProjectImage(snapshot.profile, { imageFit: 'cover' }).fit, 'cover');
});

test('hidden sections keep their contents and parent toggles preserve child preferences', () => {
  const snapshot = createDefaultSnapshot();
  const appearance = getSiteAppearance(snapshot.profile);
  appearance.sections.projects = false;
  appearance.sections.metrics = false;
  appearance.sections.expertise = false;
  appearance.sections.brandVideo = false;
  snapshot.profile.siteAppearance = appearance;
  assert.equal(isSectionVisible(snapshot.profile, 'projects'), false);
  assert.ok(snapshot.projects.length > 0);
  assert.equal(isSectionVisible(snapshot.profile, 'servicesDirectory'), false);
  assert.equal(publicNavLinks.filter(link => isSectionVisible(snapshot.profile, link.section)).some(link => link.id === 'projects'), false);
  appearance.sections.expertise = true;
  assert.equal(isSectionVisible(snapshot.profile, 'brandVideo'), false);
  assert.equal(isSectionVisible(snapshot.profile, 'servicesDirectory'), true);
  for (const child of expertiseChildren) appearance.sections[child] = false;
  assert.equal(isSectionVisible(snapshot.profile, 'expertise'), false);
});

test('global image settings inherit with legacy and partial card overrides; values survive snapshot validation', () => {
  const snapshot = createDefaultSnapshot();
  const appearance = getSiteAppearance(snapshot.profile);
  appearance.projectImage = { ...defaultProjectImage, ratio: '4:3', fit: 'cover', showBadge: false };
  appearance.sections.articles = false;
  snapshot.profile.siteAppearance = appearance;
  snapshot.projects[0].imageDisplay = { fit: 'scale-down', zoom: 150, showBadge: true };
  const saved = createPortfolioSnapshot(snapshot);
  assert.equal(isSectionVisible(saved.profile, 'articles'), false);
  assert.deepEqual(resolveProjectImage(saved.profile, saved.projects[0]), { ...defaultProjectImage, ratio: '4:3', fit: 'scale-down', zoom: 150, showBadge: true });
  assert.equal(resolveProjectImage(saved.profile, { imageDisplay: { x: 999 } }).x, 100);
  assert.equal(resolveProjectImage(saved.profile, {}).fit, 'cover');
});

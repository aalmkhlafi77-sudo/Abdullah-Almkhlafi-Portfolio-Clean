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

import { readGlass, revealProgress } from './heroGlass.js';

test('glass settings preserve zero values, independent panels and opt-outs across snapshots', () => {
  const snapshot = createDefaultSnapshot();
  const appearance = getSiteAppearance(snapshot.profile);
  const glass = readGlass({ dim: 0, blur: 0, animate: false, cardOpacity: 100 });
  glass.sectionOpacity.projects = 75;
  snapshot.profile.siteAppearance = { ...appearance, glass };
  const saved = getSiteAppearance(createPortfolioSnapshot(snapshot).profile);
  assert.deepEqual(saved.glass, glass);
  assert.equal(saved.glass?.sectionOpacity.articles, 0);
  assert.equal(readGlass({ cardBlur: 200 }).cardBlur, 24);
  assert.equal(readGlass({ enabled: false }).enabled, false);
});

test('fade waits for the last part of a tall hero and finishes before full coverage', () => {
  assert.equal(revealProgress(1400, 900, 100), 0);
  assert.equal(revealProgress(900, 900, 100), 0);
  assert.equal(revealProgress(708, 900, 100), 0.5);
  assert.equal(revealProgress(500, 900, 100), 1);
  assert.equal(revealProgress(-5000, 900, 100), 1);
});

test('cinematic cards retain the classic settings when switching finishes', () => {
  const glass = readGlass({ cardOpacity: 82, cardBlur: 11 });
  assert.equal(glass.cinematic, true);
  assert.equal(glass.cinemaOpacity, 25);
  assert.equal(glass.cinemaBlur, 0);
  const classic = readGlass({ ...glass, cinematic: false, cinemaOpacity: 0 });
  assert.equal(classic.cardOpacity, 82);
  assert.equal(classic.cardBlur, 11);
  assert.equal(classic.cinemaOpacity, 0);
});

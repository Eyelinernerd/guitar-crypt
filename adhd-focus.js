/* Additive, presentation-only focus mode for Guitar Crypt's sourced song guides.
   Load after app.js. Does not edit guide text, app state, storage, or app handlers. */
(() => {
  'use strict';

  const ROOT_MARKER = 'data-gc-adhd-focus-ready';
  const LIST_SELECTOR = '.song-lesson ol.steps';
  let nextListId = 0;

  if (document.documentElement.hasAttribute(ROOT_MARKER)) return;
  document.documentElement.setAttribute(ROOT_MARKER, '');

  function giveListId(list) {
    if (list.id) return list.id;
    let id;
    do {
      id = `gc-focus-steps-${++nextListId}`;
    } while (document.getElementById(id));
    list.id = id;
    return id;
  }

  function enhanceList(list) {
    if (list.dataset.gcFocusEnhanced === 'true') return;
    const steps = Array.from(list.children).filter((node) => node.tagName === 'LI');
    if (!steps.length) return;

    list.dataset.gcFocusEnhanced = 'true';
    giveListId(list);

    // Explicit values keep the original numbered sequence visible when only
    // one list item is shown. The source step text itself is not changed.
    steps.forEach((step, index) => { step.value = index + 1; });

    const panel = document.createElement('section');
    panel.className = 'gc-adhd-focus';
    panel.setAttribute('aria-label', 'Lesson step focus controls');
    panel.innerHTML = `
      <p class="gc-focus-intro"><strong>Focus view</strong> <span>One small step at a time.</span></p>
      <div class="gc-focus-controls" role="group" aria-label="Lesson step navigation">
        <button type="button" class="gc-focus-back" data-gc-focus-back aria-label="Previous lesson step">Back</button>
        <button type="button" class="gc-focus-next" data-gc-focus-next aria-label="Next lesson step">Next</button>
        <button type="button" class="gc-focus-all" data-gc-focus-all aria-pressed="false" aria-controls="${list.id}">Show all steps</button>
      </div>
      <div class="gc-focus-progress-wrap">
        <span class="gc-focus-count" data-gc-focus-count>Step 1 of ${steps.length}</span>
        <progress class="gc-focus-progress" data-gc-focus-progress max="${steps.length}" value="1" aria-label="Lesson step progress"></progress>
      </div>
      <span class="gc-focus-sr-only" data-gc-focus-live role="status" aria-live="polite" aria-atomic="true"></span>`;

    list.before(panel);

    const back = panel.querySelector('[data-gc-focus-back]');
    const next = panel.querySelector('[data-gc-focus-next]');
    const all = panel.querySelector('[data-gc-focus-all]');
    const count = panel.querySelector('[data-gc-focus-count]');
    const progress = panel.querySelector('[data-gc-focus-progress]');
    const live = panel.querySelector('[data-gc-focus-live]');
    let current = 0;
    let showAll = false;

    function render(announcement = '') {
      steps.forEach((step, index) => {
        const isCurrent = index === current;
        step.hidden = !showAll && !isCurrent;
        step.classList.toggle('gc-focus-current', isCurrent);
        if (isCurrent) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });

      count.textContent = `Step ${current + 1} of ${steps.length}`;
      progress.value = current + 1;
      back.disabled = current === 0;
      next.disabled = current === steps.length - 1;
      all.setAttribute('aria-pressed', String(showAll));
      all.textContent = showAll ? 'Show one step at a time' : 'Show all steps';
      if (announcement) live.textContent = announcement;
    }

    function moveTo(index) {
      const bounded = Math.max(0, Math.min(steps.length - 1, index));
      if (bounded === current) return;
      current = bounded;
      render(`Step ${current + 1} of ${steps.length}. ${steps[current].textContent.trim()}`);
    }

    back.addEventListener('click', () => moveTo(current - 1));
    next.addEventListener('click', () => moveTo(current + 1));
    all.addEventListener('click', () => {
      showAll = !showAll;
      render(showAll
        ? `Showing all ${steps.length} lesson steps.`
        : `Focused view. Step ${current + 1} of ${steps.length}. ${steps[current].textContent.trim()}`);
    });

    // Optional, scoped arrow-key navigation. Standard Tab + Enter/Space on the
    // native buttons remains available; arrows work while Back or Next is focused.
    panel.querySelector('.gc-focus-controls').addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target !== back && event.target !== next) return;
      if (event.key === 'ArrowLeft' && current > 0) {
        event.preventDefault();
        moveTo(current - 1);
      } else if (event.key === 'ArrowRight' && current < steps.length - 1) {
        event.preventDefault();
        moveTo(current + 1);
      }
    });

    render();
  }

  function scan(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_NODE) return;
    if (node.nodeType === Node.ELEMENT_NODE && node.matches(LIST_SELECTOR)) enhanceList(node);
    node.querySelectorAll?.(LIST_SELECTOR).forEach(enhanceList);
  }

  function start() {
    scan(document);
    const host = document.getElementById('songList') || document.body;
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) scan(node);
        });
      }
    });
    observer.observe(host, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();

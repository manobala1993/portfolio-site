'use client';
import { useEffect } from 'react';

declare global {
  interface Window { initToolkitPage?: () => void; ApiExplorer?: { init: (d: Document) => void }; FC?: { init: () => void }; AB?: { init: () => void; deleteSelected: () => void; clearAll: () => void; paletteDragStart: (e: DragEvent, t: string) => void; canvasDrop: (e: DragEvent) => void }; MV?: { init: () => void; switchTab: (t: string, b: HTMLElement) => void; parseInput: () => void; handleFile: (i: HTMLInputElement) => void }; __tmfScripts?: Record<string, Promise<void>>; }
}

function loadOnce(src: string): Promise<void> {
  window.__tmfScripts = window.__tmfScripts || {};
  if (!window.__tmfScripts[src]) {
    window.__tmfScripts[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.async = true; s.onload = () => resolve(); s.onerror = () => reject(new Error('failed to load ' + src));
      document.head.appendChild(s);
    });
  }
  return window.__tmfScripts[src];
}

/**
 * Renders a migrated page body. The HTML was written by the site owner and is bundled at build time, so injecting it is safe.
 * The old pages drive themselves with inline onclick handlers that call global functions from toolkit.js, so that file is
 * loaded once and its init hook runs after each client-side navigation.
 */
export default function LegacyContent({ html, slug, needsToolkit, needsExplorer, needsFileConverter, needsArchBuilder, needsMuleVisualizer }: { html: string; slug: string; needsToolkit?: boolean; needsExplorer?: boolean; needsFileConverter?: boolean; needsArchBuilder?: boolean; needsMuleVisualizer?: boolean }) {
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (needsToolkit) { await loadOnce('/toolkit.js'); if (alive) window.initToolkitPage?.(); }
        if (needsExplorer) {
          if (window.ApiExplorer) { if (alive) window.ApiExplorer.init(document); }
          else await loadOnce('/api-explorer.js'); // the script starts itself on first load
        }
        if (needsFileConverter) {
          await loadOnce('/file-converter.js');
          if (alive) window.FC?.init();
        }
        if (needsArchBuilder) {
          await loadOnce('/arch-builder.js');
          if (alive) window.AB?.init();
        }
        if (needsMuleVisualizer) {
          await loadOnce('/mule-visualizer.js');
          if (alive) window.MV?.init();
        }
      } catch (e) { console.error(e); }
    })();
    return () => { alive = false; };
  }, [slug, needsToolkit, needsExplorer, needsFileConverter, needsArchBuilder, needsMuleVisualizer]);
  return <div className={`lg pg-${slug}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

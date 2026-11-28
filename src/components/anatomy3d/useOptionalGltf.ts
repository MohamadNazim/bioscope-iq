import { useEffect, useState } from 'react';

export const CUSTOM_ANATOMY_GLB_PATH = '/models/human_anatomy.glb';

/**
 * Checks if an optional /public/models/human_anatomy.glb file is actually
 * present on the server (ignoring Vite's HTML SPA fallback).
 */
export function useOptionalAnatomyModel() {
  const [hasCustomModel, setHasCustomModel] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function checkModel() {
      try {
        const res = await fetch(CUSTOM_ANATOMY_GLB_PATH, {
          method: 'HEAD',
          signal: controller.signal,
        });
        if (!res.ok) {
          setHasCustomModel(false);
          return;
        }
        const contentType = res.headers.get('content-type') ?? '';
        const isBinaryGltf =
          contentType.includes('model/gltf-binary') ||
          contentType.includes('application/octet-stream') ||
          contentType.includes('model/gltf+json');
        setHasCustomModel(isBinaryGltf);
      } catch {
        setHasCustomModel(false);
      }
    }

    checkModel();
    return () => controller.abort();
  }, []);

  return { hasCustomModel };
}

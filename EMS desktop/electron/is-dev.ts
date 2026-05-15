/// <reference types="node" />

/**
 * Simple development environment detection
 * This is a fallback for electron-is-dev
 */

const isDev = (process as any).env.NODE_ENV === 'development' || 
              (process as any).env.DEBUG_PROD === 'true' ||
              (process as any).defaultApp === true ||
              (/[\\/]electron[\\/]/.test((process as any).execPath));

export default isDev;

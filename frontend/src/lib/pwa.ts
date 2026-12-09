export type ModoInstalacionPWA = 'oculto' | 'nativo' | 'guia-ios' | 'guia-general';

export function esDispositivoIOS(userAgent: string, maxTouchPoints = 0): boolean {
  if (/iPad|iPhone|iPod/i.test(userAgent)) return true;
  // iPadOS moderno se reporta como Macintosh con pantalla táctil
  if (/Macintosh/i.test(userAgent) && maxTouchPoints > 1) return true;
  return false;
}

export function estaEnModoStandalone(
  matchMediaStandalone: boolean,
  navigatorStandalone?: boolean,
): boolean {
  return Boolean(matchMediaStandalone || navigatorStandalone);
}

export function obtenerModoInstalacionPWA(params: {
  isInstalled: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  mostrarGuiaManual?: boolean;
}): ModoInstalacionPWA {
  if (params.isInstalled) return 'oculto';
  if (params.isInstallable) return 'nativo';
  if (params.isIOS) return 'guia-ios';
  if (params.mostrarGuiaManual) return 'guia-general';
  return 'oculto';
}
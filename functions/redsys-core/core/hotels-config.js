/**
 * ═════════════════════════════════════════════════════════════════════════════
 * CONFIGURACIÓN DE LOS DOS TPV VIRTUALES REDSYS (MULTI-HOTEL)
 * ═════════════════════════════════════════════════════════════════════════════
 * Cumbria Spa & Hotel  (FUC: 168271567)
 * Sercotel Guadiana    (FUC: 168355840)
 */

const HOTELS = {
  cumbria: {
    id: 'cumbria',
    name: 'Cumbria Spa & Hotel',
    merchantCode: '168271567',
    terminal: '1',
    // La clave puede ser inyectada desde Secret Manager o variable de entorno
    getSecretKey: () => process.env.REDSYS_SECRET_KEY_CUMBRIA,
    webhookUrl: 'https://redsyswebhook-nls6pa6unq-uc.a.run.app',
    currency: '978',
    supportedPrefixes: ['SPA-', 'GRP-', 'RES-', 'EVT-', 'GE-']
  },
  guadiana: {
    id: 'guadiana',
    name: 'Sercotel Guadiana',
    // TPV Virtual Eurocaja Rural (SWEETMOON DESARROLLOS SL)
    merchantCode: '168381036',
    // Comercio anterior: sus avisos los sigue recibiendo el receptor antiguo de MesaChef
    legacyMerchantCodes: ['168355840'],
    terminal: '001',
    getSecretKey: () => process.env.REDSYS_SECRET_KEY_GUADIANA || null,
    webhookUrl: 'https://redsyswebhook-nls6pa6unq-uc.a.run.app',
    env: () => (String(process.env.REDSYS_ENV_GUADIANA || 'test').toLowerCase() === 'production' ? 'production' : 'test'),
    currency: '978',
    emailConciliacion: 'administracion@hotelguadiana.es',
    supportedPrefixes: ['RES-', 'EVT-', 'GE-', 'GRP-']
  }
};

/**
 * Normaliza el identificador de hotel a 'cumbria' o 'guadiana'
 */
function normalizeHotelKey(raw) {
  if (!raw) return 'cumbria';
  const str = String(raw).trim().toLowerCase();
  if (str.includes('guad') || str === '168355840' || str === '168381036') return 'guadiana';
  return 'cumbria';
}

/**
 * Identifica el hotel a partir del código de comercio FUC enviado por Redsys
 */
function identifyHotelByMerchantCode(merchantCode) {
  const cleanCode = String(merchantCode || '').trim();
  if (cleanCode === HOTELS.cumbria.merchantCode) return 'cumbria';
  if (cleanCode === HOTELS.guadiana.merchantCode || (HOTELS.guadiana.legacyMerchantCodes || []).includes(cleanCode)) return 'guadiana';
  return null;
}

/**
 * Obtiene la configuración de un hotel por su clave o FUC
 */
function getHotelConfig(keyOrFuc) {
  if (!keyOrFuc) return null;
  const key = identifyHotelByMerchantCode(keyOrFuc) || normalizeHotelKey(keyOrFuc);
  return HOTELS[key] || null;
}

module.exports = {
  HOTELS,
  normalizeHotelKey,
  identifyHotelByMerchantCode,
  getHotelConfig
};

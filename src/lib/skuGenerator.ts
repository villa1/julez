/**
 * SKU & Batch Number Generator
 * 
 * Generates unique, collision-resistant identifiers for plant products.
 * 
 * SKU Format: PLT-{VARIETY_CODE}-{YYMMDD}-{RANDOM}
 * - PLT: Product type prefix (Plant)
 * - VARIETY_CODE: 3-letter variety abbreviation
 * - YYMMDD: Date of creation
 * - RANDOM: 4 character alphanumeric random suffix
 * 
 * Batch Format: BTH-{YYMM}-{SEQUENCE}
 * - BTH: Batch prefix
 * - YYMM: Year and month
 * - SEQUENCE: 4 digit sequence + random suffix
 */

// Character set for random generation (excluding ambiguous characters like 0/O, 1/I/L)
const ALPHANUMERIC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/**
 * Generates a cryptographically random string
 */
const generateRandomString = (length: number): string => {
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (x) => ALPHANUMERIC[x % ALPHANUMERIC.length]).join('');
};

/**
 * Generates a timestamp component in YYMMDD format
 */
const getDateComponent = (format: 'YYMMDD' | 'YYMM' = 'YYMMDD'): string => {
  const now = new Date();
  const year = String(now.getFullYear()).slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  
  return format === 'YYMM' ? `${year}${month}` : `${year}${month}${day}`;
};

/**
 * Creates a variety code from variety name
 * Examples: "Platycerium" -> "PLY", "Sansevieria" -> "SNS", "Ornamental Plant" -> "OPL"
 */
const createVarietyCode = (varietyName?: string | null): string => {
  if (!varietyName) return 'GEN'; // Generic
  
  const cleaned = varietyName.trim().toUpperCase();
  
  // If two words, take first letter of each and last letter of last word
  const words = cleaned.split(/\s+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0] + words[1].slice(-1)).slice(0, 3);
  }
  
  // Single word: take first, middle, and last characters
  if (cleaned.length >= 3) {
    const mid = Math.floor(cleaned.length / 2);
    return cleaned[0] + cleaned[mid] + cleaned[cleaned.length - 1];
  }
  
  return cleaned.padEnd(3, 'X');
};

/**
 * Generates a unique SKU for a plant product
 * 
 * Format: PLT-{VARIETY_CODE}-{YYMMDD}-{XXXX}
 * Example: PLT-PLY-250130-K7M2
 */
export const generateSKU = (varietyName?: string | null): string => {
  const prefix = 'PLT';
  const varietyCode = createVarietyCode(varietyName);
  const dateComponent = getDateComponent('YYMMDD');
  const randomSuffix = generateRandomString(4);
  
  return `${prefix}-${varietyCode}-${dateComponent}-${randomSuffix}`;
};

/**
 * Generates a unique Batch Number for plant inventory
 * 
 * Format: BTH-{YYMM}-{XXXXX}
 * Example: BTH-2501-A3K7M
 */
export const generateBatchNumber = (): string => {
  const prefix = 'BTH';
  const dateComponent = getDateComponent('YYMM');
  const randomSuffix = generateRandomString(5);
  
  return `${prefix}-${dateComponent}-${randomSuffix}`;
};

/**
 * Validates SKU format
 */
export const isValidSKU = (sku: string): boolean => {
  // PLT-XXX-YYMMDD-XXXX
  const skuPattern = /^PLT-[A-Z]{3}-\d{6}-[A-Z0-9]{4}$/;
  return skuPattern.test(sku);
};

/**
 * Validates Batch Number format
 */
export const isValidBatchNumber = (batch: string): boolean => {
  // BTH-YYMM-XXXXX
  const batchPattern = /^BTH-\d{4}-[A-Z0-9]{5}$/;
  return batchPattern.test(batch);
};

/**
 * Extracts date info from SKU
 */
export const parseSKUDate = (sku: string): Date | null => {
  const match = sku.match(/PLT-[A-Z]{3}-(\d{2})(\d{2})(\d{2})-/);
  if (!match) return null;
  
  const [, year, month, day] = match;
  const fullYear = parseInt(`20${year}`, 10);
  return new Date(fullYear, parseInt(month, 10) - 1, parseInt(day, 10));
};

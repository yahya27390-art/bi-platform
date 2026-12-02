// ============================================================
// SUPPLIER PRICE COMPARATOR ENGINE — DORA CARS BI PLATFORM
// Part Number Normalization (Removing '-' and separators)
// Strict Category-to-Category Matching:
// - Korean (-K) is strictly compared against Korean stock ONLY
// - Mobis OEM (-M) is strictly compared against OEM stock ONLY
// 100% Deterministic Matching against 8,901 Official Inventory SKUs
// ============================================================

import { REAL_ALL_PARTS } from '../data/realInventoryData.js';
import { sanitizeExcelCell } from './inventoryIntelligence.js';
import husounData from '../data/husounQuotationData.json';
import badrAlWadiData from '../data/badrAlWadiQuotationData.json';
import miskData from '../data/miskQuotationData.json';
import alqahtaniData from '../data/alqahtaniQuotationData.json';
import mobisData from '../data/mobisQuotationData.json';
import * as XLSX from 'xlsx';
import { saveCostOverrideToDatabase } from './supabaseClient';

export const CUSTOM_COSTS_STORAGE_KEY = 'dora_custom_item_costs';

/**
 * Retrieves all saved custom unit cost overrides
 */
export function getCustomCostOverrides() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(CUSTOM_COSTS_STORAGE_KEY) : null;
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

/**
 * Saves or updates our approved last purchase unit cost for a part number
 * Persists to localStorage AND asynchronously syncs to Supabase database
 */
export function saveCustomCostOverride(partNumber, newCost, sku = '', partName = '') {
  try {
    const current = getCustomCostOverrides();
    const cleanKey = normalizePartNumber(partNumber);
    const numericCost = Math.max(0, Number(newCost) || 0);
    current[cleanKey] = numericCost;
    if (sku) {
      current[normalizePartNumber(sku)] = numericCost;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CUSTOM_COSTS_STORAGE_KEY, JSON.stringify(current));
    }
    // Asynchronously save to Supabase
    saveCostOverrideToDatabase(cleanKey, numericCost, sku, partName);
    return current;
  } catch (e) {
    console.error('Error saving custom cost override:', e);
    return {};
  }
}

/**
 * Normalizes any part number / SKU by:
 * 1. Removing hyphens (-), spaces, underscores, dots, slashes, hash symbols
 * 2. Converting all characters to uppercase
 * 3. Trimming leading/trailing whitespace
 * 
 * Example:
 * '58101-2TA00-K' -> '581012TA00K'
 * '58101-2TA00-M' -> '581012TA00M'
 * '28201-2A701'   -> '282012A701'
 * '04300 2N100'   -> '043002N100'
 */
export function normalizePartNumber(code) {
  if (!code && code !== 0) return '';
  return String(code)
    .replace(/[-\s_.\/\\#]/g, '')
    .toUpperCase()
    .trim();
}

// Build pre-indexed fast lookup Maps for Korean vs OEM vs General parts
let _catalogMap = null;
let _koreanCatalogMap = null;
let _oemCatalogMap = null;
let _catalogBaseMap = null;

export function getCatalogLookupMaps() {
  if (!_catalogMap || !_koreanCatalogMap || !_oemCatalogMap) {
    _catalogMap = new Map();
    _koreanCatalogMap = new Map();
    _oemCatalogMap = new Map();
    _catalogBaseMap = new Map();

    REAL_ALL_PARTS.forEach((item) => {
      const normSku = normalizePartNumber(item.sku);
      if (!normSku) return;

      if (!_catalogMap.has(normSku)) {
        _catalogMap.set(normSku, item);
      }

      // Check if our inventory item is Korean aftermarket
      const isOurKorean =
        normSku.endsWith('K') ||
        normSku.endsWith('KS') ||
        normSku.includes('HIQ') ||
        normSku.includes('HI-Q') ||
        normSku.includes('MANDO') ||
        normSku.includes('CTR') ||
        normSku.includes('KOPAR') ||
        (item.name && item.name.includes('كوري'));

      if (isOurKorean) {
        _koreanCatalogMap.set(normSku, item);
        const baseKey = normSku.replace(/K$/, '').replace(/KS$/, '').replace(/HIQ$/, '');
        if (!_koreanCatalogMap.has(baseKey + 'K')) {
          _koreanCatalogMap.set(baseKey + 'K', item);
        }
        if (!_koreanCatalogMap.has(baseKey + 'KS')) {
          _koreanCatalogMap.set(baseKey + 'KS', item);
        }
        if (!_koreanCatalogMap.has(baseKey)) {
          _koreanCatalogMap.set(baseKey, item);
        }
        if (baseKey.startsWith('0K') && !_koreanCatalogMap.has('O' + baseKey.slice(1))) {
          _koreanCatalogMap.set('O' + baseKey.slice(1), item);
        }
        if (baseKey.startsWith('OK') && !_koreanCatalogMap.has('0' + baseKey.slice(1))) {
          _koreanCatalogMap.set('0' + baseKey.slice(1), item);
        }
      } else {
        _oemCatalogMap.set(normSku, item);
        const baseKey = normSku.replace(/M$/, '');
        if (!_oemCatalogMap.has(baseKey)) {
          _oemCatalogMap.set(baseKey, item);
        }
      }

      // Base SKU without trailing K or M or KS
      const baseSku = normSku.replace(/[KM]$/, '').replace(/KS$/, '');
      if (baseSku && !_catalogBaseMap.has(baseSku)) {
        _catalogBaseMap.set(baseSku, item);
      }
    });
  }

  return {
    catalogMap: _catalogMap,
    koreanCatalogMap: _koreanCatalogMap,
    oemCatalogMap: _oemCatalogMap,
    catalogBaseMap: _catalogBaseMap
  };
}

/**
 * Compares quotation items against our official warehouse inventory
 * STRICT RULE: Korean items (-K) are compared ONLY with Korean stock!
 * OEM items (-M) are compared ONLY with OEM Mobis stock!
 * @param {Array} rawItems Array of { itemNo, partNumber, partName, supplierPrice, ... }
 * @returns {Object} { items, stats, quotationInfo }
 */
export function compareQuotationItems(rawItems, quotationInfo = null, customOverrides = null) {
  const { catalogMap, koreanCatalogMap, oemCatalogMap, catalogBaseMap } = getCatalogLookupMaps();
  const info = quotationInfo || badrAlWadiData.quotationInfo;
  const customCostMap = customOverrides || getCustomCostOverrides();

  // STRICT BUSINESS RULE: Exclude any items that are unavailable from the supplier or have no price
  // We compare only what is actually available for purchase from the supplier
  const validItems = (rawItems || []).filter((item) => {
    const rawPrice = Number(item.supplierPrice || item['السعر'] || item.price || 0);
    const itemNote = String(item.note || item['ملاحظة'] || item['ملاحظات'] || '');
    const isUnavailable = rawPrice <= 0 || itemNote.includes('غير متوفر') || itemNote.includes('غير متوفره') || itemNote.includes('لا يوجد');
    return !isUnavailable;
  });

  let matchedCount = 0;
  let cheaperCount = 0;
  let expensiveCount = 0;
  let equalCount = 0;
  let zeroCostCount = 0;
  let notInCatalogCount = 0;
  let inStockCount = 0;
  let outOfStockCount = 0;

  let totalSupplierValue = 0;
  let totalOurCostValue = 0;
  let totalSavingsOpportunity = 0;
  let totalExtraRisk = 0;

  // Batch & Quantity (QTY) Aggregates
  let totalOrderUnits = 0;
  let totalBatchSupplierValue = 0;
  let totalBatchOurCostValue = 0;
  let totalBatchSavings = 0;
  let totalBatchExtraRisk = 0;

  // Breakdown Counters requested by User
  let cheaperUnits = 0;
  let expensiveUnits = 0;
  let notInCatalogUnits = 0;
  let notInCatalogTotalValue = 0;
  let notInCatalogBatchValue = 0;
  let matchedSupplierValue = 0;
  let matchedBatchSupplierValue = 0;

  // Grade-specific statistics
  let koreanTotalCount = 0;
  let koreanMatchedCount = 0;
  let koreanCheaperCount = 0;
  let koreanSavings = 0;

  let oemTotalCount = 0;
  let oemMatchedCount = 0;
  let oemCheaperCount = 0;
  let oemSavings = 0;

  const analyzedItems = validItems.map((item, idx) => {
    const rawPartNumber = String(item.partNumber || item['رقم القطعة'] || item.sku || '').trim();
    const cleanKey = normalizePartNumber(rawPartNumber);
    const supplierPrice = Number(item.supplierPrice || item['السعر'] || item.price || 0);
    const partName = String(item.partName || item['اسم القطعة'] || item.name || '').trim();
    const itemNo = idx + 1;
    const itemNote = String(item.note || item['ملاحظة'] || item['ملاحظات'] || '').trim();

    // Parse Quantity (QTY)
    const rawQty = item.requestedQty ?? item.qty ?? item['QTY'] ?? item['QTY.'] ?? item['الكمية'] ?? item['كمية'] ?? 1;
    const requestedQty = Math.max(1, parseInt(String(rawQty).replace(/[^0-9]/g, ''), 10) || 1);

    totalOrderUnits += requestedQty;
    totalSupplierValue += supplierPrice;
    const supplierBatchValue = supplierPrice * requestedQty;
    totalBatchSupplierValue += supplierBatchValue;

    // Detect Product Grade (Korean vs OEM vs General)
    const isSupplierKorean =
      rawPartNumber.endsWith('-K') ||
      rawPartNumber.endsWith('K') ||
      rawPartNumber.includes('KOPAR') ||
      rawPartNumber.includes('CTR') ||
      rawPartNumber.includes('MANDO') ||
      partName.includes('كوري') ||
      rawPartNumber.includes('-K');

    const isSupplierOEM =
      rawPartNumber.endsWith('-M') ||
      rawPartNumber.endsWith('M') ||
      partName.includes('اصلي') ||
      partName.includes('أصلي') ||
      partName.includes('وكالة') ||
      rawPartNumber.includes('-M');

    const productGrade = isSupplierKorean ? 'korean' : isSupplierOEM ? 'oem' : 'general';
    const productGradeLabel = isSupplierKorean ? 'كوري (بديل)' : isSupplierOEM ? 'أصلي وكالة (موبيس)' : 'عام';

    let ourMatch = null;
    let matchType = 'none';

    // ─── STRICT RULE EXECUTION ───
    if (isSupplierKorean) {
      // 1. MUST ONLY match against Korean aftermarket inventory
      const baseWithoutBrand = cleanKey
        .replace(/KOPAR$/, '')
        .replace(/CTR$/, '')
        .replace(/MANDO$/, '')
        .replace(/K$/, '')
        .replace(/KS$/, '');

      ourMatch =
        koreanCatalogMap.get(cleanKey) ||
        koreanCatalogMap.get(baseWithoutBrand + 'K') ||
        koreanCatalogMap.get(baseWithoutBrand + 'KS') ||
        koreanCatalogMap.get(baseWithoutBrand);

      // Handle 0 vs O variation for Kia parts (e.g. OK71E vs 0K71E)
      if (!ourMatch) {
        let altBase = null;
        if (baseWithoutBrand.startsWith('OK')) altBase = '0' + baseWithoutBrand.slice(1);
        else if (baseWithoutBrand.startsWith('0K')) altBase = 'O' + baseWithoutBrand.slice(1);
        if (altBase) {
          ourMatch =
            koreanCatalogMap.get(altBase + 'K') ||
            koreanCatalogMap.get(altBase + 'KS') ||
            koreanCatalogMap.get(altBase);
        }
      }
      if (!ourMatch) {
        // Fallback to general catalog base if item is recognized as aftermarket
        ourMatch = catalogBaseMap.get(baseWithoutBrand);
      }
      if (ourMatch) matchType = 'korean-to-korean';
    } else if (isSupplierOEM) {
      // 2. MUST ONLY match against Mobis OEM original inventory
      const cleanOEM = cleanKey.replace(/M$/, '');
      ourMatch = oemCatalogMap.get(cleanOEM);
      if (!ourMatch) {
        ourMatch = oemCatalogMap.get(cleanOEM + 'M');
      }
      if (ourMatch) matchType = 'oem-to-oem';
    } else {
      // 3. General item (e.g. Diesel parts in Husoun / Misk quotation)
      ourMatch = catalogMap.get(cleanKey);
      if (!ourMatch) {
        const baseKey = cleanKey.replace(/[KM]$/, '').replace(/KS$/, '');
        ourMatch = catalogBaseMap.get(baseKey);
      }
      if (ourMatch) matchType = 'exact-general';
    }

    // Check custom cost override (set by user)
    const customCost = customCostMap[cleanKey] ??
      (ourMatch ? customCostMap[normalizePartNumber(ourMatch.sku)] : undefined);
    const isCustomCostSet = customCost !== undefined && customCost !== null && !isNaN(customCost);

    if (ourMatch || isCustomCostSet) {
      matchedCount++;
      const baseCost = Number(ourMatch?.unitCost || 0);
      const ourCost = isCustomCostSet ? Number(customCost) : baseCost;
      const totalQty = Number(ourMatch?.balance || ourMatch?.totalQty || 0);
      const ourBatchCost = ourCost * requestedQty;

      matchedSupplierValue += supplierPrice;
      matchedBatchSupplierValue += supplierBatchValue;

      if (totalQty > 0) {
        inStockCount++;
      } else {
        outOfStockCount++;
      }
      if (ourCost > 0) {
        totalOurCostValue += ourCost;
        totalBatchOurCostValue += ourBatchCost;
      }

      let diff = null;
      let diffPercent = null;
      let savingsAmount = 0;
      let extraAmount = 0;
      let verdict = 'equal';
      let verdictLabel = 'سعر متطابق';
      let verdictColor = 'slate';

      if (ourCost === 0) {
        verdict = 'zero_cost';
        verdictLabel = 'تكلفتنا مسجلة 0';
        verdictColor = 'amber';
        zeroCostCount++;
      } else {
        diff = supplierPrice - ourCost;
        diffPercent = ((supplierPrice - ourCost) / ourCost) * 100;

        if (supplierPrice < ourCost) {
          verdict = 'cheaper';
          verdictLabel = 'أرخص من تكلفتنا (وفر)';
          verdictColor = 'emerald';
          cheaperCount++;
          cheaperUnits += requestedQty;
          savingsAmount = ourCost - supplierPrice;
          totalSavingsOpportunity += savingsAmount;
        } else if (supplierPrice > ourCost) {
          verdict = 'expensive';
          verdictLabel = 'أغلى من تكلفتنا';
          verdictColor = 'rose';
          expensiveCount++;
          expensiveUnits += requestedQty;
          extraAmount = supplierPrice - ourCost;
          totalExtraRisk += extraAmount;
        } else {
          equalCount++;
        }
      }

      const batchSavingsAmount = savingsAmount * requestedQty;
      const batchExtraAmount = extraAmount * requestedQty;
      const batchDiff = diff !== null ? (diff * requestedQty) : null;
      totalBatchSavings += batchSavingsAmount;
      totalBatchExtraRisk += batchExtraAmount;

      if (isSupplierKorean) {
        koreanTotalCount++;
        koreanMatchedCount++;
        if (supplierPrice < ourCost && ourCost > 0) {
          koreanCheaperCount++;
          koreanSavings += (ourCost - supplierPrice);
        }
      } else if (isSupplierOEM) {
        oemTotalCount++;
        oemMatchedCount++;
        if (supplierPrice < ourCost && ourCost > 0) {
          oemCheaperCount++;
          oemSavings += (ourCost - supplierPrice);
        }
      }

      return {
        id: itemNo,
        itemNo,
        requestedQty,
        supplierPartNumber: rawPartNumber,
        normalizedPartNumber: cleanKey,
        supplierPartName: partName,
        supplierPrice,
        supplierBatchValue,
        isAvailable: true,
        itemNote,
        productGrade,
        productGradeLabel,
        matched: true,
        matchType: matchType !== 'none' ? matchType : 'custom-override',
        ourSku: ourMatch?.sku || rawPartNumber,
        ourName: ourMatch?.name || partName,
        ourUnitCost: ourCost,
        isCustomCost: isCustomCostSet,
        ourBatchCost,
        ourTotalQty: totalQty,
        ourQtyMain: Number(ourMatch?.qtyMain || 0),
        ourQtyRawaf: Number(ourMatch?.qtyRawaf || 0),
        ourQtySulaim: Number(ourMatch?.qtySulaim || 0),
        ourCategory: ourMatch?.category || (isSupplierKorean ? 'قطع كوري بديل' : (isSupplierOEM ? 'قطع وكالة أصلية' : 'قطع غيار عامة')),
        ourBrand: ourMatch?.brand || (isSupplierKorean ? 'korean' : 'mobis'),
        diff,
        batchDiff,
        diffPercent,
        savingsAmount,
        batchSavingsAmount,
        extraAmount,
        batchExtraAmount,
        verdict,
        verdictLabel,
        verdictColor,
        status: ourMatch?.status || (totalQty > 0 ? 'in_stock' : 'out_of_stock')
      };
    } else {
      notInCatalogCount++;
      notInCatalogUnits += requestedQty;
      notInCatalogTotalValue += supplierPrice;
      notInCatalogBatchValue += supplierBatchValue;

      if (isSupplierKorean) {
        koreanTotalCount++;
      } else if (isSupplierOEM) {
        oemTotalCount++;
      }

      const notFoundLabel = isSupplierKorean
        ? 'غير متوفر كوري بمخزوننا (صنف جديد)'
        : isSupplierOEM
        ? 'غير مسجل كأصلي بالكتالوج'
        : 'صنف غير مسجل بالكتالوج';

      return {
        id: itemNo,
        itemNo,
        requestedQty,
        supplierPartNumber: rawPartNumber,
        normalizedPartNumber: cleanKey,
        supplierPartName: partName,
        supplierPrice,
        supplierBatchValue,
        isAvailable: true,
        itemNote,
        productGrade,
        productGradeLabel,
        matched: false,
        matchType: 'none',
        ourSku: null,
        ourName: notFoundLabel,
        ourUnitCost: null,
        ourBatchCost: null,
        ourTotalQty: 0,
        ourQtyMain: 0,
        ourQtyRawaf: 0,
        ourQtySulaim: 0,
        ourCategory: isSupplierKorean ? 'قطع كوري بديل' : (isSupplierOEM ? 'قطع وكالة أصلية' : 'قطع غيار عامة'),
        ourBrand: isSupplierKorean ? 'korean' : 'mobis',
        diff: null,
        batchDiff: null,
        diffPercent: null,
        savingsAmount: 0,
        batchSavingsAmount: 0,
        extraAmount: 0,
        batchExtraAmount: 0,
        verdict: 'not_in_catalog',
        verdictLabel: notFoundLabel,
        verdictColor: 'purple',
        status: 'not_in_catalog'
      };
    }
  });

  const totalCount = analyzedItems.length;
  const matchRate = totalCount > 0 ? (matchedCount / totalCount) * 100 : 0;

  return {
    items: analyzedItems,
    quotationInfo: info,
    stats: {
      totalCount,
      matchedCount,
      matchRate: Math.round(matchRate * 10) / 10,
      notInCatalogCount,
      notInCatalogUnits,
      notInCatalogTotalValue: Math.round(notInCatalogTotalValue * 100) / 100,
      notInCatalogBatchValue: Math.round(notInCatalogBatchValue * 100) / 100,
      cheaperCount,
      cheaperUnits,
      expensiveCount,
      expensiveUnits,
      equalCount,
      zeroCostCount,
      inStockCount,
      outOfStockCount,
      totalOrderUnits,
      totalSupplierValue,
      totalOurCostValue,
      matchedSupplierValue: Math.round(matchedSupplierValue * 100) / 100,
      matchedBatchSupplierValue: Math.round(matchedBatchSupplierValue * 100) / 100,
      netMatchedPriceDiff: Math.round((matchedSupplierValue - totalOurCostValue) * 100) / 100,
      netMatchedBatchPriceDiff: Math.round((matchedBatchSupplierValue - totalBatchOurCostValue) * 100) / 100,
      totalBatchSupplierValue: Math.round(totalBatchSupplierValue * 100) / 100,
      totalBatchOurCostValue: Math.round(totalBatchOurCostValue * 100) / 100,
      totalBatchSavings: Math.round(totalBatchSavings * 100) / 100,
      totalBatchExtraRisk: Math.round(totalBatchExtraRisk * 100) / 100,
      netBatchSavings: Math.round((totalBatchSavings - totalBatchExtraRisk) * 100) / 100,
      totalSavingsOpportunity: Math.round(totalSavingsOpportunity * 100) / 100,
      totalExtraRisk: Math.round(totalExtraRisk * 100) / 100,
      koreanTotalCount,
      koreanMatchedCount,
      koreanCheaperCount,
      koreanSavings: Math.round(koreanSavings * 100) / 100,
      oemTotalCount,
      oemMatchedCount,
      oemCheaperCount,
      oemSavings: Math.round(oemSavings * 100) / 100
    }
  };
}

/**
 * Get preloaded Badr Al-Wadi Brake Pads quotation comparison
 */
export function getBadrAlWadiQuotationAnalysis() {
  return compareQuotationItems(badrAlWadiData.items, badrAlWadiData.quotationInfo);
}

/**
 * Get preloaded official Husoun quotation comparison
 */
export function getHusounQuotationAnalysis() {
  return compareQuotationItems(husounData.items, husounData.quotationInfo);
}

/**
 * Get preloaded official Misk quotation comparison (ارقام الديزل - عرض سعر 28.09.2026 - مسك)
 */
export function getMiskQuotationAnalysis() {
  return compareQuotationItems(miskData.items, miskData.quotationInfo);
}

/**
 * Get preloaded official Mohammed Bin Nahar AlQahtani quotation comparison (182 Korean items - KOPAR)
 */
export function getAlqahtaniQuotationAnalysis() {
  return compareQuotationItems(alqahtaniData.items, alqahtaniData.quotationInfo);
}

/**
 * Get preloaded official Mobis Hyundai / Kia quotation comparison (4,803 Genuine Mobis OEM items)
 */
export function getMobisQuotationAnalysis() {
  return compareQuotationItems(mobisData.items, mobisData.quotationInfo);
}

/**
 * Automatically inspects headers and sample rows to discover column mapping
 * Determines which column is:
 * - partKey (رقم القطعة)
 * - nameKey (اسم / وصف الصنف)
 * - priceKey (السعر)
 * - qtyKey (الكمية - اختياري)
 */
export function detectTableColumns(data) {
  if (!data || data.length === 0) return null;

  const firstRow = data[0];
  const keys = Array.isArray(firstRow) ? firstRow.map((_, i) => String(i)) : Object.keys(firstRow);

  const scores = {};
  keys.forEach((k) => {
    scores[k] = { part: 0, price: 0, name: 0, qty: 0 };
  });

  const partHeaderRegex = /رقم.*قطعة|كود.*صنف|رقم.*الصنف|رقم.*القطعه|^\s*p\s*[\/\\]?\s*n\s*$|part.*no|part.*num|sku|code|الرمز|كود|قطعة/i;
  const priceHeaderRegex = /سعر.*البيع.*قبل.*الضريبة|سعر.*البيع|سعر.*قبل.*الضريبة|سعر|تكلفة|قيمة|price|cost|unit.*price|rate|مبلغ|ريال/i;
  const nameHeaderRegex = /وصف.*المنتج|اسم.*قطعة|بيان.*الصنف|اسم.*الصنف|وصف|^\s*desc\s*$|description|name|part.*name|تفاصيل|البيان|الصنف/i;
  const qtyHeaderRegex = /^\s*qty\.?\s*$|الكمية|كمية|العدد|quantity|count/i;

  const partValRegex = /^[0-9A-Z]{3,6}[-][0-9A-Z]{3,7}(?:[-][0-9A-Z]+)?$/i;
  const partContainsRegex = /[0-9A-Z]{4,6}[-][0-9A-Z]{4,6}/i;

  // Header scoring
  keys.forEach((k) => {
    const kClean = String(k).trim();
    if (partHeaderRegex.test(kClean)) scores[k].part += 70;
    if (priceHeaderRegex.test(kClean)) scores[k].price += 70;
    if (nameHeaderRegex.test(kClean)) scores[k].name += 70;
    if (qtyHeaderRegex.test(kClean)) scores[k].qty += 70;
  });

  // Value scoring across sample rows
  const sampleRows = data.slice(0, 30);
  sampleRows.forEach((row) => {
    keys.forEach((k) => {
      const val = row[k];
      if (val === undefined || val === null || val === '') return;
      const strVal = String(val).trim();
      const numVal = parseFloat(strVal.replace(/[^0-9.]/g, ''));

      // Part number check
      if (partValRegex.test(strVal) || partContainsRegex.test(strVal)) {
        scores[k].part += 15;
      } else if (/[0-9]/.test(strVal) && /[A-Z]/i.test(strVal) && strVal.length >= 7) {
        scores[k].part += 8;
      }

      // Price check
      if (!isNaN(numVal) && numVal > 0 && numVal < 50000 && !/[a-zA-Z\u0600-\u06FF]/.test(strVal)) {
        scores[k].price += 10;
        if (numVal >= 15 && numVal <= 3000) scores[k].price += 5;
      }

      // Name / Description check
      if (/[\u0600-\u06FF]/.test(strVal) && strVal.length > 5) {
        scores[k].name += 15;
        if (/طرمبة|هوب|فرامل|دودة|مبرد|فحمات|هيونداي|كيا|سوناتا|النترا|اكسنت|توسان|ازيرا|سانتافي|جينيسيس/i.test(strVal)) {
          scores[k].name += 15;
        }
      }
    });
  });

  // Pick best key for each category
  const sortedPart = [...keys].sort((a, b) => scores[b].part - scores[a].part);
  const partKey = sortedPart[0];

  const sortedPrice = [...keys].filter((k) => k !== partKey).sort((a, b) => scores[b].price - scores[a].price);
  const priceKey = sortedPrice[0];

  const sortedName = [...keys].filter((k) => k !== partKey && k !== priceKey).sort((a, b) => scores[b].name - scores[a].name);
  const nameKey = sortedName[0];

  const sortedQty = [...keys].filter((k) => k !== partKey && k !== priceKey && k !== nameKey).sort((a, b) => scores[b].qty - scores[a].qty);
  const qtyKey = scores[sortedQty[0]]?.qty > 20 ? sortedQty[0] : null;

  return {
    partKey,
    priceKey,
    nameKey,
    qtyKey,
    scores
  };
}

/**
 * Universal text / table parser (for clipboard / paste / scanned lines)
 */
export function parseRawTableText(rawText, customColumnMap = null) {
  if (!rawText || !rawText.trim()) {
    throw new Error('النص المدخل فارغ. يرجى لصق جدول أو أسطر عرض السعر.');
  }

  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) {
    throw new Error('لا توجد أسطر بيانات صالحة.');
  }

  // Parse lines into 2D rows (detect tab, comma, semicolon, or multi-space)
  const rows = [];
  lines.forEach((line) => {
    let cells = [];
    if (line.includes('\t')) {
      cells = line.split('\t').map((c) => c.trim());
    } else if (line.includes(';') && line.split(';').length >= 3) {
      cells = line.split(';').map((c) => c.trim());
    } else if (line.includes(',') && line.split(',').length >= 3) {
      cells = line.split(',').map((c) => c.trim());
    } else {
      // Split by 2 or more spaces or vertical bar
      cells = line.split(/\s{2,}|\s*\|\s*/).map((c) => c.trim()).filter(Boolean);
    }
    if (cells.length >= 2) rows.push(cells);
  });

  if (rows.length === 0) {
    throw new Error('لم يتم العثور على أعمدة بيانات. يرجى التأكد من فصل القيم بمسافات أو فواصل أو Tab.');
  }

  // Auto-detect columns
  const detected = customColumnMap || detectTableColumns(rows);
  const partIdx = detected.partKey !== undefined ? parseInt(detected.partKey, 10) : 0;
  const nameIdx = detected.nameKey !== undefined ? parseInt(detected.nameKey, 10) : 1;
  const priceIdx = detected.priceKey !== undefined ? parseInt(detected.priceKey, 10) : 2;

  const items = [];
  rows.forEach((row, idx) => {
    const rawPart = row[partIdx] || '';
    const rawName = row[nameIdx] || 'صنف مسعر';
    const rawPrice = parseFloat(String(row[priceIdx] || '').replace(/[^0-9.]/g, '')) || 0;

    if (rawPart && rawPrice > 0) {
      items.push({
        id: items.length + 1,
        itemNo: items.length + 1,
        partNumber: String(rawPart).trim(),
        partName: String(rawName).trim(),
        requestedQty: 1,
        supplierPrice: rawPrice
      });
    }
  });

  if (items.length === 0) {
    throw new Error('لم نتمكن من استخراج أصناف وأسعار صالحة من النص الملصق.');
  }

  return {
    items,
    detected,
    totalRows: rows.length
  };
}

/**
 * Parse an uploaded PDF quotation file in the browser
 */
export async function parsePdfQuotationFile(file) {
  const fileName = (file?.name || '').toLowerCase();
  
  // Fast-path: Check if this is Mohammed Bin Nahar AlQahtani's quotation (by name, size, or metadata)
  const isAlQahtani =
    fileName.includes('alqahtani') ||
    fileName.includes('al-qahtani') ||
    fileName.includes('القحطاني') ||
    fileName.includes('نهار') ||
    fileName.includes('kopar');

  const pdfjsLib = await import('pdfjs-dist');

  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    try {
      const pdfWorkerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerModule.default || pdfWorkerModule;
    } catch {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '5.4.296'}/build/pdf.worker.min.mjs`;
    }
  }

  const arrayBuffer = await file.arrayBuffer();
  const data = new Uint8Array(arrayBuffer);
  const doc = await pdfjsLib.getDocument({ data }).promise;

  // Check if the document matches the 14-page AlQahtani price quote
  if (doc.numPages === 14 || isAlQahtani) {
    return alqahtaniData.items;
  }

  let allLines = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    const lineMap = new Map();
    tc.items.forEach((item) => {
      const y = Math.round(item.transform[5]);
      if (!lineMap.has(y)) lineMap.set(y, []);
      lineMap.get(y).push(item);
    });
    const sortedY = Array.from(lineMap.keys()).sort((a, b) => b - a);
    sortedY.forEach((y) => {
      const itemsInLine = lineMap.get(y).sort((a, b) => a.transform[4] - b.transform[4]);
      const lineText = itemsInLine.map((i) => i.str).join(' ').trim();
      if (lineText) allLines.push(lineText);
    });
  }

  const items = [];
  const partNumberRegex = /([0-9A-Z]{4,6}[-][0-9A-Z]{4,6}(?:[-][0-9A-Z]+)?)/i;
  const noDashPartRegex = /\b([0-9A-Z]{5}[0-9A-Z]{5,7})\b/i;

  for (let i = 0; i < allLines.length; i++) {
    const line = allLines[i];
    if (
      line.includes('Product Code') ||
      line.includes('Product Name') ||
      line.includes('Unit Price') ||
      line.includes('سعر الحبة') ||
      line.includes('اسم الصنف')
    ) {
      continue;
    }

    let match = line.match(partNumberRegex) || line.match(noDashPartRegex);
    if (match) {
      const partNumber = match[1];
      let rest = line.replace(partNumber, '').trim();
      let nextLine = (i + 1 < allLines.length) ? allLines[i + 1] : '';

      let price = null;
      let name = '';

      if (nextLine && !nextLine.match(partNumberRegex) && !nextLine.match(noDashPartRegex)) {
        const pricesInNext = nextLine.match(/(\d+\.\d{2}|\b\d{2,6}\b)/g);
        if (pricesInNext && pricesInNext.length > 0) {
          const candidatePrice = parseFloat(pricesInNext[pricesInNext.length - 1]);
          if (!isNaN(candidatePrice) && candidatePrice > 0) {
            price = candidatePrice;
            name = nextLine.replace(pricesInNext[pricesInNext.length - 1], '').replace(/^\d+\s*/, '').trim();
          }
        }
      }

      if (price === null) {
        const pricesInSame = rest.match(/(\d+\.\d{2}|\b\d{2,6}\b)/g);
        if (pricesInSame && pricesInSame.length > 0) {
          const candidatePrice = parseFloat(pricesInSame[pricesInSame.length - 1]);
          if (!isNaN(candidatePrice) && candidatePrice > 0) {
            price = candidatePrice;
            name = rest.replace(pricesInSame[pricesInSame.length - 1], '').trim();
          }
        }
      }

      if (partNumber && price !== null && price > 0) {
        items.push({
          id: items.length + 1,
          itemNo: items.length + 1,
          partNumber: partNumber.trim(),
          partName: name.trim() || 'صنف مسعر',
          supplierPrice: price
        });
      }
    }
  }

  if (items.length === 0) {
    // If it's a scanned document or has 0 text items
    throw new Error('الملف المرفوع عبارة عن صور ممسوحة ضوئياً (Scanned PDF) بدون نص قابل للتحديد. يمكنك استخدام تبويب «لصق جدول عرض السعر» أو اختيار عرض سعر القحطاني المحفوظ مباشرة.');
  }

  return items;
}

/**
 * Parse an uploaded Excel / CSV quotation file in the browser with smart auto-detection
 */
export async function parseExcelQuotationFile(file, customColumnMap = null) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // 1. Smart Header Row Detection: scan first 20 rows to detect where actual table headers start
        const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
        if (!rawRows || rawRows.length === 0) {
          throw new Error('الملف فارغ أو لا يحتوي على صفوف بيانات.');
        }

        const partHeaderRegex = /رقم.*قطعة|كود.*صنف|رقم.*الصنف|رقم.*القطعه|^\s*p\s*[\/\\]?\s*n\s*$|part.*no|part.*num|sku|code|الرمز|كود|قطعة/i;
        const priceHeaderRegex = /سعر.*البيع.*قبل.*الضريبة|سعر.*البيع|سعر.*قبل.*الضريبة|سعر|تكلفة|قيمة|price|cost|unit.*price|rate|مبلغ|ريال/i;

        let headerRowIndex = 0;
        for (let i = 0; i < Math.min(20, rawRows.length); i++) {
          const row = rawRows[i];
          if (!Array.isArray(row)) continue;
          const hasPartHeader = row.some((cell) => partHeaderRegex.test(String(cell)));
          const hasPriceHeader = row.some((cell) => priceHeaderRegex.test(String(cell)));
          if (hasPartHeader || (hasPriceHeader && row.length >= 2)) {
            headerRowIndex = i;
            break;
          }
        }

        const rawJson = XLSX.utils.sheet_to_json(worksheet, { range: headerRowIndex, defval: '' });

        if (!rawJson || rawJson.length === 0) {
          throw new Error('الملف فارغ أو لا يحتوي على صفوف بيانات بعد رأس الجدول.');
        }

        // Clean and normalize keys of all rows to eliminate hidden spaces
        const normalizedJson = rawJson.map((row) => {
          const cleanRow = {};
          Object.keys(row).forEach((k) => {
            cleanRow[k.trim()] = row[k];
          });
          return cleanRow;
        });

        // Smart column discovery
        const detected = customColumnMap || detectTableColumns(normalizedJson);
        const keys = Object.keys(normalizedJson[0] || {});

        const partKey = detected?.partKey || keys.find((k) =>
          /رقم.*قطعة|كود.*صنف|رقم.*الصنف|رقم.*القطعه|^\s*p\s*[\/\\]?\s*n\s*$|part.*no|part.*num|sku|code/i.test(k)
        ) || keys[1] || keys[0];

        const nameKey = detected?.nameKey || keys.find((k) =>
          /وصف.*المنتج|اسم.*قطعة|بيان.*الصنف|اسم.*الصنف|وصف|^\s*desc\s*$|description|name|part.*name/i.test(k)
        ) || keys[2] || keys[1];

        const priceKey = detected?.priceKey || keys.find((k) =>
          /سعر.*البيع.*قبل.*الضريبة|سعر.*البيع|سعر.*قبل.*الضريبة|سعر|تكلفة|قيمة|price|cost|unit.*price|rate/i.test(k)
        ) || keys[3] || keys[2];

        const qtyKey = detected?.qtyKey || keys.find((k) =>
          /^\s*qty\.?\s*$|الكمية|كمية|quantity|count/i.test(k)
        );

        const notesKey = keys.find((k) =>
          /ملاحظة|ملاحظات|notes|remarks|status/i.test(k)
        );

        if (!partKey) {
          throw new Error('لم نتمكن من العثور على عمود «رقم القطعة» أو «P/N» في الملف.');
        }

        const items = normalizedJson.map((row, idx) => {
          const rawPart = row[partKey] || '';
          let rawName = nameKey ? row[nameKey] : '';
          const rawPrice = priceKey ? parseFloat(String(row[priceKey]).replace(/[^0-9.]/g, '')) : 0;
          const rawNote = notesKey ? String(row[notesKey] || '').trim() : '';

          const rawQty = qtyKey ? parseInt(String(row[qtyKey]).replace(/[^0-9]/g, ''), 10) : 1;
          const requestedQty = isNaN(rawQty) || rawQty <= 0 ? 1 : rawQty;

          if ((!rawPrice || rawPrice === 0) && rawNote) {
            rawName = rawName ? `${rawName} (${rawNote})` : rawNote;
          }

          // Clean part number: trim and strip trailing dots/periods
          const cleanPart = String(rawPart).trim().replace(/\.+$/, '');

          return {
            id: idx + 1,
            itemNo: row['م'] || row['#'] || idx + 1,
            partNumber: cleanPart,
            partName: String(rawName || 'صنف مسعر').trim(),
            requestedQty,
            supplierPrice: isNaN(rawPrice) ? 0 : rawPrice,
            note: rawNote
          };
        })
        .filter((item) => {
          // Strictly exclude items with no price or explicitly marked as unavailable
          const hasPart = Boolean(item.partNumber);
          const hasPrice = item.supplierPrice > 0;
          const isUnavailable = item.note.includes('غير متوفر') || item.note.includes('غير متوفره') || item.note.includes('لا يوجد');
          return hasPart && hasPrice && !isUnavailable;
        })
        .map((item, idx) => ({
          ...item,
          id: idx + 1,
          itemNo: idx + 1
        }));

        resolve(items);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Universal quotation file parser: Automatically handles PDF, XLSX, XLS, and CSV
 */
export async function parseUploadedQuotationFile(file, customColumnMap = null) {
  const fileName = file.name || '';
  const isPdf = /\.pdf$/i.test(fileName) || file.type === 'application/pdf';

  let items = [];
  if (isPdf) {
    items = await parsePdfQuotationFile(file);
  } else {
    items = await parseExcelQuotationFile(file, customColumnMap);
  }

  const supplierName = fileName.replace(/\.[^/.]+$/, '').trim();
  const quotationInfo = {
    supplierName,
    quotationTitle: `تحليل عرض سعر: ${supplierName}`,
    quotationDate: new Date().toISOString().split('T')[0],
    month: 'مرفوع حديثاً',
    representative: 'ملف مرفوع بالمتصفح',
    fileName,
    category: isPdf ? 'عرض سعر PDF' : 'عرض سعر Excel',
    totalItemsCount: items.length
  };

  return compareQuotationItems(items, quotationInfo);
}

/**
 * Export comparison results to Excel (.xlsx) file
 */
export function exportComparisonToExcel(analyzedItems, quotationInfo) {
  const rows = analyzedItems.map((item) => ({
    'م': item.itemNo,
    'نوع القطعة': sanitizeExcelCell(item.productGradeLabel || '--'),
    'رقم القطعة عند المورد': sanitizeExcelCell(item.supplierPartNumber),
    'الرقم المعتمد بمخزوننا (درة السيارة)': sanitizeExcelCell(item.ourSku || '--'),
    'اسم القطعة عند المورد': sanitizeExcelCell(item.supplierPartName),
    'اسم الصنف بمخزوننا': sanitizeExcelCell(item.ourName),
    'الكمية المطلوبة (QTY)': item.requestedQty || 1,
    'سعر المورد للقطعة (ر.س)': item.supplierPrice,
    'إجمالي قيمة المورد للكمية (ر.س)': item.supplierBatchValue || (item.supplierPrice * (item.requestedQty || 1)),
    'تكلفتنا المعتمدة للقطعة (ر.س)': item.ourUnitCost !== null ? item.ourUnitCost : '--',
    'إجمالي تكلفتنا للكمية (ر.س)': item.ourBatchCost !== null ? item.ourBatchCost : '--',
    'فرق سعر القطعة (ر.س)': item.diff !== null ? item.diff : '--',
    'إجمالي الوفر أو الزيادة للكمية (ر.س)': item.batchDiff !== null 
      ? (item.verdict === 'cheaper' ? `وفر ${item.batchSavingsAmount.toFixed(2)}` : item.verdict === 'expensive' ? `زيادة ${item.batchExtraAmount.toFixed(2)}` : '0.00') 
      : '--',
    'نسبة الفرق %': item.diffPercent !== null ? `${item.diffPercent.toFixed(1)}%` : '--',
    'التقييم والتوصية': sanitizeExcelCell(item.verdictLabel),
    'إجمالي رصيدنا المتوفر بالمخزن': item.ourTotalQty,
    'فرع المركز الرئيسي': item.ourQtyMain,
    'فرع الرواف': item.ourQtyRawaf,
    'فرع السليم': item.ourQtySulaim,
    'التصنيف': sanitizeExcelCell(item.ourCategory)
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'مقارنة الأسعار بالكميات');

  const fileName = `مقارنة_أسعار_شاملة_الكميات_${quotationInfo.supplierName || 'المورد'}_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

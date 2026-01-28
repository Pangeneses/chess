const validator = require('validator');
const { getCode } = require('country-list');

/**
 * Address validation with automatic country name normalization.
 */
function validateAndNormalizeAddress(addressLine, regionCode, postalCode) {
  const line = addressLine ? validator.trim(addressLine) : '';
  let region = regionCode ? validator.trim(regionCode.toUpperCase()) : '';
  const post = postalCode ? validator.trim(postalCode) : '';

  // 🌎 Convert full country names to ISO2 codes
  const isoGuess = getCode(region);
  if (isoGuess) {
    region = isoGuess.toUpperCase();
  }

  if (!line && !post) {
    return { addressLine: '', regionCode: region, postalCode: '' };
  }

  if (line && !validator.isLength(line, { min: 3, max: 200 })) {
    throw new Error('Address line must be between 3 and 200 characters.');
  }

  if (region && !validator.isISO31661Alpha2(region)) {
    throw new Error(`Invalid region code: "${region}". Must be ISO-3166-1 alpha-2 (e.g., CA, US).`);
  }

  if (post && !validator.isPostalCode(post, 'any')) {
    throw new Error(`Postal code "${post}" is not in a valid format.`);
  }

  return {
    addressLine: line,
    regionCode: region,
    postalCode: post,
  };
}

module.exports = { validateAndNormalizeAddress };

// countries.js - country calling codes for the phone field.
// Each entry: iso code, name, flag, dial code (digits only), the allowed
// length of the local number (without the dial code), an example local
// number, and the time zones used to guess the visitor's country.
// UAE and the Gulf come first because the classes are in the UAE.

const COUNTRIES = [
  { iso: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', dial: '971', min: 9, max: 9, example: '501234567', zones: ['Asia/Dubai'] },
  { iso: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', dial: '966', min: 9, max: 9, example: '512345678', zones: ['Asia/Riyadh'] },
  { iso: 'QA', name: 'Qatar', flag: '🇶🇦', dial: '974', min: 8, max: 8, example: '33123456', zones: ['Asia/Qatar'] },
  { iso: 'KW', name: 'Kuwait', flag: '🇰🇼', dial: '965', min: 8, max: 8, example: '50012345', zones: ['Asia/Kuwait'] },
  { iso: 'BH', name: 'Bahrain', flag: '🇧🇭', dial: '973', min: 8, max: 8, example: '36001234', zones: ['Asia/Bahrain'] },
  { iso: 'OM', name: 'Oman', flag: '🇴🇲', dial: '968', min: 8, max: 8, example: '92123456', zones: ['Asia/Muscat'] },
  { iso: 'GB', name: 'United Kingdom', flag: '🇬🇧', dial: '44', min: 10, max: 10, example: '7400123456', zones: ['Europe/London'] },
  { iso: 'US', name: 'United States / Canada', flag: '🇺🇸', dial: '1', min: 10, max: 10, example: '2015550123', zones: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Toronto', 'America/Vancouver'] },
  { iso: 'IN', name: 'India', flag: '🇮🇳', dial: '91', min: 10, max: 10, example: '9812345678', zones: ['Asia/Kolkata', 'Asia/Calcutta'] },
  { iso: 'PK', name: 'Pakistan', flag: '🇵🇰', dial: '92', min: 10, max: 10, example: '3012345678', zones: ['Asia/Karachi'] },
  { iso: 'PH', name: 'Philippines', flag: '🇵🇭', dial: '63', min: 10, max: 10, example: '9051234567', zones: ['Asia/Manila'] },
  { iso: 'BD', name: 'Bangladesh', flag: '🇧🇩', dial: '880', min: 10, max: 10, example: '1812345678', zones: ['Asia/Dhaka'] },
  { iso: 'LK', name: 'Sri Lanka', flag: '🇱🇰', dial: '94', min: 9, max: 9, example: '712345678', zones: ['Asia/Colombo'] },
  { iso: 'NP', name: 'Nepal', flag: '🇳🇵', dial: '977', min: 10, max: 10, example: '9841234567', zones: ['Asia/Kathmandu'] },
  { iso: 'EG', name: 'Egypt', flag: '🇪🇬', dial: '20', min: 10, max: 10, example: '1001234567', zones: ['Africa/Cairo'] },
  { iso: 'JO', name: 'Jordan', flag: '🇯🇴', dial: '962', min: 9, max: 9, example: '790123456', zones: ['Asia/Amman'] },
  { iso: 'LB', name: 'Lebanon', flag: '🇱🇧', dial: '961', min: 7, max: 8, example: '71123456', zones: ['Asia/Beirut'] },
  { iso: 'IR', name: 'Iran', flag: '🇮🇷', dial: '98', min: 10, max: 10, example: '9123456789', zones: ['Asia/Tehran'] },
  { iso: 'TR', name: 'Türkiye', flag: '🇹🇷', dial: '90', min: 10, max: 10, example: '5012345678', zones: ['Europe/Istanbul'] },
  { iso: 'RU', name: 'Russia', flag: '🇷🇺', dial: '7', min: 10, max: 10, example: '9123456789', zones: ['Europe/Moscow'] },
  { iso: 'UZ', name: 'Uzbekistan', flag: '🇺🇿', dial: '998', min: 9, max: 9, example: '912345678', zones: ['Asia/Tashkent', 'Asia/Samarkand'] },
  { iso: 'CN', name: 'China', flag: '🇨🇳', dial: '86', min: 11, max: 11, example: '13123456789', zones: ['Asia/Shanghai'] },
  { iso: 'FR', name: 'France', flag: '🇫🇷', dial: '33', min: 9, max: 9, example: '612345678', zones: ['Europe/Paris'] },
  { iso: 'DE', name: 'Germany', flag: '🇩🇪', dial: '49', min: 10, max: 11, example: '15123456789', zones: ['Europe/Berlin'] },
  { iso: 'IT', name: 'Italy', flag: '🇮🇹', dial: '39', min: 9, max: 10, example: '3123456789', zones: ['Europe/Rome'] },
  { iso: 'ES', name: 'Spain', flag: '🇪🇸', dial: '34', min: 9, max: 9, example: '612345678', zones: ['Europe/Madrid'] },
  { iso: 'NG', name: 'Nigeria', flag: '🇳🇬', dial: '234', min: 10, max: 10, example: '8021234567', zones: ['Africa/Lagos'] },
  { iso: 'ZA', name: 'South Africa', flag: '🇿🇦', dial: '27', min: 9, max: 9, example: '711234567', zones: ['Africa/Johannesburg'] },
  { iso: 'AU', name: 'Australia', flag: '🇦🇺', dial: '61', min: 9, max: 9, example: '412345678', zones: ['Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane', 'Australia/Perth'] }
]

// Guess the visitor's country from their device time zone. Falls back to the UAE.
function guessCountry() {
  let zone = ''
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  } catch (e) {
    zone = ''
  }
  const match = COUNTRIES.find((c) => c.zones.includes(zone))
  return match ? match.iso : 'AE'
}

// If a typed number starts with + or 00 and a dial code, find that country.
// Longer dial codes are tried first, so +971 is not read as +97...
function countryFromTyped(digits) {
  const sorted = COUNTRIES.slice().sort((a, b) => b.dial.length - a.dial.length)
  return sorted.find((c) => digits.startsWith(c.dial)) || null
}


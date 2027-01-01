/**
 * Leximo closed-test signup mailer.
 * Deploy as a Google Apps Script web app from the Ansgards Games account.
 */
const LEXIMO_SIGNUP = Object.freeze({
  ownerEmail: 'ansgardsgames@gmail.com',
  formUrlFr: 'https://nehaliel.github.io/leximo-privacy/testeurs.html',
  formUrlEn: 'https://nehaliel.github.io/leximo-privacy/testers.html',
  duplicateWindowSeconds: 900,
  emailLanguages: Object.freeze({
    'af': 'Afrikaans',
    'sq': 'Shqip',
    'am': 'አማርኛ',
    'ar': 'العربية',
    'hy': 'Հայերեն',
    'az': 'Azərbaycan dili',
    'eu': 'Euskara',
    'bn': 'বাংলা',
    'bs': 'Bosanski',
    'bg': 'Български',
    'my': 'မြန်မာဘာသာ',
    'ca': 'Català',
    'zh-Hans': '简体中文',
    'zh-Hant': '繁體中文',
    'hr': 'Hrvatski',
    'cs': 'Čeština',
    'da': 'Dansk',
    'nl': 'Nederlands',
    'en': 'English',
    'et': 'Eesti',
    'fi': 'Suomi',
    'fr': 'Français',
    'gl': 'Galego',
    'ka': 'ქართული',
    'de': 'Deutsch',
    'el': 'Ελληνικά',
    'he': 'עברית',
    'hi': 'हिन्दी',
    'hu': 'Magyar',
    'is': 'Íslenska',
    'id': 'Bahasa Indonesia',
    'ga': 'Gaeilge',
    'it': 'Italiano',
    'ja': '日本語',
    'kk': 'Қазақ тілі',
    'km': 'ភាសាខ្មែរ',
    'ko': '한국어',
    'lv': 'Latviešu',
    'lt': 'Lietuvių',
    'mk': 'Македонски',
    'ms': 'Bahasa Melayu',
    'mt': 'Malti',
    'mn': 'Монгол',
    'ne': 'नेपाली',
    'no': 'Norsk',
    'fa': 'فارسی',
    'pl': 'Polski',
    'pt-PT': 'Português (Portugal)',
    'pt-BR': 'Português (Brasil)',
    'pa': 'ਪੰਜਾਬੀ',
    'ro': 'Română',
    'ru': 'Русский',
    'sr': 'Српски',
    'si': 'සිංහල',
    'sk': 'Slovenčina',
    'sl': 'Slovenščina',
    'es': 'Español',
    'sw': 'Kiswahili',
    'sv': 'Svenska',
    'fil': 'Filipino',
    'ta': 'தமிழ்',
    'te': 'తెలుగు',
    'th': 'ไทย',
    'tr': 'Türkçe',
    'uk': 'Українська',
    'ur': 'اردو',
    'uz': 'O‘zbek',
    'vi': 'Tiếng Việt',
    'cy': 'Cymraeg',
    'yi': 'ייִדיש',
  }),
});

function doGet() {
  return HtmlService.createHtmlOutput(
    '<!doctype html><html lang="fr"><meta charset="utf-8">' +
    '<title>Leximo</title><body>Le formulaire Leximo est prêt.</body></html>'
  );
}

function doPost(event) {
  const parameters = (event && event.parameter) || {};
  const pageLanguage = parameters.page_language === 'en' ? 'en' : 'fr';
  const emailLanguage = getEmailLanguage_(parameters.language, parameters.language_other);

  // Ignore automated submissions without notifying the mailbox.
  if (String(parameters._honey || '').trim()) {
    return resultPage_(true, pageLanguage);
  }

  const email = String(parameters.email || '').trim().toLowerCase();
  if (!emailLanguage || !isValidEmail_(email) || parameters.android_device !== 'yes' || parameters.consent !== 'yes') {
    return resultPage_(false, pageLanguage);
  }

  const cache = CacheService.getScriptCache();
  const duplicateKey = 'signup:' + sha256Hex_(email);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return resultPage_(false, pageLanguage);
  }

  try {
    if (cache.get(duplicateKey)) {
      return resultPage_(true, pageLanguage);
    }

    if (MailApp.getRemainingDailyQuota() < 1) {
      throw new Error('No email quota remains today.');
    }

    const subject = pageLanguage === 'en'
      ? 'Leximo — new Android tester request'
      : 'Leximo — nouvelle demande de testeur Android';
    const body = pageLanguage === 'en'
      ? [
          'A new request to join the Leximo closed test was submitted.',
          '',
          'Google Play email: ' + email,
          'Preferred language for the reply: ' + emailLanguage.label + ' (' + emailLanguage.code + ')',
          'Android device available: yes',
          'Consent: yes',
          '',
          'Reply to this email to contact the applicant.',
        ].join('\n')
      : [
          'Une nouvelle demande pour le test fermé de Leximo a été envoyée.',
          '',
          'E-mail Google Play : ' + email,
          'Langue préférée pour la réponse : ' + emailLanguage.label + ' (' + emailLanguage.code + ')',
          'Appareil Android disponible : oui',
          'Consentement : oui',
          '',
          'Réponds directement à cet e-mail pour contacter la personne.',
        ].join('\n');

    MailApp.sendEmail({
      to: LEXIMO_SIGNUP.ownerEmail,
      subject: subject,
      body: body,
      replyTo: email,
      name: 'Leximo — test fermé',
    });
    cache.put(duplicateKey, 'sent', LEXIMO_SIGNUP.duplicateWindowSeconds);
    return resultPage_(true, pageLanguage);
  } catch (error) {
    console.error('Leximo signup email failed: ' + error);
    return resultPage_(false, pageLanguage);
  } finally {
    lock.releaseLock();
  }
}

function getEmailLanguage_(code, customLabel) {
  const normalizedCode = String(code || '').trim();
  if (normalizedCode === 'other') {
    const label = String(customLabel || '').replace(/[\\r\\n\\t]/g, ' ').trim().slice(0, 80);
    return label ? { code: 'other', label: label } : null;
  }
  const label = LEXIMO_SIGNUP.emailLanguages[normalizedCode];
  return label ? { code: normalizedCode, label: label } : null;
}

function isValidEmail_(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sha256Hex_(value) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    value,
    Utilities.Charset.UTF_8,
  );
  return bytes.map(function (byte) {
    return ('0' + ((byte + 256) % 256).toString(16)).slice(-2);
  }).join('');
}

function resultPage_(success, language) {
  const isEnglish = language === 'en';
  const title = success
    ? (isEnglish ? 'Request received' : 'Demande reçue')
    : (isEnglish ? 'Sending failed' : 'Envoi impossible');
  const message = success
    ? (isEnglish
      ? 'Your request was sent to Ansgards Games. We will email you when the Leximo test is available.'
      : 'Ta demande a été envoyée à Ansgards Games. Nous t’écrirons quand le test Leximo sera disponible.')
    : (isEnglish
      ? 'Your request could not be sent. Please try again or email us directly.'
      : 'Ta demande n’a pas pu être envoyée. Réessaie ou écris-nous directement.');
  const backLabel = isEnglish ? 'Back to the signup form' : 'Retour au formulaire';
  const contactLabel = isEnglish ? 'Contact Ansgards Games' : 'Contacter Ansgards Games';
  const formUrl = isEnglish ? LEXIMO_SIGNUP.formUrlEn : LEXIMO_SIGNUP.formUrlFr;
  const escapedTitle = escapeHtml_(title);
  const escapedMessage = escapeHtml_(message);

  return HtmlService.createHtmlOutput(
    '<!doctype html><html lang="' + (isEnglish ? 'en' : 'fr') + '"><head>' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="theme-color" content="#101114"><title>' + escapedTitle + ' — Leximo</title>' +
    '<style>body{margin:0;padding:28px 18px;background:#101114;color:#f4f4f5;' +
    'font:16px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif}main{max-width:620px;' +
    'margin:12vh auto 0;padding:24px;border:1px solid #3a3b42;border-radius:14px;' +
    'background:#191b20}h1{color:#f0b47e;font-size:clamp(1.7rem,5vw,2.3rem)}' +
    'p{color:#d2d3d8}a{color:#f0b47e;margin-right:18px}</style></head><body><main>' +
    '<div style="font-weight:800;letter-spacing:.18em;color:#f0b47e">LEXIMO · ANSGARDS GAMES</div>' +
    '<h1>' + escapedTitle + '</h1><p>' + escapedMessage + '</p>' +
    '<p><a href="' + formUrl + '">' + backLabel + '</a>' +
    (success ? '' : '<a href="mailto:ansgardsgames@gmail.com">' + contactLabel + '</a>') +
    '</p></main></body></html>'
  );
}

function escapeHtml_(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


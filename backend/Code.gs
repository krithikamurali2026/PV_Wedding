/**
 * Royal South Indian Wedding — Free Serverless Backend (Google Apps Script)
 * -------------------------------------------------------------------------
 * Deploy as Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * Script Properties required (Project Settings -> Script Properties):
 *   - PUBLIC_FOLDER_ID   : Drive folder ID for public album photos/videos
 *   - PRIVATE_FOLDER_ID  : Drive folder ID for private family-only drops
 *   - WISHES_FOLDER_ID   : Drive folder ID for video & voice wishes
 *   - SHEET_ID           : Google Sheet ID
 *   - FAMILY_PIN         : 4-digit secret PIN for viewing private folder
 *
 * Sheet tabs auto-created on first run:
 *   Uploads, Wishes, RSVP, Trivia, Feedback, Hearts
 */

const TABS = {
  UPLOADS: 'Uploads',
  WISHES: 'Wishes',
  RSVP: 'RSVP',
  TRIVIA: 'Trivia',
  FEEDBACK: 'Feedback',
  HEARTS: 'Hearts',
  GUESTS: 'Guests',
  LOG: 'Log',
};

/**
 * Structured JSON event logger writing one row per event into the `Log` sheet tab.
 */
function logEvent(type, data) {
  try {
    const ss = getSpreadsheet();
    let sh = ss.getSheetByName(TABS.LOG);
    if (!sh) {
      sh = ss.insertSheet(TABS.LOG);
      sh.appendRow(['timestamp', 'type', 'payload']);
      sh.setFrozenRows(1);
    }
    sh.appendRow([new Date().toISOString(), sanitizeText(type, 64), JSON.stringify(data || {}).slice(0, 8000)]);
  } catch (err) {
    // Logging must never break primary request handling
  }
}

/**
 * Daily time-driven backup: exports every sheet tab to a single JSON file in Drive folder `Wedding_Backups`.
 * Set up in Apps Script -> Triggers -> Add Trigger -> backupAllTabsToDrive -> Time-driven -> Day timer.
 */
function backupAllTabsToDrive() {
  const ss = getSpreadsheet();
  const payload = { exportedAt: new Date().toISOString(), tabs: {} };
  Object.keys(TABS).forEach((k) => {
    const name = TABS[k];
    const sh = ss.getSheetByName(name);
    if (sh) payload.tabs[name] = sheetToObjects(sh);
  });

  const folders = DriveApp.getFoldersByName('Wedding_Backups');
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('Wedding_Backups');
  const dateStamp = new Date().toISOString().slice(0, 10);
  const file = folder.createFile('wedding-backup-' + dateStamp + '.json', JSON.stringify(payload, null, 2), 'application/json');
  logEvent('backup', { fileId: file.getId(), name: file.getName() });
  return file.getId();
}

const MAX_FILE_BYTES = 100 * 1024 * 1024; // 100MB cap
const ALLOWED_MIME_PREFIXES = ['image/', 'video/', 'audio/'];
const RATE_LIMIT_WINDOW_SEC = 10;
const RATE_LIMIT_MAX_PER_WINDOW = 12;

function getProps() {
  const p = PropertiesService.getScriptProperties();
  return {
    publicFolderId: p.getProperty('PUBLIC_FOLDER_ID') || '',
    privateFolderId: p.getProperty('PRIVATE_FOLDER_ID') || '',
    wishesFolderId: p.getProperty('WISHES_FOLDER_ID') || '',
    sheetId: p.getProperty('SHEET_ID') || '',
    familyPin: String(p.getProperty('FAMILY_PIN') || '').trim(),
  };
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function sanitizeText(val, maxLen) {
  if (val === undefined || val === null) return '';
  let s = String(val).trim();
  // Prevent formula injection in Google Sheets
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (maxLen && s.length > maxLen) s = s.slice(0, maxLen);
  return s;
}

function checkRateLimit(deviceId) {
  if (!deviceId) return true;
  const cache = CacheService.getScriptCache();
  const key = 'rl_' + String(deviceId).slice(0, 40);
  const count = Number(cache.get(key) || '0');
  if (count >= RATE_LIMIT_MAX_PER_WINDOW) return false;
  cache.put(key, String(count + 1), RATE_LIMIT_WINDOW_SEC);
  return true;
}

function getSpreadsheet() {
  const { sheetId } = getProps();
  if (!sheetId) throw new Error('Missing SHEET_ID in Script Properties.');
  const ss = SpreadsheetApp.openById(sheetId);
  ensureTabs(ss);
  return ss;
}

function ensureTabs(ss) {
  const headers = {
    [TABS.UPLOADS]: ['id', 'timestamp', 'name', 'caption', 'eventTag', 'visibility', 'fileId', 'mimeType', 'width', 'height', 'hearts', 'deviceId'],
    [TABS.WISHES]: ['id', 'timestamp', 'name', 'type', 'text', 'color', 'sticker', 'avatarJson', 'mediaFileId', 'mimeType', 'deviceId'],
    [TABS.RSVP]: ['id', 'timestamp', 'name', 'team', 'city', 'lat', 'lng', 'guests', 'attending', 'foodNote', 'checkedIn', 'deviceId'],
    [TABS.TRIVIA]: ['id', 'timestamp', 'name', 'score', 'total', 'team', 'deviceId'],
    [TABS.FEEDBACK]: ['id', 'timestamp', 'name', 'rating', 'moment', 'deviceId'],
    [TABS.HEARTS]: ['id', 'timestamp', 'photoId', 'deviceId'],
    [TABS.GUESTS]: ['accountId', 'name', 'contact', 'pinHash', 'team', 'gender', 'themeAccent', 'profileJson', 'createdAt', 'lastLoginAt'],
    [TABS.LOG]: ['timestamp', 'type', 'payload'],
  };
  Object.keys(headers).forEach((name) => {
    if (!ss.getSheetByName(name)) {
      const sh = ss.insertSheet(name);
      sh.appendRow(headers[name]);
      sh.setFrozenRows(1);
    }
  });
}

function sheetToObjects(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const head = values[0];
  return values.slice(1).map((row) => {
    const obj = {};
    head.forEach((h, i) => { obj[h] = row[i]; });
    return obj;
  });
}

function driveThumb(fileId, size) {
  return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w' + (size || 1200);
}

function drivePreview(fileId) {
  return 'https://drive.google.com/file/d/' + encodeURIComponent(fileId) + '/preview';
}

function driveDownload(fileId) {
  return 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(fileId);
}

/** GET endpoints */
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'ping';
    const ss = getSpreadsheet();

    if (action === 'ping') {
      return jsonOut({ ok: true, service: 'wedding-backend', timestamp: new Date().toISOString() });
    }

    if (action === 'listPublicPhotos') {
      const rows = sheetToObjects(ss.getSheetByName(TABS.UPLOADS))
        .filter((r) => String(r.visibility) === 'public' && r.fileId)
        .reverse()
        .map((r) => ({
          id: r.id,
          timestamp: r.timestamp,
          name: r.name,
          caption: r.caption,
          eventTag: r.eventTag || 'candid',
          fileId: r.fileId,
          mimeType: r.mimeType || 'image/jpeg',
          width: Number(r.width) || 4,
          height: Number(r.height) || 3,
          hearts: Number(r.hearts) || 0,
          thumbUrl: driveThumb(r.fileId, 1000),
          fullUrl: driveThumb(r.fileId, 2000),
          previewUrl: drivePreview(r.fileId),
          downloadUrl: driveDownload(r.fileId),
        }));
      return jsonOut({ ok: true, photos: rows });
    }

    if (action === 'getTopPhotos') {
      const limit = Math.min(30, Number(e.parameter.limit) || 12);
      const rows = sheetToObjects(ss.getSheetByName(TABS.UPLOADS))
        .filter((r) => String(r.visibility) === 'public' && r.fileId && String(r.mimeType).startsWith('image/'))
        .sort((a, b) => (Number(b.hearts) || 0) - (Number(a.hearts) || 0))
        .slice(0, limit)
        .map((r) => ({
          id: r.id,
          name: r.name,
          caption: r.caption,
          eventTag: r.eventTag || 'candid',
          fileId: r.fileId,
          hearts: Number(r.hearts) || 0,
          thumbUrl: driveThumb(r.fileId, 1000),
          fullUrl: driveThumb(r.fileId, 1800),
        }));
      return jsonOut({ ok: true, photos: rows });
    }

    if (action === 'listWishes') {
      const rows = sheetToObjects(ss.getSheetByName(TABS.WISHES))
        .reverse()
        .map((r) => ({
          id: r.id,
          timestamp: r.timestamp,
          name: r.name,
          type: r.type || 'text',
          text: r.text,
          color: r.color || 'turmeric',
          sticker: r.sticker || 'jasmine',
          avatar: safeParseJson(r.avatarJson),
          mediaFileId: r.mediaFileId || '',
          mimeType: r.mimeType || '',
          mediaPreviewUrl: r.mediaFileId ? drivePreview(r.mediaFileId) : '',
          mediaDownloadUrl: r.mediaFileId ? driveDownload(r.mediaFileId) : '',
        }));
      return jsonOut({ ok: true, wishes: rows });
    }

    if (action === 'listRsvps') {
      const rows = sheetToObjects(ss.getSheetByName(TABS.RSVP)).map((r) => ({
        id: r.id,
        timestamp: r.timestamp,
        name: r.name,
        team: r.team || r.side || 'bride',
        city: r.city || '',
        lat: Number(r.lat) || 0,
        lng: Number(r.lng) || 0,
        guests: Number(r.guests) || 1,
        attending: r.attending || 'yes',
        foodNote: r.foodNote || r.note || '',
        checkedIn: String(r.checkedIn) === 'true' || r.checkedIn === true,
      }));
      return jsonOut({ ok: true, rsvps: rows });
    }

    if (action === 'listTrivia') {
      const rows = sheetToObjects(ss.getSheetByName(TABS.TRIVIA))
        .sort((a, b) => Number(b.score) - Number(a.score))
        .slice(0, 20)
        .map((r) => ({
          id: r.id,
          name: r.name,
          score: Number(r.score) || 0,
          total: Number(r.total) || 8,
          team: r.team || 'bride',
        }));
      return jsonOut({ ok: true, scores: rows });
    }

    if (action === 'getStats') {
      const uploads = sheetToObjects(ss.getSheetByName(TABS.UPLOADS)).filter((r) => r.visibility === 'public');
      const wishes = sheetToObjects(ss.getSheetByName(TABS.WISHES));
      const rsvps = sheetToObjects(ss.getSheetByName(TABS.RSVP));
      const cities = {};
      let totalGuests = 0;
      let checkedIn = 0;
      rsvps.forEach((r) => {
        if (r.city) cities[String(r.city).toLowerCase()] = true;
        if (r.attending !== 'no') totalGuests += Number(r.guests) || 1;
        if (String(r.checkedIn) === 'true' || r.checkedIn === true) checkedIn += Number(r.guests) || 1;
      });
      return jsonOut({
        ok: true,
        stats: {
          memories: uploads.length,
          wishes: wishes.length,
          cities: Object.keys(cities).length,
          guests: totalGuests,
          checkedIn,
        },
      });
    }

    if (action === 'findGuest') {
      const q = String(e.parameter.name || '').trim().toLowerCase();
      if (!q) return jsonOut({ ok: true, found: false });
      const rsvps = sheetToObjects(ss.getSheetByName(TABS.RSVP));
      const match = rsvps.find((r) => String(r.name || '').toLowerCase().includes(q));
      const uploadsCount = sheetToObjects(ss.getSheetByName(TABS.UPLOADS))
        .filter((u) => String(u.name || '').toLowerCase().includes(q)).length;
      if (!match && !uploadsCount) return jsonOut({ ok: true, found: false });
      return jsonOut({
        ok: true,
        found: true,
        guest: {
          name: match ? match.name : e.parameter.name,
          city: match ? match.city : '',
          team: match ? match.team : '',
          checkedIn: match ? (String(match.checkedIn) === 'true' || match.checkedIn === true) : false,
          uploads: uploadsCount,
        },
      });
    }

    if (action === 'findGuestAccount') {
      const q = String(e.parameter.query || e.parameter.contact || e.parameter.name || '').trim().toLowerCase();
      if (!q) return jsonOut({ ok: true, found: false });
      const pinCheck = String(e.parameter.pin || '').replace(/\D/g, '').slice(0, 4);
      const rows = sheetToObjects(ss.getSheetByName(TABS.GUESTS));
      const match = rows.find((r) => {
        const c = String(r.contact || '').trim().toLowerCase();
        const n = String(r.name || '').trim().toLowerCase();
        const id = String(r.accountId || '').trim().toLowerCase();
        return id === q || (c && c === q) || (n && n === q);
      });
      if (!match) return jsonOut({ ok: true, found: false });
      const storedPin = String(match.pinHash || '').replace(/\D/g, '').slice(0, 4);
      const hasPin = Boolean(storedPin);
      if (hasPin && pinCheck && pinCheck !== storedPin) {
        return jsonOut({ ok: true, found: true, requiresPin: true, pinInvalid: true, name: match.name });
      }
      if (hasPin && !pinCheck) {
        return jsonOut({ ok: true, found: true, requiresPin: true, name: match.name, team: match.team });
      }
      const profile = safeParseJson(match.profileJson) || {
        accountId: match.accountId,
        name: match.name,
        contact: match.contact,
        team: match.team || 'bride',
        gender: match.gender || '',
        themeAccent: match.themeAccent || 'maroon',
        createdAt: match.createdAt,
        lastLoginAt: match.lastLoginAt,
      };
      return jsonOut({ ok: true, found: true, requiresPin: false, profile });
    }

    return jsonOut({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err.message || err) });
  }
}

/** POST endpoints (JSON body sent as text/plain to avoid CORS preflight) */
function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    // Honeypot bot guard
    if (body.website || body._hp) {
      return jsonOut({ ok: true, ignored: true });
    }
    if (!checkRateLimit(body.deviceId)) {
      return jsonOut({ ok: false, error: 'Please wait a few seconds before trying again.' });
    }

    const action = body.action || '';
    const ss = getSpreadsheet();
    const props = getProps();

    if (action === 'submitRsvp') {
      const sh = ss.getSheetByName(TABS.RSVP);
      const nameClean = sanitizeText(body.name, 80);
      const teamClean = sanitizeText(body.team || body.side || 'bride', 20);
      const cityClean = sanitizeText(body.city, 80);
      const latNum = Number(body.lat) || 0;
      const lngNum = Number(body.lng) || 0;
      const guestsNum = Math.max(1, Math.min(20, Number(body.guests) || 1));
      const attendingClean = sanitizeText(body.attending || 'yes', 24);
      const foodClean = sanitizeText(body.foodNote || body.note, 200);
      const id = Utilities.getUuid();
      sh.appendRow([id, new Date().toISOString(), nameClean, teamClean, cityClean, latNum, lngNum, guestsNum, attendingClean, foodClean, 'false', sanitizeText(body.deviceId, 60)]);
      logEvent('rsvp', { id, team: teamClean, city: cityClean, guests: guestsNum, attending: attendingClean });
      return jsonOut({ ok: true, id, rsvpId: id });
    }

    if (action === 'checkIn') {
      const sh = ss.getSheetByName(TABS.RSVP);
      const values = sh.getDataRange().getValues();
      const head = values[0];
      const idCol = head.indexOf('id');
      const devCol = head.indexOf('deviceId');
      const ciCol = head.indexOf('checkedIn');
      let updated = false;
      for (let i = 1; i < values.length; i++) {
        if (
          (body.rsvpId && values[i][idCol] === body.rsvpId) ||
          (body.deviceId && values[i][devCol] === body.deviceId)
        ) {
          sh.getRange(i + 1, ciCol + 1).setValue('true');
          updated = true;
        }
      }
      return jsonOut({ ok: true, updated });
    }

    // Chunked upload start/append/complete
    if (action === 'uploadChunk') {
      const uploadId = sanitizeText(body.uploadId, 80);
      const chunkIndex = Number(body.chunkIndex);
      const totalChunks = Number(body.totalChunks);
      const mimeType = String(body.mimeType || 'image/jpeg');
      const isAllowed = ALLOWED_MIME_PREFIXES.some((p) => mimeType.startsWith(p));
      if (!isAllowed) return jsonOut({ ok: false, error: 'Unsupported file type.' });
      if (Number(body.totalSize) > MAX_FILE_BYTES) {
        return jsonOut({ ok: false, error: 'File exceeds 100MB limit.' });
      }

      const tempFolder = DriveApp.getFolderById(
        body.target === 'wishes'
          ? props.wishesFolderId
          : body.visibility === 'private'
            ? props.privateFolderId
            : props.publicFolderId
      );

      // Save each chunk temporarily in Drive app cache folder or directly decode if single chunk
      const b64 = String(body.chunkData || '').replace(/^data:[^;]+;base64,/, '');
      if (totalChunks === 1) {
        const bytes = Utilities.base64Decode(b64);
        const blob = Utilities.newBlob(bytes, mimeType, sanitizeText(body.fileName || 'memory.jpg', 120));
        const file = tempFolder.createFile(blob);
        return recordUploadedFile(ss, file, body);
      }

      // Multi-chunk assembly using temporary files
      const chunkFile = tempFolder.createFile(
        Utilities.newBlob(b64, 'text/plain', '_chunk_' + uploadId + '_' + chunkIndex)
      );
      if (chunkIndex < totalChunks - 1) {
        return jsonOut({ ok: true, chunkIndex, tempId: chunkFile.getId() });
      }

      // Final chunk: concatenate base64 chunks in order
      const chunkPrefix = '_chunk_' + uploadId + '_';
      const files = tempFolder.getFiles();
      const parts = [];
      while (files.hasNext()) {
        const f = files.next();
        const fn = f.getName();
        if (fn.indexOf(chunkPrefix) === 0) {
          parts.push({ idx: Number(fn.replace(chunkPrefix, '')), file: f });
        }
      }
      parts.sort((a, b) => a.idx - b.idx);
      let combined = '';
      parts.forEach((p) => {
        combined += p.file.getBlob().getDataAsString();
        p.file.setTrashed(true);
      });
      const bytes = Utilities.base64Decode(combined);
      const blob = Utilities.newBlob(bytes, mimeType, sanitizeText(body.fileName || 'memory.mp4', 120));
      const finalFile = tempFolder.createFile(blob);
      return recordUploadedFile(ss, finalFile, body);
    }

    if (action === 'submitWish') {
      const sh = ss.getSheetByName(TABS.WISHES);
      const id = Utilities.getUuid();
      const msgText = sanitizeText(body.message || body.text, 500);
      sh.appendRow([
        id,
        new Date().toISOString(),
        sanitizeText(body.name, 80),
        sanitizeText(body.type || 'text', 16),
        msgText,
        sanitizeText(body.color || 'turmeric', 24),
        sanitizeText(body.sticker || 'jasmine', 24),
        body.avatar ? JSON.stringify(body.avatar).slice(0, 2000) : '',
        sanitizeText(body.mediaFileId, 120),
        sanitizeText(body.mimeType, 60),
        sanitizeText(body.deviceId, 60),
      ]);
      logEvent('wish', { id, type: sanitizeText(body.type || 'text', 16) });
      return jsonOut({ ok: true, id });
    }

    if (action === 'heartPhoto') {
      const sh = ss.getSheetByName(TABS.UPLOADS);
      const values = sh.getDataRange().getValues();
      const head = values[0];
      const idCol = head.indexOf('id');
      const heartCol = head.indexOf('hearts');
      let nextHearts = 0;
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][idCol]) === String(body.photoId)) {
          nextHearts = (Number(values[i][heartCol]) || 0) + 1;
          sh.getRange(i + 1, heartCol + 1).setValue(nextHearts);
          break;
        }
      }
      ss.getSheetByName(TABS.HEARTS).appendRow([
        Utilities.getUuid(),
        new Date().toISOString(),
        sanitizeText(body.photoId, 80),
        sanitizeText(body.deviceId, 60),
      ]);
      return jsonOut({ ok: true, hearts: nextHearts });
    }

    if (action === 'verifyFamilyPin') {
      const pin = String(body.pin || '').trim();
      if (!props.familyPin || pin !== props.familyPin) {
        return jsonOut({ ok: false, error: 'Incorrect PIN.' });
      }
      const rows = sheetToObjects(ss.getSheetByName(TABS.UPLOADS))
        .filter((r) => String(r.visibility) === 'private' && r.fileId)
        .reverse()
        .map((r) => ({
          id: r.id,
          timestamp: r.timestamp,
          name: r.name,
          caption: r.caption,
          eventTag: r.eventTag || 'family',
          fileId: r.fileId,
          mimeType: r.mimeType || 'image/jpeg',
          thumbUrl: driveThumb(r.fileId, 1000),
          fullUrl: driveThumb(r.fileId, 1800),
          previewUrl: drivePreview(r.fileId),
          downloadUrl: driveDownload(r.fileId),
        }));
      return jsonOut({ ok: true, photos: rows });
    }

    if (action === 'getPhotoBase64') {
      const fileIds = Array.isArray(body.fileIds) ? body.fileIds.slice(0, 10) : [];
      const results = {};
      fileIds.forEach((fid) => {
        try {
          const file = DriveApp.getFileById(String(fid));
          const blob = file.getBlob();
          const b64 = Utilities.base64Encode(blob.getBytes());
          results[fid] = 'data:' + blob.getContentType() + ';base64,' + b64;
        } catch (err) {
          results[fid] = null;
        }
      });
      return jsonOut({ ok: true, images: results });
    }

    if (action === 'submitTrivia') {
      const sh = ss.getSheetByName(TABS.TRIVIA);
      sh.appendRow([
        Utilities.getUuid(),
        new Date().toISOString(),
        sanitizeText(body.name, 80),
        Math.max(0, Math.min(20, Number(body.score) || 0)),
        Math.max(1, Math.min(20, Number(body.total) || 8)),
        sanitizeText(body.team || 'bride', 16),
        sanitizeText(body.deviceId, 60),
      ]);
      return jsonOut({ ok: true });
    }

    if (action === 'submitFeedback') {
      const sh = ss.getSheetByName(TABS.FEEDBACK);
      sh.appendRow([
        Utilities.getUuid(),
        new Date().toISOString(),
        sanitizeText(body.name, 80),
        Math.max(1, Math.min(5, Number(body.rating) || 5)),
        sanitizeText(body.moment, 400),
        sanitizeText(body.deviceId, 60),
      ]);
      return jsonOut({ ok: true });
    }

    // Upsert guest login profile JSON into `Guests` tab so returning guests can sign in across devices
    if (action === 'saveGuestAccount') {
      const sh = ss.getSheetByName(TABS.GUESTS);
      const acctId = sanitizeText(body.accountId, 120);
      if (!acctId) return jsonOut({ ok: false, error: 'Missing accountId.' });
      const now = new Date().toISOString();
      const nameClean = sanitizeText(body.name, 80);
      const contactClean = sanitizeText(body.contact, 120);
      const pinClean = String(body.pin || '').replace(/\D/g, '').slice(0, 4);
      const teamClean = sanitizeText(body.team || 'bride', 20);
      const genderClean = sanitizeText(body.gender || '', 12);
      const themeClean = sanitizeText(body.themeAccent || 'maroon', 20);
      const safeProfile = Object.assign({}, body.profile || {}, {
        accountId: acctId,
        name: nameClean,
        contact: contactClean,
        team: teamClean,
        gender: genderClean,
        themeAccent: themeClean,
        lastLoginAt: now,
      });
      if (safeProfile.selfieData && safeProfile.selfieData.length > 25000) {
        delete safeProfile.selfieData;
      }
      const jsonStr = JSON.stringify(safeProfile).slice(0, 45000);

      const lock = LockService.getScriptLock();
      lock.waitLock(8000);
      try {
        const values = sh.getDataRange().getValues();
        let rowIdx = -1;
        for (let i = 1; i < values.length; i++) {
          if (String(values[i][0]) === acctId) { rowIdx = i + 1; break; }
        }
        if (rowIdx > 0) {
          const existingCreated = values[rowIdx - 1][8] || now;
          const existingPin = pinClean || String(values[rowIdx - 1][3] || '');
          sh.getRange(rowIdx, 1, 1, 10).setValues([[
            acctId, nameClean, contactClean, existingPin, teamClean, genderClean, themeClean, jsonStr, existingCreated, now,
          ]]);
        } else {
          sh.appendRow([
            acctId, nameClean, contactClean, pinClean, teamClean, genderClean, themeClean, jsonStr, now, now,
          ]);
        }
      } finally {
        lock.releaseLock();
      }
      return jsonOut({ ok: true, accountId: acctId });
    }

    return jsonOut({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err.message || err) });
  }
}

function recordUploadedFile(ss, file, body) {
  const fileId = file.getId();
  if (body.target === 'wishes') {
    return jsonOut({
      ok: true,
      fileId,
      previewUrl: drivePreview(fileId),
      downloadUrl: driveDownload(fileId),
    });
  }
  const sh = ss.getSheetByName(TABS.UPLOADS);
  const id = Utilities.getUuid();
  sh.appendRow([
    id,
    new Date().toISOString(),
    sanitizeText(body.name, 80),
    sanitizeText(body.caption, 200),
    sanitizeText(body.eventTag || 'candid', 32),
    body.visibility === 'private' ? 'private' : 'public',
    fileId,
    sanitizeText(body.mimeType || 'image/jpeg', 60),
    Number(body.width) || 4,
    Number(body.height) || 3,
    0,
    sanitizeText(body.deviceId, 60),
  ]);
  return jsonOut({
    ok: true,
    id,
    fileId,
    thumbUrl: driveThumb(fileId, 1000),
    fullUrl: driveThumb(fileId, 2000),
    previewUrl: drivePreview(fileId),
  });
}

function safeParseJson(str) {
  try {
    return str ? JSON.parse(str) : null;
  } catch (e) {
    return null;
  }
}

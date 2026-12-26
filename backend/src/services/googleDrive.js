import { google } from 'googleapis';
import { Readable } from 'stream';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localUploadsRoot = path.resolve(__dirname, '../../uploads');

let driveClient = null;

function isDriveConfigured() {
  const rootId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;
  const email = process.env.GOOGLE_DRIVE_CLIENT_EMAIL || process.env.FIREBASE_CLIENT_EMAIL;
  const key = process.env.GOOGLE_DRIVE_PRIVATE_KEY || process.env.FIREBASE_PRIVATE_KEY;
  return Boolean(rootId && email && key);
}

function getDriveClient() {
  if (driveClient) return driveClient;

  const clientEmail = process.env.GOOGLE_DRIVE_CLIENT_EMAIL || process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = (
    process.env.GOOGLE_DRIVE_PRIVATE_KEY ||
    process.env.FIREBASE_PRIVATE_KEY ||
    ''
  ).replace(/\\n/g, '\n');

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/drive'],
  });

  driveClient = google.drive({ version: 'v3', auth });
  return driveClient;
}

function sanitizeFolderName(name) {
  return String(name || 'general')
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '_');
}

async function findOrCreateFolder(drive, folderName, parentId) {
  const safeName = sanitizeFolderName(folderName);
  const query = [
    `name = '${safeName.replace(/'/g, "\\'")}'`,
    `mimeType = 'application/vnd.google-apps.folder'`,
    `'${parentId}' in parents`,
    `trashed = false`,
  ].join(' and ');

  const res = await drive.files.list({
    q: query,
    fields: 'files(id, name)',
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });

  if (res.data.files && res.data.files.length > 0) {
    return res.data.files[0].id;
  }

  const created = await drive.files.create({
    requestBody: {
      name: safeName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    },
    fields: 'id',
    supportsAllDrives: true,
  });

  return created.data.id;
}

/**
 * Resolves the target Google Drive folder hierarchy:
 * - Product images: <Root> / Products / <productIdOrSku>
 * - Customer order artwork: <Root> / Orders / <orderNumber>
 * - CMS banners: <Root> / Banners / <bannerId>
 */
function resolveCategoryFolder(folderType) {
  switch (folderType) {
    case 'product':
      return 'Products';
    case 'order':
      return 'Orders';
    case 'banner':
      return 'Banners';
    default:
      return 'General';
  }
}

export async function uploadBufferToDrive({
  buffer,
  filename,
  mimeType = 'image/png',
  folderType = 'product', // 'product' | 'order' | 'banner'
  entityId = 'general',   // Product ID/SKU or Order Number (e.g. CL-2026-4812)
  reqBaseUrl = 'http://localhost:4000',
}) {
  const categoryFolder = resolveCategoryFolder(folderType);
  const entityFolder = sanitizeFolderName(entityId);
  const safeFile = `${Date.now()}-${sanitizeFolderName(filename || 'image.png')}`;

  // If Google Drive env vars are not set yet, mirror the exact same folder structure locally under backend/uploads/
  if (!isDriveConfigured()) {
    const targetDir = path.join(localUploadsRoot, categoryFolder, entityFolder);
    fs.mkdirSync(targetDir, { recursive: true });
    const fullPath = path.join(targetDir, safeFile);
    fs.writeFileSync(fullPath, buffer);
    const url = `${reqBaseUrl}/uploads/${categoryFolder}/${entityFolder}/${safeFile}`;
    return {
      storage: 'local_mirror',
      url,
      webViewLink: url,
      folderPath: `${categoryFolder}/${entityFolder}`,
      fileId: null,
    };
  }

  const drive = getDriveClient();
  const rootFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;

  // 1. Ensure category folder exists (Products / Orders / Banners)
  const categoryFolderId = await findOrCreateFolder(drive, categoryFolder, rootFolderId);

  // 2. Ensure entity subfolder exists (<Product_ID> or <Order_Number>)
  const entityFolderId = await findOrCreateFolder(drive, entityFolder, categoryFolderId);

  // 3. Upload file stream directly into the entity folder
  const uploadRes = await drive.files.create({
    requestBody: {
      name: safeFile,
      parents: [entityFolderId],
    },
    media: {
      mimeType,
      body: Readable.from(buffer),
    },
    fields: 'id, name, webViewLink',
    supportsAllDrives: true,
  });

  const fileId = uploadRes.data.id;

  // 4. Make image readable so the React storefront can render it in <img> tags
  await drive.permissions.create({
    fileId,
    requestBody: {
      role: 'reader',
      type: 'anyone',
    },
    supportsAllDrives: true,
  });

  // Google Drive thumbnail endpoint renders reliably in <img> tags without legacy uc?export=view throttling
  const embedUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w1600`;

  return {
    storage: 'google_drive',
    fileId,
    url: embedUrl,
    webViewLink: uploadRes.data.webViewLink || `https://drive.google.com/file/d/${fileId}/view`,
    folderUrl: `https://drive.google.com/drive/folders/${entityFolderId}`,
    folderPath: `${categoryFolder}/${entityFolder}`,
  };
}

export async function uploadDataUrlToDrive({
  dataUrl,
  filename = 'customer-artwork.png',
  folderType = 'order',
  entityId,
  reqBaseUrl,
}) {
  const match = String(dataUrl || '').match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  const mimeType = match[1];
  const buffer = Buffer.from(match[2], 'base64');
  return uploadBufferToDrive({
    buffer,
    filename,
    mimeType,
    folderType,
    entityId,
    reqBaseUrl,
  });
}

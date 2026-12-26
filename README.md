# CLUB LENO — Firebase Firestore + Google Drive E-Commerce & Zero-Code CMS

Full-stack React.js + Node.js e-commerce storefront and zero-code Admin CMS powered by **Firebase Firestore** (database) and **Google Drive** (structured image & customer artwork storage).

## Google Drive Folder Structure (Automatic)

Once you share one root folder (e.g. `Club Leno Media`) with your Google Service Account, the backend automatically organizes every uploaded image:

```text
Club Leno Media/ (GOOGLE_DRIVE_ROOT_FOLDER_ID)
├── Products/
│   ├── CL-OVS-BLK-240/        # Product identification number (SKU / Product ID)
│   │   └── 1735201122-tee.png
│   └── CL-HDY-CHR-400/
│       └── 1735201455-hoodie.png
├── Orders/
│   ├── CL-2026-4812/          # Customer Order Number
│   │   └── 1735209911-customer-logo.png
│   └── CL-2026-4819/
└── Banners/
    └── hero-1/                # Desktop & Mobile homepage banners
```

> **Local Testing Bonus**: If `GOOGLE_DRIVE_ROOT_FOLDER_ID` is left blank during initial testing, the backend automatically mirrors this exact `Products/<SKU>/`, `Orders/<ORDER_NUMBER>/`, and `Banners/<ID>/` folder structure under `backend/uploads/`.

---

## Step-by-Step Setup

### 1. Set Up Firebase Firestore & Google Drive (5 Minutes)
1. Open [Firebase Console](https://console.firebase.google.com/) → create a project → enable **Firestore Database**.
2. Go to **Project Settings → Service Accounts → Generate new private key** (downloads a JSON file with `project_id`, `client_email`, `private_key`).
3. In [Google Cloud Console](https://console.cloud.google.com/) (same project), enable the **Google Drive API**.
4. In Google Drive, create a folder named **`Club Leno Media`**, click **Share**, and add your Service Account's `client_email` as **Editor**.
5. Copy the folder ID from the URL (`https://drive.google.com/drive/folders/<FOLDER_ID>`).

### 2. Configure & Run Backend (Terminal 1)
```bash
cd club-leno-firebase-gdrive/backend
cp .env.example .env
# Paste FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, and GOOGLE_DRIVE_ROOT_FOLDER_ID into .env
npm install
npm run seed
npm run dev
```

### 3. Run React Frontend (Terminal 2)
```bash
cd club-leno-firebase-gdrive/frontend
cp .env.example .env.local
npm install
npm run dev
```
Open `http://localhost:5173`. Click **Admin CMS** to sign in with your seeded Firestore RBAC accounts (password: `ClubLeno@123`):
- **Super Admin**: `admin@clubleno.in`
- **Content Editor**: `editor@clubleno.in`
- **Ops Staff**: `ops@clubleno.in`

# DermaAI — Skin Health Assistant

A full-stack starter application built with React, Django REST Framework and PostgreSQL.

## What works in this starter
- User registration and JWT login
- Editable skin profile (age, skin tone, skin type, location)
- Skin concern submissions with camera capture or image upload
- Saved assessment history
- Symptom-based safety flags and instant in-app alerts when an assessment is submitted (not a diagnosis)
- Emergency contact details saved in the user profile
- Progress history with calculated 3, 7, 14 and 30-day follow-up dates
- Before-and-after photo timeline using uploaded assessment photographs
- Nearby clinic and dermatologist search links
- Staff-only admin overview with aggregate counts and recent assessment metadata
- Live weather context using Open-Meteo (no API key required)
- Healthcare search links using OpenStreetMap search

## Medical and privacy notice
DermaAI is an educational health-information tool, not a diagnostic device or medical service. It does not diagnose skin conditions from photographs. The image is stored with the user's assessment but is not interpreted by a validated dermatology model. Seek a qualified healthcare professional for diagnosis. Sudden severe symptoms, breathing difficulty, facial/throat swelling, rapidly spreading redness with fever, or serious eye involvement require urgent medical care.

Health information and photographs are sensitive. This starter is for local development only. Before real-world deployment, implement a privacy impact assessment, POPIA-compliant notices and consent, secure object storage, retention/deletion policies, access auditing, HTTPS, backups, and a security review. Do not upload real patient data to a public demo.

## Requirements
- Python 3.11 or 3.12 recommended
- Node.js 20 LTS or newer
- PostgreSQL 15 or newer
- Visual Studio Code (optional)

## 1. Create the database
Open PostgreSQL (pgAdmin or psql) and run:

```sql
CREATE DATABASE dermaai_db;
CREATE USER dermaai_user WITH PASSWORD 'change_this_password';
GRANT ALL PRIVILEGES ON DATABASE dermaai_db TO dermaai_user;
```

For PostgreSQL 15+, also run while connected to `dermaai_db`:

```sql
GRANT ALL ON SCHEMA public TO dermaai_user;
```

## 2. Configure the backend
Open a terminal in `DermaAI/backend`:

Windows PowerShell:
```powershell
py -3.12 -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy ..\.env.example ..\.env
```

Edit the root `.env` file and set your PostgreSQL username and password.

Run migrations and start Django:
```powershell
python manage.py makemigrations accounts assessments
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API will run at http://127.0.0.1:8000/

If PowerShell blocks activation, run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

## 3. Configure the frontend
Open a second terminal in `DermaAI/frontend`:

```powershell
npm install
npm run dev
```

Open the URL printed by Vite, normally http://localhost:5173/

## 4. Run the application each time
Terminal 1:
```powershell
cd DermaAI/backend
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

Terminal 2:
```powershell
cd DermaAI/frontend
npm run dev
```

## New expanded-scope notes
- Add emergency contact information under My profile.
- Progress & follow-ups derives check-in dates from saved assessments; it is not a reminder delivery service.
- Before-and-after history displays submitted photos in date order; no automated visual comparison is performed.
- Admin dashboard requires a Django staff/superuser account. Create one with `python manage.py createsuperuser`.
- The symptom safety alert runs when an assessment is submitted. It is not continuous monitoring and cannot detect symptoms outside information the user enters.

## API endpoints
- `POST /api/auth/register/`
- `POST /api/auth/token/`
- `POST /api/auth/token/refresh/`
- `GET/PATCH /api/profile/`
- `GET/POST /api/assessments/`
- `GET /api/assessments/<id>/`
- `GET /api/weather/?latitude=-25.7479&longitude=28.2293`
- `GET /api/health/`

## Notes
- Weather comes from Open-Meteo and requires internet access.
- Healthcare search opens a map search; it does not verify provider credentials or availability.
- The current assessment service is transparent symptom-based rules, not a machine-learning model. Uploaded photographs are stored but are not analysed. Do not describe the current implementation as AI image recognition or a validated AI diagnosis. The 3/7/14/30-day follow-up dates are displayed in the app but do not trigger push/email notifications. The provider directory opens third-party map searches and does not verify credentials or availability.
- Uploaded images are stored under `backend/media/` during development. Keep media private in production.

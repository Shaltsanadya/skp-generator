# Panduan Deployment

## Langkah 1 – Siapkan file template

Salin 4 file `.docx` dari Google Drive ke folder `backend/templates/`:
- `SKP_General_TEMPLATE.docx`
- `SKP_Event_TEMPLATE.docx`
- `SKP_Listing_TEMPLATE.docx`
- `SKP_Rental_TEMPLATE.docx`

---

## Langkah 2 – Deploy Backend ke Render (gratis)

1. Push folder `backend/` ke GitHub
2. Buka https://render.com → **New > Web Service**
3. Hubungkan repo GitHub Anda
4. Isi konfigurasi:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Environment:** Python 3
5. Klik **Create Web Service**
6. Salin URL yang diberikan (contoh: `https://skp-api.onrender.com`)

---

## Langkah 3 – Deploy Frontend ke Vercel (gratis)

1. Push folder `frontend/` ke GitHub
2. Buka https://vercel.com → **New Project**
3. Import repo GitHub Anda
4. Tambahkan Environment Variable:
   - **Key:** `NEXT_PUBLIC_API_URL`
   - **Value:** URL backend Render dari langkah 2 (contoh: `https://skp-api.onrender.com`)
5. Klik **Deploy**

---

## Pengembangan Lokal

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local jika perlu
npm run dev
```

Buka http://localhost:3000

# Guía de Despliegue — Financiera Proempresa Perú

## Despliegue Local (Desarrollo)

### Paso 1 — Base de Datos (Supabase)

1. Crear un proyecto en [Supabase](https://supabase.com)
2. Copiar la `DATABASE_URL` y `DIRECT_URL` del dashboard de Supabase
3. En el **SQL Editor** de Supabase, ejecutar los scripts en orden:
   ```
   01_tables.sql
   02_constraints.sql
   03_seed_roles.sql
   04_seed_users.sql  (opcional, lo hace el seed de Node)
   07_views_reports.sql
   ```

### Paso 2 — Backend

```bash
cd backend-proempresa
npm install
cp .env.example .env
# Editar .env con las credenciales de Supabase
npx prisma generate
npx prisma db push
npm run seed     # Carga 500 clientes + 1000 cuentas + 300 créditos
npm run dev
```

Backend disponible en: `http://localhost:3001`  
Swagger en: `http://localhost:3001/api/v1/docs`

### Paso 3 — Frontend

```bash
cd frontend-proempresa
npm install
cp .env.example .env
# .env ya viene preconfigurado para localhost:3001
npm run dev
```

Frontend disponible en: `http://localhost:5173`

---

## Despliegue en Producción

### Opción A — Railway + Vercel

**Backend (Railway):**
1. Crear proyecto en [Railway](https://railway.app)
2. Conectar repositorio del backend
3. Configurar variables de entorno en Railway
4. Railway detecta `package.json` y usa `npm start`

**Frontend (Vercel):**
1. Crear proyecto en [Vercel](https://vercel.com)
2. Conectar repositorio del frontend
3. Build command: `npm run build`
4. Output directory: `dist`
5. Configurar `VITE_API_URL` → URL del backend en Railway

### Opción B — VPS (Ubuntu 22.04)

```bash
# 1. Instalar Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. Instalar PM2
npm install -g pm2

# 3. Backend
cd /var/www/backend-proempresa
npm install --production
npx prisma generate
npm run seed
pm2 start src/app.js --name proempresa-api
pm2 save
pm2 startup

# 4. Frontend
cd /var/www/frontend-proempresa
npm install
npm run build
# Servir dist/ con Nginx o similar

# 5. Nginx (reverse proxy)
# /etc/nginx/sites-available/proempresa
server {
    listen 80;
    server_name api.proempresa.com.pe;
    location / {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## Verificación Post-Despliegue

```bash
# 1. Health check
curl https://api.proempresa.com.pe/health

# 2. Login de prueba
curl -X POST https://api.proempresa.com.pe/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@proempresa.com.pe","password":"Proempresa2024!"}'

# 3. Verificar Swagger
open https://api.proempresa.com.pe/api/v1/docs
```

---

## Variables de Entorno — Checklist de Producción

| Variable | ¿Configurada? | Notas |
|----------|--------------|-------|
| DATABASE_URL | ☐ | URL de Supabase producción |
| JWT_SECRET | ☐ | Mínimo 64 caracteres aleatorios |
| REFRESH_TOKEN_SECRET | ☐ | Diferente al JWT_SECRET |
| ALLOWED_ORIGIN | ☐ | URL exacta del frontend |
| NODE_ENV | ☐ | `production` |
| BCRYPT_ROUNDS | ☐ | `12` (mínimo) |
| SMTP_USER | ☐ | Para notificaciones por email |
| SMTP_PASS | ☐ | App password, nunca la contraseña real |

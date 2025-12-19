# 🌐 Guía de Deploy en Vercel

Esta guía te llevará paso a paso por el deployment en Vercel.

---

## 📋 Pre-requisitos

- ✅ Código subido a GitHub
- ⏳ Cuenta en Vercel (si no tienes, ve a https://vercel.com y registrate con GitHub)

---

## 🚀 Paso 1: Importar Proyecto en Vercel

### 1.1 Acceder a Vercel

1. Ve a: **https://vercel.com**
2. Haz login (usa "Continue with GitHub" para conectar automáticamente)
3. Una vez dentro, verás tu dashboard

### 1.2 Importar el Proyecto

1. Clic en **"Add New..."** (botón en la esquina superior derecha)
2. Selecciona **"Project"**
3. Verás una lista de tus repositorios de GitHub
4. Busca **"vinculo-profundo"**
5. Clic en **"Import"** al lado del repositorio

### 1.3 Configurar Build Settings

Vercel detectará automáticamente que es un proyecto Next.js:

```
Framework Preset: Next.js
Root Directory: ./
Build Command: npm run build
Output Directory: .next
Install Command: npm install
```

**⚠️ NO HAGAS CLIC EN "DEPLOY" TODAVÍA**

---

## 🔑 Paso 2: Configurar Variables de Entorno

Antes de deployar, necesitas configurar las variables de entorno.

### 2.1 Generar NEXTAUTH_SECRET

**Opción A - Usar herramienta online:**
1. Ve a: https://generate-secret.vercel.app/32
2. Copia el valor generado

**Opción B - Línea de comandos:**
```bash
openssl rand -base64 32
```

### 2.2 Añadir Variables en Vercel

En la pantalla de configuración del proyecto, despliega la sección **"Environment Variables"**.

Por ahora, vamos a usar **valores dummy** para hacer el deploy inicial. Luego los actualizaremos con valores reales.

**Copia y pega estas variables una por una:**

#### ✅ NextAuth (reemplaza solo NEXTAUTH_SECRET con tu valor generado)

```
Variable: NEXTAUTH_SECRET
Value: [EL_VALOR_QUE_GENERASTE_ARRIBA]
```

```
Variable: NEXTAUTH_URL
Value: https://vinculo-profundo.vercel.app
```

**⚠️ Nota**: La URL de producción se actualizará automáticamente después del deploy

#### ⏳ Google OAuth (dummy por ahora)

```
Variable: GOOGLE_CLIENT_ID
Value: dummy-client-id
```

```
Variable: GOOGLE_CLIENT_SECRET
Value: dummy-client-secret
```

#### ⏳ Firebase (dummy por ahora)

```
Variable: FIREBASE_PROJECT_ID
Value: dummy-project
```

```
Variable: FIREBASE_CLIENT_EMAIL
Value: dummy@dummy.iam.gserviceaccount.com
```

```
Variable: FIREBASE_PRIVATE_KEY
Value: -----BEGIN PRIVATE KEY-----\ndummy\n-----END PRIVATE KEY-----\n
```

#### ⏳ Stripe (dummy por ahora)

```
Variable: STRIPE_SECRET_KEY
Value: sk_test_dummy
```

```
Variable: NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
Value: pk_test_dummy
```

```
Variable: NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID
Value: price_dummy
```

```
Variable: NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID
Value: price_dummy
```

```
Variable: STRIPE_PROFESSIONAL_PRODUCT_ID
Value: prod_dummy
```

```
Variable: STRIPE_EXPERT_PRODUCT_ID
Value: prod_dummy
```

```
Variable: STRIPE_WEBHOOK_SECRET
Value: whsec_dummy
```

---

## 🎯 Paso 3: Deploy Inicial

1. Verifica que todas las variables estén configuradas (18 variables en total)
2. Clic en **"Deploy"** (botón azul)
3. Espera 2-4 minutos mientras Vercel:
   - Instala dependencias
   - Construye el proyecto
   - Despliega a producción

### 3.1 Seguir el Progreso

Verás una pantalla con logs en tiempo real:

```
Installing dependencies...
Running "npm install"
Building application...
Running "npm run build"
Deploying...
```

### 3.2 Deploy Exitoso

Cuando termine, verás:

```
🎉 Congratulations!
Your project has been deployed
```

**Copia tu URL de producción** (algo como: `https://vinculo-profundo-abc123.vercel.app`)

---

## ✅ Checkpoint

En este punto deberías tener:

- ✅ Proyecto desplegado en Vercel
- ✅ URL de producción activa
- ⏳ Variables de entorno configuradas (con valores dummy)

**El sitio estará online pero la autenticación y pagos NO funcionarán** hasta que configuremos los servicios reales.

---

## 📋 Próximos Pasos

Ahora necesitamos configurar los servicios reales:

1. **Configurar Google OAuth** → Ver: `3-google-oauth-setup.md`
2. **Configurar Firebase** → Ver: `4-firebase-setup.md`
3. **Configurar Stripe** → Ver: `5-stripe-setup.md`
4. **Actualizar variables en Vercel** → Ver: `6-update-env-vars.md`
5. **Testing en producción** → Ver: `7-production-testing.md`

---

## 🆘 Troubleshooting

### Error: "Build failed"

**Síntoma**: El deploy falla con errores de TypeScript o lint

**Solución**:
1. Verifica localmente que el build funciona:
   ```bash
   npm run build
   ```
2. Si hay errores, corrígelos y haz push:
   ```bash
   git add .
   git commit -m "fix: resolve build errors"
   git push
   ```
3. Vercel automáticamente intentará deployar de nuevo

### Error: "Environment variables missing"

**Síntoma**: Advertencias sobre variables faltantes

**Solución**: Verifica que configuraste las 18 variables en el Paso 2.2

### No puedo encontrar mi repositorio

**Síntoma**: No veo "vinculo-profundo" en la lista de repos

**Solución**:
1. Verifica que subiste el código a GitHub
2. Actualiza la página de Vercel
3. Si usas una organización de GitHub, verifica los permisos de Vercel

---

## 🎓 Recursos

- **Documentación Vercel**: https://vercel.com/docs
- **Vercel + Next.js**: https://vercel.com/docs/frameworks/nextjs
- **Environment Variables**: https://vercel.com/docs/environment-variables

---

**¿Listo para continuar?** → Abre `3-google-oauth-setup.md`

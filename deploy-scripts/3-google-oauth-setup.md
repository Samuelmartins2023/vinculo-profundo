# 🔐 Configurar Google OAuth para Producción

Esta guía te ayudará a configurar Google OAuth para que la autenticación funcione en producción.

---

## 📋 Pre-requisitos

- ✅ Proyecto desplegado en Vercel
- ✅ URL de producción (ej: `https://vinculo-profundo-abc123.vercel.app`)
- ⏳ Proyecto en Google Cloud Console

---

## 🚀 Paso 1: Acceder a Google Cloud Console

1. Ve a: **https://console.cloud.google.com**
2. Inicia sesión con tu cuenta de Google
3. Si ya tienes un proyecto, selecciónalo
4. Si NO tienes un proyecto:
   - Clic en el selector de proyectos (arriba a la izquierda)
   - Clic en **"New Project"**
   - Name: `Vinculo Profundo`
   - Clic en **"Create"**
   - Espera 10-15 segundos a que se cree

---

## 🔑 Paso 2: Habilitar Google+ API

1. En el menú lateral (☰), ve a: **APIs & Services → Library**
2. En el buscador, escribe: `Google+ API`
3. Clic en **"Google+ API"**
4. Clic en **"Enable"**
5. Espera a que se habilite (10-15 segundos)

---

## 🎯 Paso 3: Configurar OAuth Consent Screen

1. En el menú lateral, ve a: **APIs & Services → OAuth consent screen**

### 3.1 User Type

- Selecciona **"External"**
- Clic en **"Create"**

### 3.2 App Information

Rellena el formulario:

```
App name: Vinculo Profundo
User support email: [tu email]
```

### 3.3 App Domain (opcional)

Puedes dejarlo vacío por ahora o rellenar:

```
Application home page: https://vinculo-profundo-abc123.vercel.app
```

(Reemplaza con tu URL real de Vercel)

### 3.4 Developer Contact Information

```
Email addresses: [tu email]
```

- Clic en **"Save and Continue"**

### 3.5 Scopes

- Clic en **"Add or Remove Scopes"**
- Busca y selecciona:
  - ✅ `.../auth/userinfo.email`
  - ✅ `.../auth/userinfo.profile`
  - ✅ `openid`
- Clic en **"Update"**
- Clic en **"Save and Continue"**

### 3.6 Test Users (opcional)

Por ahora puedes:
- Opción A: Dejarlo vacío y continuar
- Opción B: Añadir tu email como test user

Clic en **"Save and Continue"**

### 3.7 Summary

- Revisa la información
- Clic en **"Back to Dashboard"**

---

## 🔐 Paso 4: Crear OAuth 2.0 Credentials

1. En el menú lateral, ve a: **APIs & Services → Credentials**
2. Clic en **"Create Credentials"** (arriba)
3. Selecciona **"OAuth 2.0 Client ID"**

### 4.1 Configuración del Client ID

```
Application type: Web application
Name: Vinculo Profundo Production
```

### 4.2 Authorized JavaScript Origins

Clic en **"Add URI"** y añade:

```
https://vinculo-profundo-abc123.vercel.app
```

**⚠️ IMPORTANTE**: Reemplaza con tu URL REAL de Vercel (la que copiaste después del deploy)

### 4.3 Authorized Redirect URIs

Clic en **"Add URI"** y añade:

```
https://vinculo-profundo-abc123.vercel.app/api/auth/callback/google
```

**⚠️ IMPORTANTE**:
- Reemplaza con tu URL REAL de Vercel
- La ruta debe ser EXACTAMENTE `/api/auth/callback/google`

### 4.4 Crear

- Clic en **"Create"**
- Verás un popup con tus credenciales

### 4.5 Copiar Credenciales

**Copia y guarda en un lugar seguro:**

```
Client ID: [algo-como-123456.apps.googleusercontent.com]
Client Secret: [algo-como-GOCSPX-abcdef123456]
```

**⚠️ IMPORTANTE**: ¡No compartas estas credenciales! Son secretas.

---

## 📝 Paso 5: Guardar las Credenciales

Ahora tienes:

```
GOOGLE_CLIENT_ID=123456-abcdef.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnop
```

Necesitarás estos valores para actualizar Vercel en el siguiente paso.

---

## ✅ Checkpoint

En este punto deberías tener:

- ✅ Proyecto creado en Google Cloud
- ✅ Google+ API habilitada
- ✅ OAuth consent screen configurado
- ✅ OAuth 2.0 Client ID creado
- ✅ Redirect URI configurado
- ✅ Client ID y Secret copiados

---

## 📋 Próximo Paso

Ahora necesitas configurar Firebase:

→ **Abre**: `4-firebase-setup.md`

---

## 🐛 Troubleshooting

### Error: "Access blocked: This app's request is invalid"

**Causa**: El redirect URI no coincide exactamente

**Solución**:
1. Verifica que la URL en Google Cloud sea EXACTAMENTE:
   ```
   https://tu-url-vercel.vercel.app/api/auth/callback/google
   ```
2. NO incluyas espacios, barras adicionales, o parámetros
3. Debe usar `https://` (no `http://`)

### Error: "The redirect URI in the request does not match"

**Causa**: La URL de Vercel cambió o no actualizaste NEXTAUTH_URL

**Solución**:
1. Ve a tu proyecto en Vercel
2. Copia la URL actual (Settings → Domains)
3. Actualiza el redirect URI en Google Cloud
4. Actualiza NEXTAUTH_URL en Vercel (Settings → Environment Variables)

### No veo el botón "Create Credentials"

**Causa**: No completaste el OAuth consent screen

**Solución**: Vuelve al Paso 3 y completa el consent screen primero

### Error: "Google+ API not enabled"

**Causa**: No habilitaste la API

**Solución**: Vuelve al Paso 2

---

## 🎓 Recursos

- **Google Cloud Console**: https://console.cloud.google.com
- **OAuth 2.0 Documentation**: https://developers.google.com/identity/protocols/oauth2
- **NextAuth Google Provider**: https://next-auth.js.org/providers/google

---

**¿Listo?** → Continúa con `4-firebase-setup.md`

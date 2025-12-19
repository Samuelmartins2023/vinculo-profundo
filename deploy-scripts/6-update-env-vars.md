# 🔄 Actualizar Variables de Entorno en Vercel

Esta guía te ayudará a actualizar todas las variables de entorno con los valores reales y hacer redeploy.

---

## 📋 Pre-requisitos

- ✅ Valores de Google OAuth copiados
- ✅ Valores de Firebase copiados
- ✅ Valores de Stripe copiados
- ✅ Proyecto desplegado en Vercel

---

## 🔑 Paso 1: Acceder a Configuración de Vercel

1. Ve a: **https://vercel.com**
2. Inicia sesión
3. Selecciona tu proyecto: **vinculo-profundo**
4. Clic en **"Settings"** (en la barra superior)
5. En el menú lateral, clic en **"Environment Variables"**

---

## ✏️ Paso 2: Actualizar Variables de NextAuth

### 2.1 NEXTAUTH_URL

1. Busca la variable `NEXTAUTH_URL` en la lista
2. Clic en los 3 puntos **"⋮"** → **"Edit"**
3. Actualizar el valor con tu URL REAL de Vercel:

```
https://vinculo-profundo-abc123.vercel.app
```

**⚠️ IMPORTANTE**: Reemplaza con tu URL REAL (sin barra al final)

4. Clic en **"Save"**

### 2.2 NEXTAUTH_SECRET

Esta ya debería estar configurada, pero verifica:

1. Busca `NEXTAUTH_SECRET`
2. Debe tener un valor largo aleatorio (no "dummy")
3. Si dice "dummy", edítala y usa un valor de: https://generate-secret.vercel.app/32

---

## 🔐 Paso 3: Actualizar Variables de Google OAuth

### 3.1 GOOGLE_CLIENT_ID

1. Busca `GOOGLE_CLIENT_ID`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Client ID de Google (termina en `.apps.googleusercontent.com`)
4. Clic en **"Save"**

### 3.2 GOOGLE_CLIENT_SECRET

1. Busca `GOOGLE_CLIENT_SECRET`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Client Secret de Google (empieza con `GOCSPX-`)
4. Clic en **"Save"**

---

## 🔥 Paso 4: Actualizar Variables de Firebase

### 4.1 FIREBASE_PROJECT_ID

1. Busca `FIREBASE_PROJECT_ID`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Project ID de Firebase
4. Clic en **"Save"**

### 4.2 FIREBASE_CLIENT_EMAIL

1. Busca `FIREBASE_CLIENT_EMAIL`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Client Email (termina en `.iam.gserviceaccount.com`)
4. Clic en **"Save"**

### 4.3 FIREBASE_PRIVATE_KEY

**⚠️ ESTA ES LA MÁS IMPORTANTE - Sigue con cuidado:**

1. Busca `FIREBASE_PRIVATE_KEY`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Private Key EXACTAMENTE como está en el JSON

**IMPORTANTE**:
- DEBE incluir las comillas dobles al inicio y final
- DEBE mantener los `\n` (no reemplazar con saltos de línea reales)
- DEBE incluir `-----BEGIN PRIVATE KEY-----` y `-----END PRIVATE KEY-----`

**Formato correcto:**
```
"-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhk...[mucho texto]...xyz\n-----END PRIVATE KEY-----\n"
```

**Formato INCORRECTO** (no uses):
```
-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhk...
...
-----END PRIVATE KEY-----
```

4. Clic en **"Save"**

---

## 💳 Paso 5: Actualizar Variables de Stripe

### 5.1 STRIPE_SECRET_KEY

1. Busca `STRIPE_SECRET_KEY`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Secret Key (empieza con `sk_test_` o `sk_live_`)
4. Clic en **"Save"**

### 5.2 NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

1. Busca `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Publishable Key (empieza con `pk_test_` o `pk_live_`)
4. Clic en **"Save"**

### 5.3 STRIPE_PROFESSIONAL_PRODUCT_ID

1. Busca `STRIPE_PROFESSIONAL_PRODUCT_ID`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Product ID del plan Professional (empieza con `prod_`)
4. Clic en **"Save"**

### 5.4 STRIPE_EXPERT_PRODUCT_ID

1. Busca `STRIPE_EXPERT_PRODUCT_ID`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Product ID del plan Expert (empieza con `prod_`)
4. Clic en **"Save"**

### 5.5 NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID

1. Busca `NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Price ID del plan Professional (empieza con `price_`)
4. Clic en **"Save"**

### 5.6 NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID

1. Busca `NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Price ID del plan Expert (empieza con `price_`)
4. Clic en **"Save"**

### 5.7 STRIPE_WEBHOOK_SECRET

1. Busca `STRIPE_WEBHOOK_SECRET`
2. Clic en **"⋮"** → **"Edit"**
3. Pega tu Webhook Secret (empieza con `whsec_`)
4. Clic en **"Save"**

---

## ✅ Paso 6: Verificar Todas las Variables

Verifica que NO quede ninguna variable con valor "dummy":

**Checklist de variables (18 total):**

- ✅ NEXTAUTH_SECRET (valor aleatorio largo)
- ✅ NEXTAUTH_URL (tu URL de Vercel)
- ✅ GOOGLE_CLIENT_ID (termina en `.apps.googleusercontent.com`)
- ✅ GOOGLE_CLIENT_SECRET (empieza con `GOCSPX-`)
- ✅ FIREBASE_PROJECT_ID (tu project ID)
- ✅ FIREBASE_CLIENT_EMAIL (termina en `.iam.gserviceaccount.com`)
- ✅ FIREBASE_PRIVATE_KEY (con comillas y `\n`)
- ✅ STRIPE_SECRET_KEY (empieza con `sk_test_` o `sk_live_`)
- ✅ NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY (empieza con `pk_test_` o `pk_live_`)
- ✅ STRIPE_PROFESSIONAL_PRODUCT_ID (empieza con `prod_`)
- ✅ STRIPE_EXPERT_PRODUCT_ID (empieza con `prod_`)
- ✅ NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID (empieza con `price_`)
- ✅ NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID (empieza con `price_`)
- ✅ STRIPE_WEBHOOK_SECRET (empieza con `whsec_`)

---

## 🚀 Paso 7: Redeploy

Ahora que todas las variables están actualizadas, necesitas hacer redeploy para que los cambios tomen efecto.

### 7.1 Método 1: Desde UI de Vercel (Recomendado)

1. Ve a **"Deployments"** (en la barra superior)
2. Busca el último deployment (el primero en la lista)
3. Clic en los 3 puntos **"⋮"** → **"Redeploy"**
4. En el popup, clic en **"Redeploy"** de nuevo para confirmar
5. Espera 2-3 minutos mientras se redeploya

### 7.2 Método 2: Desde Git (Alternativo)

Si prefieres, puedes hacer un commit vacío para forzar redeploy:

```bash
cd /c/Users/samue/OneDrive/Escritorio/blog_web_html/vinculo-profundo
git commit --allow-empty -m "chore: trigger redeploy with updated env vars"
git push
```

Vercel automáticamente detectará el push y redeployará.

---

## ✅ Paso 8: Verificar Deployment

1. Espera a que termine el redeploy (2-3 minutos)
2. Cuando veas **"Ready"** con un check verde ✅
3. Clic en **"Visit"** para abrir tu sitio

---

## 🎉 ¡Deployment Completo!

Tu aplicación ahora está desplegada con:

- ✅ Todas las variables de entorno configuradas
- ✅ Google OAuth listo
- ✅ Firebase conectado
- ✅ Stripe configurado
- ✅ Webhooks listos

---

## 📋 Próximo Paso

Ahora necesitas probar que todo funciona correctamente en producción:

→ **Abre**: `7-production-testing.md`

---

## 🐛 Troubleshooting

### Error: "Missing environment variable"

**Causa**: Alguna variable no está configurada o tiene valor "dummy"

**Solución**:
1. Ve a Settings → Environment Variables
2. Busca variables con valor "dummy"
3. Actualízalas con valores reales
4. Redeploy

### Error: "Invalid credentials"

**Causa**: Alguna variable tiene formato incorrecto

**Solución**:

**Para GOOGLE_CLIENT_ID:**
- Debe terminar en `.apps.googleusercontent.com`

**Para FIREBASE_PRIVATE_KEY:**
- Debe tener comillas dobles al inicio y final
- Debe mantener `\n` (no saltos de línea reales)
- Prueba copiar DIRECTAMENTE del JSON sin modificar

**Para STRIPE keys:**
- Secret debe empezar con `sk_test_` o `sk_live_`
- Publishable debe empezar con `pk_test_` o `pk_live_`
- Price debe empezar con `price_`
- Product debe empezar con `prod_`
- Webhook debe empezar con `whsec_`

### Redeploy no arranca

**Causa**: Vercel está procesando

**Solución**:
1. Espera 1-2 minutos
2. Recarga la página
3. Si sigue sin arrancar, intenta el Método 2 (git push)

### Cambios no se reflejan

**Causa**: Necesitas hacer redeploy

**Solución**:
- Cambiar variables NO redeploya automáticamente
- DEBES hacer redeploy manual (Paso 7)

---

## 🎓 Recursos

- **Vercel Environment Variables**: https://vercel.com/docs/environment-variables
- **Vercel Deployments**: https://vercel.com/docs/deployments/overview

---

**¿Listo para probar?** → Continúa con `7-production-testing.md`

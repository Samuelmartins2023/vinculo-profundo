# 🚀 Guía de Deployment a Producción

## Preparación del Proyecto

### ✅ Checklist Pre-Deploy

- [x] Sistema de autenticación implementado (Google OAuth)
- [x] Base de datos Firestore configurada
- [x] Sistema de pagos Stripe implementado
- [x] Webhooks de Stripe configurados
- [x] Variables de entorno documentadas
- [x] Optimizaciones de Next.js aplicadas
- [x] Security headers configurados

---

## 🌐 Deploy a Vercel (Recomendado)

Vercel es la plataforma oficial de Next.js y ofrece la mejor experiencia para este proyecto.

### Paso 1: Preparar Repositorio Git

```bash
# Si no tienes git inicializado
git init
git add .
git commit -m "Initial commit - Vinculo Profundo ready for production"

# Crear repositorio en GitHub
# Ve a https://github.com/new

# Conectar y subir
git remote add origin https://github.com/TU_USUARIO/vinculo-profundo.git
git branch -M main
git push -u origin main
```

### Paso 2: Deploy en Vercel

1. **Ir a [vercel.com](https://vercel.com)**
2. **Sign up / Login** con GitHub
3. **Import Project**:
   - Seleccionar tu repositorio `vinculo-profundo`
   - Framework Preset: **Next.js** (detectado automáticamente)
4. **NO hacer deploy todavía** - primero configurar variables de entorno

### Paso 3: Configurar Variables de Entorno en Vercel

En el dashboard de Vercel, ve a **Settings → Environment Variables** y añade:

#### 🔐 NextAuth (Autenticación)
```
NEXTAUTH_SECRET=[generar con: openssl rand -base64 32]
NEXTAUTH_URL=https://tu-dominio.vercel.app
GOOGLE_CLIENT_ID=[de Google Cloud Console]
GOOGLE_CLIENT_SECRET=[de Google Cloud Console]
```

#### 🔥 Firebase (Base de datos)
```
FIREBASE_PROJECT_ID=[tu-project-id]
FIREBASE_CLIENT_EMAIL=[service-account-email]
FIREBASE_PRIVATE_KEY=[private-key del service account]
```

**IMPORTANTE**: Para `FIREBASE_PRIVATE_KEY`, el valor debe incluir los saltos de línea. En Vercel, pega el valor tal cual viene del JSON (con `\n`).

#### 💳 Stripe (Pagos)
```
STRIPE_SECRET_KEY=[sk_live_xxx de Stripe Dashboard]
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=[pk_live_xxx]
NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID=[price_xxx]
NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID=[price_xxx]
STRIPE_PROFESSIONAL_PRODUCT_ID=[prod_xxx]
STRIPE_EXPERT_PRODUCT_ID=[prod_xxx]
STRIPE_WEBHOOK_SECRET=[whsec_xxx - configurar después del deploy]
```

**NOTA**: Por ahora usa las claves de **Test Mode**. Cambiaremos a Live Mode después.

### Paso 4: Deploy Inicial

1. Clic en **Deploy**
2. Esperar 2-3 minutos
3. Recibirás URL tipo: `https://vinculo-profundo-xxx.vercel.app`

---

## 🔧 Configuración Post-Deploy

### 1. Configurar Google OAuth para Producción

En [Google Cloud Console](https://console.cloud.google.com):

1. **APIs & Services → Credentials**
2. Editar tu OAuth 2.0 Client
3. **Authorized redirect URIs**, añadir:
   ```
   https://tu-dominio.vercel.app/api/auth/callback/google
   ```
4. Guardar

### 2. Configurar Webhooks de Stripe en Producción

En [Stripe Dashboard](https://dashboard.stripe.com):

1. **Developers → Webhooks**
2. **Add endpoint**:
   - URL: `https://tu-dominio.vercel.app/api/webhooks/stripe`
   - Eventos a escuchar:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
3. Copiar el **Signing secret** (empieza con `whsec_`)
4. Ir a Vercel → Settings → Environment Variables
5. Añadir/actualizar `STRIPE_WEBHOOK_SECRET` con el nuevo valor
6. **Redeploy** el proyecto

### 3. Crear Productos en Stripe Producción

```bash
# Cambiar a modo Live en Stripe Dashboard
# Usar claves sk_live_ y pk_live_

# Ejecutar script de setup (con claves de producción en .env)
STRIPE_SECRET_KEY=sk_live_xxx npm run stripe:setup

# Actualizar price IDs en Vercel environment variables
```

### 4. Seed de Base de Datos (Primera vez)

```bash
# Local, con credenciales de producción
npm run db:seed
```

O crear las preguntas manualmente en Firestore console.

### 5. Configurar Dominio Personalizado (Opcional)

En Vercel:
1. **Settings → Domains**
2. **Add Domain**: `www.tudominio.com`
3. Configurar DNS según instrucciones:
   ```
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```
4. SSL se configura automáticamente

---

## 🔒 Security Checklist

### Headers de Seguridad
- [x] HSTS configurado
- [x] X-Frame-Options: SAMEORIGIN
- [x] X-Content-Type-Options: nosniff
- [x] Referrer-Policy configurado

### Variables de Entorno
- [ ] `NEXTAUTH_SECRET` es único y seguro (32+ caracteres)
- [ ] Claves de Stripe en modo **Live** (no Test)
- [ ] Firebase credentials son de Service Account
- [ ] Google OAuth redirect URIs correctos

### Firestore Rules (Importante)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users - solo el propietario puede leer/escribir
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Responses - solo el propietario
    match /responses/{responseId} {
      allow read, write: if request.auth != null
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.userId;
    }

    // Questions - solo lectura para usuarios autenticados
    match /questions/{questionId} {
      allow read: if request.auth != null;
      allow write: if false; // Solo admin via backend
    }

    // Subscriptions - solo lectura para el propietario
    match /subscriptions/{subId} {
      allow read: if request.auth != null
        && request.auth.uid == resource.data.userId;
      allow write: if false; // Solo Stripe webhooks
    }
  }
}
```

Aplicar en: Firebase Console → Firestore Database → Rules

---

## 🧪 Testing en Producción

### 1. Verificar Autenticación
- [ ] Login con Google funciona
- [ ] Redirección correcta después del login
- [ ] Session persiste después de refresh

### 2. Verificar Stripe
- [ ] Página `/pricing` carga correctamente
- [ ] Checkout redirige a Stripe
- [ ] Pago de prueba funciona (tarjeta: 4242 4242 4242 4242)
- [ ] Webhook actualiza usuario a premium
- [ ] Customer Portal accesible desde `/settings`

### 3. Verificar Funcionalidad
- [ ] Dashboard muestra preguntas
- [ ] Guardar respuestas funciona
- [ ] Estadísticas se actualizan
- [ ] Free tier tiene restricciones (1 reflexión/día, 3 preguntas)
- [ ] Premium tier no tiene restricciones

### 4. Performance
- [ ] Lighthouse score > 90
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3s
- [ ] No errores en Console

---

## 📊 Monitoreo y Analytics

### Vercel Analytics (Incluido gratis)
Vercel provee analytics automáticamente:
- Page views
- Unique visitors
- Web Vitals (Core Web Vitals)

### Recomendaciones adicionales:
1. **Google Analytics 4**: Para analytics detallados
2. **Sentry**: Para error tracking
3. **LogRocket**: Para session replay (opcional)

### Configurar Google Analytics (Opcional)

```bash
npm install @next/third-parties
```

En `src/app/layout.tsx`:
```typescript
import { GoogleAnalytics } from '@next/third-parties/google'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <GoogleAnalytics gaId="G-XXXXXXXXXX" />
      </body>
    </html>
  )
}
```

---

## 🔄 CI/CD con GitHub Actions

El archivo `.github/workflows/ci.yml` ya está configurado para:
- ✅ Lint en cada push
- ✅ TypeCheck en cada push
- ✅ Build verification en PRs

### Auto-Deploy
Vercel se conecta automáticamente con GitHub:
- **Push a `main`** → Deploy a producción
- **Push a otras branches** → Deploy preview
- **Pull Requests** → Deploy preview automático

---

## 🐛 Troubleshooting Común

### Error: "NEXTAUTH_URL is not defined"
**Solución**: Añadir en Vercel Environment Variables:
```
NEXTAUTH_URL=https://tu-dominio.vercel.app
```

### Error: Firebase "Invalid credentials"
**Solución**:
1. Verificar que `FIREBASE_PRIVATE_KEY` incluye `\n`
2. Asegurarse de que el formato es correcto:
   ```
   -----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n
   ```

### Error: Stripe webhook signature invalid
**Solución**:
1. Verificar que `STRIPE_WEBHOOK_SECRET` está configurado
2. Debe ser el signing secret del webhook de producción
3. Redeploy después de cambiar

### Build error: "Firebase not initialized"
**Solución**: Los errors durante build relacionados con Firebase son esperados si no hay variables de entorno en CI. Añadir secrets en GitHub Actions.

---

## 📈 Optimizaciones de Performance

### Bundle Size Optimization
```bash
# Analizar bundle
npm install @next/bundle-analyzer

# En next.config.mjs
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

# Ejecutar análisis
ANALYZE=true npm run build
```

### Image Optimization
- Usar `next/image` en todos los casos
- Formatos: AVIF → WebP → JPG (fallback automático)
- Lazy loading automático

### Code Splitting
- Ya configurado en `next.config.mjs`
- Vendor chunk separado
- Common chunk para código compartido

---

## ✅ Checklist Final Pre-Launch

### Configuración
- [ ] Variables de entorno en producción configuradas
- [ ] Google OAuth redirect URIs actualizados
- [ ] Stripe webhooks en producción configurados
- [ ] Productos Stripe creados en modo Live
- [ ] Firestore rules aplicadas
- [ ] Dominio personalizado configurado (opcional)

### Testing
- [ ] Auth funciona
- [ ] Stripe checkout funciona
- [ ] Webhooks recibidos correctamente
- [ ] Free tier restricciones funcionan
- [ ] Premium tier sin restricciones
- [ ] No errores en console
- [ ] Lighthouse score > 90

### Legal & Compliance
- [ ] Privacy Policy página creada
- [ ] Terms of Service página creada
- [ ] GDPR compliance (si aplica)
- [ ] Cookie consent (si usas cookies no esenciales)

### Marketing
- [ ] OG meta tags configurados
- [ ] Favicon configurado
- [ ] Twitter cards configurados
- [ ] sitemap.xml generado

---

## 🎉 Post-Launch

### Día 1
- Monitorear logs en Vercel
- Verificar webhooks en Stripe
- Revisar analytics

### Semana 1
- Recopilar feedback de usuarios
- Monitorear performance
- Revisar error rates

### Mensual
- Revisar Stripe analytics
- Optimizar queries de Firestore
- Actualizar dependencias

---

## 🆘 Soporte

Si encuentras problemas:

1. **Vercel Logs**: Settings → Deployments → View Function Logs
2. **Stripe Logs**: Dashboard → Developers → Logs
3. **Firebase Logs**: Console → Firestore → Usage

---

**¡Proyecto listo para producción!** 🚀

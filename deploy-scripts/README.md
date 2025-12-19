# 🚀 Guías de Deployment - Vínculo Profundo

Bienvenido al proceso de deployment de **Vínculo Profundo**. Esta carpeta contiene guías paso a paso para llevar tu aplicación desde el código local hasta producción completa en menos de 1 hora.

---

## 📚 Orden de las Guías

Sigue las guías en este orden exacto:

### 1. [Push to GitHub](./1-push-to-github.sh) 📦
**Script automatizado** para subir tu código a GitHub.

**Tiempo**: 5 minutos

**Ejecutar**:
```bash
cd /c/Users/samue/OneDrive/Escritorio/blog_web_html/vinculo-profundo
bash deploy-scripts/1-push-to-github.sh
```

**Qué hace**:
- ✅ Configura remote de GitHub
- ✅ Renombra branch a main
- ✅ Sube código a GitHub

---

### 2. [Vercel Setup Guide](./2-vercel-setup-guide.md) 🌐
**Guía completa** para deployar en Vercel con variables dummy.

**Tiempo**: 10-15 minutos

**Qué incluye**:
- ✅ Importar proyecto desde GitHub
- ✅ Configurar build settings
- ✅ Añadir variables de entorno (dummy)
- ✅ Deploy inicial
- ✅ Troubleshooting común

**Resultado**: Sitio online (sin funcionalidades todavía)

---

### 3. [Google OAuth Setup](./3-google-oauth-setup.md) 🔐
**Guía paso a paso** para configurar autenticación con Google.

**Tiempo**: 10-15 minutos

**Qué incluye**:
- ✅ Crear proyecto en Google Cloud Console
- ✅ Habilitar Google+ API
- ✅ Configurar OAuth consent screen
- ✅ Crear OAuth 2.0 credentials
- ✅ Configurar redirect URIs
- ✅ Obtener Client ID y Secret

**Resultado**: Autenticación lista para usar

---

### 4. [Firebase Setup](./4-firebase-setup.md) 🔥
**Guía detallada** para configurar base de datos Firestore.

**Tiempo**: 10-15 minutos

**Qué incluye**:
- ✅ Crear/usar proyecto Firebase
- ✅ Habilitar Firestore
- ✅ Crear Service Account
- ✅ Descargar y extraer credenciales
- ✅ Configurar reglas de seguridad
- ✅ Crear colecciones iniciales (opcional)

**Resultado**: Base de datos segura y conectada

---

### 5. [Stripe Setup](./5-stripe-setup.md) 💳
**Guía completa** para configurar sistema de pagos.

**Tiempo**: 15-20 minutos

**Qué incluye**:
- ✅ Obtener API keys (Test Mode)
- ✅ Crear productos (Professional y Expert)
- ✅ Crear precios (€4.99 y €9.99)
- ✅ Configurar webhook endpoint
- ✅ Obtener webhook secret
- ✅ Información sobre tarjetas de prueba

**Resultado**: Pagos funcionales en modo test

---

### 6. [Update Environment Variables](./6-update-env-vars.md) 🔄
**Guía sistemática** para actualizar todas las variables en Vercel.

**Tiempo**: 10-15 minutos

**Qué incluye**:
- ✅ Actualizar NextAuth variables
- ✅ Actualizar Google OAuth variables
- ✅ Actualizar Firebase variables (¡cuidado con PRIVATE_KEY!)
- ✅ Actualizar Stripe variables (7 en total)
- ✅ Verificar checklist completo (18 variables)
- ✅ Redeploy de la aplicación

**Resultado**: Todas las funcionalidades activas

---

### 7. [Production Testing](./7-production-testing.md) 🧪
**Checklist completo** para validar que todo funciona.

**Tiempo**: 15-20 minutos

**Qué incluye**:
- ✅ Test de acceso básico
- ✅ Test de autenticación
- ✅ Test de base de datos (lectura/escritura)
- ✅ Test de Stripe Checkout
- ✅ Test de webhooks
- ✅ Test de Customer Portal
- ✅ Verificación de consola (sin errores)
- ✅ Troubleshooting detallado

**Resultado**: App 100% funcional y validada

---

## ⏱️ Tiempo Total Estimado

- **Mínimo (siguiendo guías directamente)**: 60-75 minutos
- **Promedio (con troubleshooting menor)**: 90 minutos
- **Máximo (con troubleshooting mayor)**: 2 horas

---

## ✅ Pre-requisitos Generales

Antes de empezar, asegúrate de tener:

- [ ] **Git** instalado y configurado
- [ ] Cuenta en **GitHub** (gratis)
- [ ] Cuenta en **Vercel** (gratis)
- [ ] Cuenta en **Google Cloud Console** (gratis)
- [ ] Cuenta en **Firebase** (gratis)
- [ ] Cuenta en **Stripe** (gratis)
- [ ] **1 hora** de tiempo disponible

---

## 🎯 Resultado Final

Al completar todas las guías tendrás:

### Aplicación Desplegada
- ✅ URL pública en Vercel
- ✅ SSL/HTTPS automático
- ✅ CI/CD con GitHub Actions
- ✅ Optimizada para producción

### Funcionalidades Completas
- ✅ Autenticación con Google OAuth
- ✅ Base de datos Firestore operativa
- ✅ Pagos con Stripe (Test Mode)
- ✅ Webhooks configurados y funcionando
- ✅ Customer Portal para gestión de suscripciones

### Monitores y Dashboards
- ✅ Vercel Analytics (performance, visitantes)
- ✅ Stripe Dashboard (pagos, suscripciones)
- ✅ Firebase Console (usuarios, datos)
- ✅ Function logs en Vercel

---

## 📊 Estructura del Proyecto

```
vinculo-profundo/
├── deploy-scripts/              ← ESTÁS AQUÍ
│   ├── README.md               ← Este archivo
│   ├── 1-push-to-github.sh     ← Script para Git
│   ├── 2-vercel-setup-guide.md ← Guía Vercel
│   ├── 3-google-oauth-setup.md ← Guía Google
│   ├── 4-firebase-setup.md     ← Guía Firebase
│   ├── 5-stripe-setup.md       ← Guía Stripe
│   ├── 6-update-env-vars.md    ← Guía actualización
│   └── 7-production-testing.md ← Guía testing
├── src/                         ← Código de la app
├── .github/workflows/           ← CI/CD
├── DEPLOYMENT.md                ← Guía técnica completa
├── README.md                    ← Documentación del proyecto
└── ...
```

---

## 🆘 Ayuda y Soporte

### Durante el Proceso

Cada guía incluye:
- ✅ **Sección de Troubleshooting** al final
- ✅ **Checkpoints** para verificar progreso
- ✅ **Formato correcto** de cada variable
- ✅ **Enlaces a recursos oficiales**

### Errores Comunes

**1. Google OAuth: "Access blocked"**
→ Ver troubleshooting en guía 3

**2. Firebase: "Invalid private key"**
→ Ver formato correcto en guía 4

**3. Stripe: "Webhook error"**
→ Ver troubleshooting en guías 5 y 7

**4. Vercel: "Build failed"**
→ Ver troubleshooting en guía 2

### Recursos Adicionales

- **DEPLOYMENT.md**: Guía técnica más detallada
- **README.md**: Documentación del proyecto
- **Logs de Vercel**: Deployments → View Function Logs
- **Documentación oficial**:
  - Vercel: https://vercel.com/docs
  - Next.js: https://nextjs.org/docs
  - NextAuth: https://next-auth.js.org
  - Firebase: https://firebase.google.com/docs
  - Stripe: https://stripe.com/docs

---

## 🎓 Tips para Éxito

### Antes de Empezar
1. ✅ Lee toda la guía antes de ejecutar comandos
2. ✅ Ten todas las cuentas creadas previamente
3. ✅ Usa un gestor de contraseñas para guardar credenciales
4. ✅ Abre todos los servicios en pestañas diferentes

### Durante el Proceso
1. ✅ Sigue el orden exacto de las guías
2. ✅ No saltes pasos (aunque parezcan obvios)
3. ✅ Copia credenciales inmediatamente al generarlas
4. ✅ Verifica cada checkpoint antes de continuar

### Al Finalizar
1. ✅ Completa el testing de la guía 7
2. ✅ Guarda todas las credenciales en lugar seguro
3. ✅ No compartas variables de entorno en público
4. ✅ Configura alertas en dashboards

---

## 🚀 ¿Listo para Empezar?

### Opción 1: Automatizado (Recomendado)
```bash
cd /c/Users/samue/OneDrive/Escritorio/blog_web_html/vinculo-profundo
bash deploy-scripts/1-push-to-github.sh
```

Luego sigue las guías 2-7 en orden.

### Opción 2: Manual
Abre [2-vercel-setup-guide.md](./2-vercel-setup-guide.md) directamente si ya tienes el código en GitHub.

---

## ✨ Después del Deploy

### Pasar a Live Mode (Pagos Reales)

Cuando estés listo:
1. Activa cuenta Stripe (proporciona info legal/bancaria)
2. Crea productos en Live Mode
3. Actualiza variables con keys `sk_live_` y `pk_live_`
4. Configura webhook para Live Mode
5. Redeploy

### Dominio Personalizado

Para usar tu propio dominio:
1. Añade dominio en Vercel → Settings → Domains
2. Configura DNS según instrucciones
3. Actualiza Google OAuth redirect URIs
4. Actualiza Stripe webhook URL
5. Actualiza `NEXTAUTH_URL` en Vercel

### Monitoreo y Analytics

Configura:
- **Vercel Analytics**: Ya incluido automáticamente
- **Sentry** (error tracking): https://sentry.io
- **Google Analytics 4**: https://analytics.google.com
- **Stripe Reports**: Dashboard → Reports

---

## 🎉 ¡Éxito!

Una vez completadas todas las guías:

**🏆 TENDRÁS UN SAAS COMPLETO EN PRODUCCIÓN 🏆**

Con:
- Autenticación ✅
- Base de datos ✅
- Pagos ✅
- Webhooks ✅
- CI/CD ✅
- Monitoring ✅

**¡Felicidades y buena suerte!** 🚀

---

**Última actualización**: 2024
**Versión de las guías**: 1.0
**Proyecto**: Vínculo Profundo SaaS

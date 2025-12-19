# 🧪 Testing en Producción - Checklist Completo

Esta guía te ayudará a probar sistemáticamente todas las funcionalidades en producción.

---

## 📋 Pre-requisitos

- ✅ Deployment completado en Vercel
- ✅ Todas las variables de entorno configuradas
- ✅ Redeploy realizado
- ✅ URL de producción activa

---

## 🎯 Testing Plan

Vamos a probar en este orden:

1. **Acceso básico** - Verificar que el sitio carga
2. **Autenticación** - Google OAuth
3. **Base de datos** - Firestore lectura/escritura
4. **Pagos** - Stripe Checkout
5. **Webhooks** - Actualización de suscripción
6. **Customer Portal** - Gestión de suscripción
7. **Consola del navegador** - Sin errores

---

## 1️⃣ Test: Acceso Básico

### 1.1 Abrir el Sitio

1. Ve a tu URL de producción (ej: `https://vinculo-profundo-abc123.vercel.app`)
2. Deberías ver la landing page con:
   - ✅ Logo/título "Vínculo Profundo"
   - ✅ Hero section
   - ✅ Botón "Get Started" o "Comenzar"
   - ✅ Estilos cargados correctamente (no texto plano)

### 1.2 Navegación

1. Clic en el botón principal
2. Deberías ser redirigido a `/login`

**✅ Test Pasado** si:
- La página carga en menos de 3 segundos
- Los estilos se ven correctamente
- La navegación funciona

**❌ Test Fallido** si:
- Error 404 o 500
- Página en blanco
- Estilos no cargan

---

## 2️⃣ Test: Autenticación con Google

### 2.1 Intentar Login

1. En `/login`, clic en **"Continue with Google"**
2. Deberías ver el popup de Google OAuth
3. Selecciona tu cuenta de Google
4. Acepta los permisos (si es la primera vez)

### 2.2 Verificar Redirección

Después del login:
- ✅ Deberías ser redirigido a `/dashboard`
- ✅ Deberías ver tu nombre o email en la UI
- ✅ Deberías ver la navegación del dashboard

### 2.3 Verificar Sesión

1. Recarga la página (F5)
2. Deberías permanecer logueado (no redirigido a login)

**✅ Test Pasado** si:
- Login exitoso
- Redirección correcta
- Sesión persiste

**❌ Test Fallido** si:
- Error "Access blocked" o "Invalid redirect"
- No redirige después del login
- Sesión no persiste

**Si falla, ver sección de Troubleshooting abajo**

---

## 3️⃣ Test: Base de Datos (Firestore)

### 3.1 Verificar Creación de Usuario

1. Ve a Firebase Console: https://console.firebase.google.com
2. Selecciona tu proyecto
3. Ve a **Firestore Database**
4. Busca la colección `users`
5. Deberías ver tu usuario con:
   - ✅ `email`: tu email de Google
   - ✅ `name`: tu nombre de Google
   - ✅ `tier`: "free"
   - ✅ `createdAt`: timestamp actual

### 3.2 Probar Escritura (Responder Pregunta)

1. En el dashboard, busca la sección de pregunta diaria
2. Escribe una respuesta de prueba
3. Clic en **"Save"** o **"Submit"**
4. Deberías ver confirmación de guardado

### 3.3 Verificar en Firestore

1. En Firebase Console, busca la colección `responses`
2. Deberías ver tu respuesta con:
   - ✅ `userId`: tu user ID
   - ✅ `questionId`: ID de la pregunta
   - ✅ `content`: tu texto
   - ✅ `createdAt`: timestamp actual

**✅ Test Pasado** si:
- Usuario creado en Firestore
- Respuesta guardada correctamente
- Datos coinciden con lo esperado

**❌ Test Fallido** si:
- Usuario no aparece en Firestore
- Error al guardar respuesta
- Datos incorrectos o vacíos

---

## 4️⃣ Test: Stripe Checkout

### 4.1 Navegar a Pricing

1. En el dashboard, busca el menú o banner de upgrade
2. Clic en **"Upgrade"** o navega a `/pricing`
3. Deberías ver dos planes:
   - ✅ Professional - €4.99/month
   - ✅ Expert - €9.99/month

### 4.2 Iniciar Checkout

1. Clic en **"Upgrade Now"** del plan Professional
2. Deberías ser redirigido a Stripe Checkout
3. Verifica:
   - ✅ URL es `checkout.stripe.com`
   - ✅ Monto correcto: €4.99
   - ✅ Frecuencia: monthly

### 4.3 Completar Pago (Test Mode)

Usa esta tarjeta de prueba:

```
Card number: 4242 4242 4242 4242
MM/YY: 12/34 (cualquier fecha futura)
CVC: 123 (cualquier 3 dígitos)
Name: Test User
Country: Spain
ZIP: 12345
Email: tu email (el mismo del login)
```

1. Rellena el formulario
2. Clic en **"Subscribe"** o **"Pay"**
3. Espera 2-5 segundos

### 4.4 Verificar Redirección

Después del pago:
- ✅ Deberías ser redirigido de vuelta a tu app
- ✅ Deberías ver mensaje de éxito
- ✅ Deberías estar en `/dashboard` o `/settings`

**✅ Test Pasado** si:
- Checkout carga correctamente
- Pago se procesa sin errores
- Redirección funciona

**❌ Test Fallido** si:
- Error al cargar Checkout
- Pago rechazado (con tarjeta de prueba)
- No redirige después del pago

---

## 5️⃣ Test: Webhook y Actualización de Tier

### 5.1 Verificar Webhook Recibido

1. Ve a Stripe Dashboard: https://dashboard.stripe.com
2. Asegúrate de estar en **Test mode**
3. Ve a **Developers → Webhooks**
4. Clic en tu webhook endpoint
5. Ve a la pestaña **"Recent deliveries"**
6. Deberías ver eventos recientes:
   - ✅ `checkout.session.completed` - Status 200
   - ✅ Timestamp reciente (hace menos de 1 minuto)

### 5.2 Verificar Actualización de Usuario

1. Ve a Firebase Console
2. Busca tu usuario en la colección `users`
3. Verifica que se actualizó:
   - ✅ `tier`: "professional" (antes era "free")
   - ✅ `stripeCustomerId`: "cus_xxxxx"
   - ✅ `subscriptionId`: "sub_xxxxx"
   - ✅ `subscriptionStatus`: "active"

### 5.3 Verificar en la UI

1. Vuelve a tu app
2. Recarga la página (F5)
3. Ve a `/settings`
4. Deberías ver:
   - ✅ Current Plan: "Professional"
   - ✅ Status: "Active"
   - ✅ Price: "€4.99/month"

**✅ Test Pasado** si:
- Webhook recibido con status 200
- Usuario actualizado en Firestore
- UI muestra el nuevo plan

**❌ Test Fallido** si:
- Webhook no aparece o tiene error (4xx, 5xx)
- Usuario no actualizado en Firestore
- UI sigue mostrando "Free"

---

## 6️⃣ Test: Customer Portal

### 6.1 Abrir Customer Portal

1. En `/settings`, busca el botón **"Manage Subscription"**
2. Clic en el botón
3. Deberías ser redirigido a Stripe Customer Portal
4. Verifica:
   - ✅ URL es `billing.stripe.com`
   - ✅ Ves tu suscripción actual
   - ✅ Monto correcto (€4.99)

### 6.2 Explorar Opciones

En el Customer Portal deberías poder:
- ✅ Ver detalles de la suscripción
- ✅ Actualizar método de pago
- ✅ Ver historial de invoices
- ✅ Cancelar suscripción (NO lo hagas por ahora)

### 6.3 Volver a la App

1. Clic en el logo o link de tu app
2. Deberías volver a `/settings`

**✅ Test Pasado** si:
- Portal carga correctamente
- Información es precisa
- Navegación funciona

**❌ Test Fallido** si:
- Error al abrir portal
- No se ve la suscripción
- No puede volver a la app

---

## 7️⃣ Test: Consola del Navegador

### 7.1 Abrir DevTools

1. Presiona **F12** (o clic derecho → Inspect)
2. Ve a la pestaña **"Console"**

### 7.2 Verificar Errores

Verifica que NO haya:
- ❌ Errores en rojo (excepto avisos de desarrollo)
- ❌ "Failed to load resource"
- ❌ "Unhandled promise rejection"
- ❌ "CORS error"

**Advertencias (warnings) en amarillo son OK**, especialmente:
- ⚠️ Next.js development warnings
- ⚠️ React warnings sobre keys

### 7.3 Network Tab

1. Ve a la pestaña **"Network"**
2. Recarga la página (F5)
3. Verifica:
   - ✅ Mayoría de requests con status 200
   - ✅ No hay muchos 404s
   - ✅ Tiempo de carga total < 5 segundos

**✅ Test Pasado** si:
- Sin errores críticos en console
- Sin problemas de red
- Performance aceptable

**❌ Test Fallado** si:
- Muchos errores en rojo
- Requests fallando constantemente
- Sitio muy lento (>10 segundos)

---

## 📊 Resumen Final

### ✅ Checklist Completo

- [ ] 1. Sitio carga correctamente
- [ ] 2. Google OAuth funciona
- [ ] 3. Usuario creado en Firestore
- [ ] 4. Respuestas se guardan en Firestore
- [ ] 5. Stripe Checkout funciona
- [ ] 6. Pago se procesa correctamente
- [ ] 7. Webhook recibido (status 200)
- [ ] 8. Tier actualizado en Firestore
- [ ] 9. UI refleja el nuevo tier
- [ ] 10. Customer Portal funciona
- [ ] 11. Sin errores en consola
- [ ] 12. Performance aceptable

### 🎉 Si TODO está ✅

**¡FELICIDADES! Tu app está 100% funcional en producción.**

Puedes:
- ✅ Compartir el link con usuarios de prueba
- ✅ Comenzar a usar la app
- ✅ Monitorear uso en dashboards (Vercel, Stripe, Firebase)

---

## 🐛 Troubleshooting

### Auth Error: "Access blocked"

**Causa**: Redirect URI no configurado en Google OAuth

**Solución**:
1. Ve a Google Cloud Console
2. Credentials → Tu OAuth Client
3. Verifica Authorized redirect URIs:
   ```
   https://tu-url-vercel.vercel.app/api/auth/callback/google
   ```
4. Debe ser EXACTA (sin espacios, barra al final, etc.)
5. Guarda cambios
6. Espera 5 minutos para que propague
7. Intenta login de nuevo

### Webhook Error: Status 401 o 403

**Causa**: Webhook secret incorrecto

**Solución**:
1. Ve a Stripe Dashboard → Webhooks
2. Clic en tu endpoint
3. Clic en "Reveal" el signing secret
4. Copia el valor completo (empieza con `whsec_`)
5. Ve a Vercel → Settings → Environment Variables
6. Edita `STRIPE_WEBHOOK_SECRET`
7. Pega el nuevo valor
8. Redeploy
9. Haz un pago de prueba de nuevo

### Webhook Error: Status 500

**Causa**: Error en el código del webhook handler

**Solución**:
1. Ve a Vercel → Deployments → Latest → View Function Logs
2. Busca logs de `/api/webhooks/stripe`
3. Identifica el error específico
4. Posibles causas:
   - Firebase credentials incorrectas
   - Stripe signature verification fallando
   - Error al actualizar Firestore

### Usuario No Actualizado

**Causa**: Webhook no se recibió o falló

**Solución**:
1. Verifica webhook en Stripe Dashboard (ver arriba)
2. Si webhook tiene status 200 pero usuario no se actualiza:
   - Verifica logs en Vercel
   - Verifica que `stripeCustomerId` coincide
   - Verifica permisos en Firestore rules

### Checkout No Carga

**Causa**: Price IDs incorrectos

**Solución**:
1. Ve a Stripe Dashboard → Products
2. Clic en Professional plan
3. Copia el Price ID exacto
4. Ve a Vercel → Settings → Environment Variables
5. Verifica que `NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID` coincide
6. Actualiza si es necesario
7. Redeploy

---

## 📈 Próximos Pasos

### Monitoreo Continuo

**Vercel Analytics:**
- Ve a tu proyecto en Vercel → Analytics
- Monitorea: Visitantes, Performance, Errors

**Stripe Dashboard:**
- Monitorea: Pagos, Suscripciones activas, MRR

**Firebase Console:**
- Monitorea: Usuarios, Writes/Reads, Storage

### Pasar a Live Mode (Producción Real)

Cuando estés listo para pagos reales:

1. **Activar Stripe:**
   - Completa información legal y bancaria
   - Stripe activará tu cuenta (puede tomar 1-2 días)

2. **Crear productos en Live Mode:**
   - Cambia a Live Mode en Stripe
   - Crea productos de nuevo
   - Copia los nuevos IDs

3. **Obtener Live API Keys:**
   - Ve a Developers → API keys
   - Copia las keys que empiezan con `sk_live_` y `pk_live_`

4. **Actualizar Vercel:**
   - Actualiza todas las keys de Stripe con versiones Live
   - Redeploy

5. **Configurar nuevo Webhook:**
   - Crea webhook endpoint para Live Mode
   - Actualiza `STRIPE_WEBHOOK_SECRET` con el nuevo

### Dominio Personalizado

Si quieres usar tu propio dominio:

1. **En Vercel:**
   - Settings → Domains
   - Add tu dominio

2. **Actualizar DNS:**
   - Sigue instrucciones de Vercel
   - Apunta tu dominio a Vercel

3. **Actualizar OAuth:**
   - Google Cloud → Actualiza redirect URIs con nuevo dominio
   - Vercel → Actualiza `NEXTAUTH_URL` con nuevo dominio

4. **Actualizar Stripe:**
   - Stripe → Webhooks → Actualiza endpoint URL con nuevo dominio

---

## 🎓 Recursos

- **Vercel Logs**: https://vercel.com/docs/observability/runtime-logs
- **Stripe Testing**: https://stripe.com/docs/testing
- **Firebase Debugging**: https://firebase.google.com/docs/firestore/security/test-rules-emulator

---

## ✅ Proyecto Completado

Si todos los tests pasan:

**🎉 ¡PROYECTO VINCULO PROFUNDO COMPLETADO Y EN PRODUCCIÓN!**

Has construido exitosamente un SaaS completo con:
- ✅ Autenticación con Google
- ✅ Base de datos en tiempo real
- ✅ Sistema de pagos con Stripe
- ✅ Gestión de suscripciones
- ✅ Webhooks configurados
- ✅ UI profesional
- ✅ Deploy en producción

**¡EXCELENTE TRABAJO!** 🚀

# 🔐 Guía de Validación del Sistema de Pagos Stripe

## ✅ Sistema Implementado Completamente

Todos los componentes del sistema de pagos con Stripe han sido implementados y están listos para validación.

---

## 📋 Paso 1: Configuración Inicial

### 1.1 Crear cuenta de Stripe (si no tienes)
- Ir a https://stripe.com
- Crear cuenta y activar modo de pruebas (Test Mode)

### 1.2 Obtener claves API
En el dashboard de Stripe (modo Test):
1. Ir a **Developers → API keys**
2. Copiar:
   - **Publishable key** (empieza con `pk_test_`)
   - **Secret key** (empieza con `sk_test_`)

### 1.3 Configurar productos en Stripe
```bash
# 1. Asegúrate de tener las variables de entorno temporales
export STRIPE_SECRET_KEY=sk_test_tu_clave_secreta

# 2. Ejecutar script de setup
npm run stripe:setup
```

Este script creará:
- ✅ Producto "Professional Plan" (€4.99/mes)
- ✅ Producto "Expert Plan" (€9.99/mes)

Y te mostrará los IDs que necesitas añadir a `.env.local`

### 1.4 Configurar variables de entorno

Crear/actualizar `.env.local`:

```env
# Stripe Keys (obtén de dashboard)
STRIPE_SECRET_KEY=sk_test_XXXXXXXXXXXXX
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXX

# Stripe Product/Price IDs (obtén de npm run stripe:setup)
NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID=price_XXXXXXXXXXXXX
NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID=price_XXXXXXXXXXXXX
STRIPE_PROFESSIONAL_PRODUCT_ID=prod_XXXXXXXXXXXXX
STRIPE_EXPERT_PRODUCT_ID=prod_XXXXXXXXXXXXX

# Webhook Secret (obtén en paso 2.3)
STRIPE_WEBHOOK_SECRET=whsec_XXXXXXXXXXXXX
```

---

## 🧪 Paso 2: Testing Local con Webhooks

### 2.1 Instalar Stripe CLI
```bash
# Windows (usando Scoop)
scoop install stripe

# O descargar desde: https://stripe.com/docs/stripe-cli
```

### 2.2 Autenticar Stripe CLI
```bash
stripe login
```

### 2.3 Configurar webhook local
```bash
# En una terminal separada, ejecutar:
npm run stripe:webhook
```

Esto mostrará algo como:
```
> Ready! Your webhook signing secret is whsec_xxxxx
```

**IMPORTANTE**: Copiar el `whsec_xxxxx` y añadirlo a `.env.local` como `STRIPE_WEBHOOK_SECRET`

### 2.4 Reiniciar servidor de desarrollo
```bash
# Detener el servidor actual (Ctrl+C) y reiniciar
npm run dev
```

---

## ✅ Paso 3: Validación del Flujo Completo

### 3.1 Verificar Página de Pricing

1. Abrir http://localhost:3000/pricing
2. Verificar que se muestran 3 planes:
   - ✅ Free (€0)
   - ✅ Professional (€4.99/mes) - Marcado como "Most Popular"
   - ✅ Expert (€9.99/mes)

### 3.2 Probar Checkout Flow

1. **Hacer clic en "Upgrade Now"** en cualquier plan premium
2. Verificar redirección a Stripe Checkout
3. En la página de Stripe:
   - Email: cualquier email de prueba
   - Tarjeta: `4242 4242 4242 4242`
   - Fecha: cualquier fecha futura
   - CVC: cualquier 3 dígitos
   - Nombre: cualquier nombre
4. Completar pago
5. **Verificar redirección** a `/dashboard?success=true`

### 3.3 Verificar Webhook Processing

En la terminal donde corre `npm run stripe:webhook`, deberías ver:
```
✅ Received Stripe webhook: checkout.session.completed
```

En los logs del servidor (donde corre `npm run dev`):
```
✅ User [userId] upgraded to professional
```

### 3.4 Verificar Base de Datos

En Firestore:
1. Ir a colección `users`
2. Buscar tu usuario
3. Verificar campos actualizados:
   - ✅ `tier`: "professional" o "expert"
   - ✅ `stripeCustomerId`: "cus_xxxxx"
   - ✅ `subscriptionId`: "sub_xxxxx"
   - ✅ `updatedAt`: timestamp actual

4. Ir a colección `subscriptions`
5. Buscar el documento con ID = `subscriptionId`
6. Verificar datos:
   - ✅ `userId`
   - ✅ `tier`
   - ✅ `status`: "active"
   - ✅ `currentPeriodEnd`
   - ✅ `amount`: 499 o 999 (en centavos)

### 3.5 Verificar Settings Page

1. Ir a http://localhost:3000/settings
2. En la tarjeta "Subscription" verificar:
   - ✅ Plan actual mostrado correctamente
   - ✅ Estado: "active" (badge verde)
   - ✅ Próxima fecha de facturación
   - ✅ Monto: €4.99/month o €9.99/month
   - ✅ Botón "Manage Subscription"

### 3.6 Probar Customer Portal

1. En `/settings`, hacer clic en **"Manage Subscription"**
2. Verificar redirección al Portal del Cliente de Stripe
3. En el portal verificar:
   - ✅ Se muestra la suscripción activa
   - ✅ Se puede actualizar método de pago
   - ✅ Se puede cancelar suscripción

### 3.7 Probar Cancelación

1. En el Customer Portal, cancelar la suscripción
2. Verificar webhook en terminal:
   ```
   ✅ Received Stripe webhook: customer.subscription.updated
   ```
3. Volver a `/settings`
4. Verificar mensaje:
   ```
   Your subscription will be canceled on [fecha]
   ```
5. Verificar en Firestore:
   - ✅ `subscriptions/[id]` → `cancelAtPeriodEnd`: true

---

## 🔍 Paso 4: Testing de Edge Cases

### 4.1 Probar fallo de pago

```bash
# Usar tarjeta que simula fallo
# En Stripe Checkout usar: 4000 0000 0000 0341
```

Verificar:
- ✅ Webhook `invoice.payment_failed` recibido
- ✅ Estado en DB actualizado a "past_due"

### 4.2 Probar cambio de plan

En el Customer Portal:
1. Actualizar suscripción de Professional a Expert (o viceversa)
2. Verificar webhook `customer.subscription.updated`
3. Verificar en Firestore:
   - ✅ `tier` actualizado
   - ✅ `amount` actualizado

### 4.3 Probar restricciones de Free tier

1. Cerrar sesión
2. Crear nuevo usuario
3. Ir a `/questions`
4. Verificar:
   - ✅ Solo se muestran 3 preguntas
   - ✅ Mensaje "Unlock 44+ More Questions"
   - ✅ Tarjeta de upsell visible

---

## 📊 Checklist de Validación

### Funcionalidad Core
- [ ] Script `npm run stripe:setup` crea productos correctamente
- [ ] Página `/pricing` muestra los 3 planes
- [ ] Botón "Upgrade" redirige a Stripe Checkout
- [ ] Checkout acepta tarjeta de prueba `4242 4242 4242 4242`
- [ ] Redirección post-pago a `/dashboard?success=true`

### Webhooks
- [ ] Webhook `checkout.session.completed` actualiza usuario a premium
- [ ] Usuario obtiene `tier`, `stripeCustomerId`, `subscriptionId`
- [ ] Se crea documento en colección `subscriptions`
- [ ] Webhook `customer.subscription.updated` sincroniza cambios
- [ ] Webhook `customer.subscription.deleted` degrada a free

### UI/UX
- [ ] Settings muestra información de suscripción correcta
- [ ] Botón "Manage Subscription" abre Customer Portal
- [ ] Portal permite actualizar método de pago
- [ ] Portal permite cancelar suscripción
- [ ] Mensaje de cancelación pendiente se muestra correctamente

### Restricciones de Tier
- [ ] Usuarios free ven solo 3 preguntas
- [ ] Usuarios premium ven biblioteca completa
- [ ] Upsell card se muestra a usuarios free
- [ ] Upsell card NO se muestra a usuarios premium

---

## 🐛 Troubleshooting

### Problema: Webhook no se recibe
**Solución**:
1. Verificar que `npm run stripe:webhook` está corriendo
2. Verificar `STRIPE_WEBHOOK_SECRET` en `.env.local`
3. Reiniciar servidor de desarrollo

### Problema: Error "Invalid price ID"
**Solución**:
1. Verificar que ejecutaste `npm run stripe:setup`
2. Verificar que copiaste los price IDs correctos a `.env.local`
3. Verificar que usas las claves del modo Test

### Problema: Error en checkout
**Solución**:
1. Abrir DevTools → Console
2. Verificar errores de red
3. Verificar que `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` está configurada

### Problema: Usuario no se actualiza después del pago
**Solución**:
1. Verificar logs del webhook: `npm run stripe:webhook`
2. Verificar logs del servidor: terminal donde corre `npm run dev`
3. Verificar que Firebase credentials están configuradas
4. Verificar que el userId se pasó correctamente en metadata

---

## 📝 Tarjetas de Prueba Stripe

```
✅ Pago exitoso:          4242 4242 4242 4242
❌ Pago fallido:          4000 0000 0000 0002
⚠️  Requiere autenticación: 4000 0025 0000 3155
💳 Pago diferido:         4000 0000 0000 0341
```

---

## 🚀 Próximos Pasos

Una vez validado el flujo completo:

1. **Configurar webhook en producción**:
   - Ir a Dashboard de Stripe → Webhooks
   - Añadir endpoint: `https://tu-dominio.com/api/webhooks/stripe`
   - Copiar signing secret a producción

2. **Cambiar a modo Live**:
   - Activar cuenta Stripe
   - Usar claves de producción (`pk_live_` y `sk_live_`)
   - Recrear productos en modo Live

3. **Testing adicional**:
   - Probar en diferentes navegadores
   - Probar en móvil
   - Probar con VPN (si aplica)

---

## ✅ Confirmación Final

Sistema completamente implementado y listo para validación. Todos los archivos TypeScript compilan sin errores.

**Última actualización**: 15 Noviembre 2025

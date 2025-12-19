# 💳 Configurar Stripe para Producción

Esta guía te ayudará a configurar Stripe para procesar pagos reales (o de prueba) en producción.

---

## 📋 Pre-requisitos

- ✅ Cuenta en Stripe (registrate en https://stripe.com si no tienes)
- ✅ URL de producción de Vercel

---

## 🚀 Paso 1: Acceder a Stripe Dashboard

1. Ve a: **https://dashboard.stripe.com**
2. Inicia sesión con tu cuenta

### 1.1 Elegir Modo

Stripe tiene dos modos:

**🧪 Test Mode (Recomendado para empezar)**
- Usa tarjetas de prueba
- No procesa dinero real
- Perfecto para validar que todo funciona

**💰 Live Mode (Para producción real)**
- Procesa pagos reales
- Requiere activar la cuenta Stripe
- Requiere información legal y bancaria

**Por ahora, vamos a usar TEST MODE**

1. En la esquina superior derecha, verifica que el toggle diga **"Test mode"**
2. Si dice "Live mode", clic en el toggle para cambiar a Test

---

## 🔑 Paso 2: Obtener API Keys

1. En el menú lateral, ve a: **Developers → API keys**
2. Verás dos keys:

### 2.1 Publishable Key

```
Publishable key: pk_test_51Abc...
```

- Esta key es pública (puede estar en el frontend)
- Copia el valor completo

### 2.2 Secret Key

```
Secret key: sk_test_51Abc...
```

- Esta key es SECRETA (solo en el backend)
- Clic en **"Reveal test key"**
- Copia el valor completo

**⚠️ IMPORTANTE**: NUNCA expongas la Secret Key en el frontend

### 2.3 Guardar las Keys

Guarda en un lugar seguro:

```
STRIPE_SECRET_KEY=sk_test_51Abc...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51Abc...
```

---

## 💎 Paso 3: Crear Productos y Precios

Ahora necesitas crear los productos en Stripe.

### Opción A: Crear Manualmente en Dashboard

#### 3.1 Crear Producto Professional

1. Ve a: **Product catalog → Products**
2. Clic en **"Add product"**
3. Configurar:

```
Name: Professional Plan
Description: Acceso a preguntas avanzadas y análisis
```

4. Pricing:
```
Pricing model: Standard pricing
Price: 4.99
Currency: EUR
Billing period: Monthly (recurring every month)
```

5. Clic en **"Add product"**
6. **COPIA EL PRICE ID** que aparece (ej: `price_1ABC...`)
7. **COPIA EL PRODUCT ID** desde la URL o desde el detalle (ej: `prod_ABC...`)

#### 3.2 Crear Producto Expert

1. Clic en **"Add product"** de nuevo
2. Configurar:

```
Name: Expert Plan
Description: Acceso completo + comunidad exclusiva
```

3. Pricing:
```
Pricing model: Standard pricing
Price: 9.99
Currency: EUR
Billing period: Monthly (recurring every month)
```

4. Clic en **"Add product"**
5. **COPIA EL PRICE ID** (ej: `price_2DEF...`)
6. **COPIA EL PRODUCT ID** (ej: `prod_DEF...`)

### Opción B: Crear con Script (Recomendado)

Si prefieres automatizar, puedes usar el script del proyecto:

1. Primero, configura las keys en tu `.env.local`:

```bash
STRIPE_SECRET_KEY=sk_test_51Abc...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51Abc...
```

2. Ejecuta el script:

```bash
cd /c/Users/samue/OneDrive/Escritorio/blog_web_html/vinculo-profundo
npm run stripe:setup
```

3. El script creará automáticamente los productos y mostrará los IDs:

```
✅ Professional Plan creado
   Product ID: prod_ABC...
   Price ID: price_1ABC...

✅ Expert Plan creado
   Product ID: prod_DEF...
   Price ID: price_2DEF...
```

4. Copia estos IDs

### 3.3 Guardar los IDs

Ahora tienes:

```
STRIPE_PROFESSIONAL_PRODUCT_ID=prod_ABC...
STRIPE_EXPERT_PRODUCT_ID=prod_DEF...
NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID=price_1ABC...
NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID=price_2DEF...
```

---

## 🔔 Paso 4: Configurar Webhook

Los webhooks permiten que Stripe notifique a tu app cuando ocurre un evento (ej: pago exitoso).

### 4.1 Crear Endpoint

1. Ve a: **Developers → Webhooks**
2. Clic en **"Add endpoint"**
3. Configurar:

```
Endpoint URL: https://tu-url-vercel.vercel.app/api/webhooks/stripe
```

**⚠️ IMPORTANTE**: Reemplaza `tu-url-vercel` con tu URL REAL de Vercel

**Ejemplo correcto**:
```
https://vinculo-profundo-abc123.vercel.app/api/webhooks/stripe
```

### 4.2 Seleccionar Eventos

En "Select events to listen to", busca y selecciona:

- ✅ `checkout.session.completed`
- ✅ `customer.subscription.created`
- ✅ `customer.subscription.updated`
- ✅ `customer.subscription.deleted`
- ✅ `invoice.payment_succeeded`
- ✅ `invoice.payment_failed`

### 4.3 Crear

1. Clic en **"Add endpoint"**
2. Verás el endpoint creado

### 4.4 Obtener Signing Secret

1. Clic en el endpoint que acabas de crear
2. En la sección "Signing secret", clic en **"Reveal"**
3. Copia el valor (empieza con `whsec_`)

```
STRIPE_WEBHOOK_SECRET=whsec_abc123...
```

---

## 📝 Paso 5: Resumen de Todas las Variables

Al finalizar este paso, deberías tener:

```bash
# Stripe API Keys
STRIPE_SECRET_KEY=sk_test_51Abc...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51Abc...

# Productos
STRIPE_PROFESSIONAL_PRODUCT_ID=prod_ABC...
STRIPE_EXPERT_PRODUCT_ID=prod_DEF...

# Precios
NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID=price_1ABC...
NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID=price_2DEF...

# Webhook
STRIPE_WEBHOOK_SECRET=whsec_abc123...
```

**Total: 7 variables de Stripe**

---

## ✅ Checkpoint

En este punto deberías tener:

- ✅ Cuenta Stripe en modo Test
- ✅ API Keys copiadas (Secret y Publishable)
- ✅ Productos creados (Professional y Expert)
- ✅ Price IDs copiados
- ✅ Product IDs copiados
- ✅ Webhook endpoint configurado
- ✅ Webhook signing secret copiado
- ✅ 7 variables de entorno listas para Vercel

---

## 📋 Próximo Paso

Ahora necesitas actualizar todas las variables de entorno en Vercel:

→ **Abre**: `6-update-env-vars.md`

---

## 🐛 Troubleshooting

### No veo el botón "Add product"

**Causa**: Necesitas completar el perfil de Stripe

**Solución**:
1. Completa la información básica de tu cuenta
2. Si solo quieres probar, usa Test Mode (no requiere activación completa)

### Error: "Invalid API key"

**Causa**: Key incorrecta o de otro modo

**Solución**:
1. Verifica que estás en Test Mode
2. Verifica que copiaste la key completa (empieza con `sk_test_` o `pk_test_`)
3. No incluyas espacios al copiar

### Webhook no recibe eventos

**Causa**: URL incorrecta o eventos no seleccionados

**Solución**:
1. Verifica que la URL termina en `/api/webhooks/stripe`
2. Verifica que usa `https://` (no `http://`)
3. Verifica que seleccionaste los 6 eventos
4. Prueba el webhook desde Stripe Dashboard → Send test webhook

### No puedo ver el Signing Secret

**Causa**: Acabas de crear el endpoint

**Solución**:
1. Haz clic en el endpoint en la lista
2. Clic en "Reveal" en la sección Signing secret
3. Si no aparece, espera unos segundos y recarga la página

### ¿Cuándo paso a Live Mode?

**Respuesta**:
- Usa Test Mode hasta que hayas validado que TODO funciona
- Para pasar a Live Mode necesitas:
  - Activar tu cuenta Stripe (proporcionar información legal y bancaria)
  - Crear los productos de nuevo en Live Mode
  - Obtener las nuevas API keys de Live Mode
  - Actualizar todas las variables de entorno en Vercel

---

## 🧪 Tarjetas de Prueba (Test Mode)

Cuando pruebes pagos en Test Mode, usa estas tarjetas:

**✅ Tarjeta exitosa:**
```
Número: 4242 4242 4242 4242
Fecha: Cualquier fecha futura (ej: 12/25)
CVC: Cualquier 3 dígitos (ej: 123)
ZIP: Cualquier código postal
```

**❌ Tarjeta que falla:**
```
Número: 4000 0000 0000 0002
```

**🔐 Requiere autenticación 3D Secure:**
```
Número: 4000 0027 6000 3184
```

Más tarjetas: https://stripe.com/docs/testing

---

## 🎓 Recursos

- **Stripe Dashboard**: https://dashboard.stripe.com
- **API Keys Documentation**: https://stripe.com/docs/keys
- **Webhooks Guide**: https://stripe.com/docs/webhooks
- **Test Cards**: https://stripe.com/docs/testing
- **Products & Prices**: https://stripe.com/docs/products-prices/overview

---

**¿Listo?** → Continúa con `6-update-env-vars.md`

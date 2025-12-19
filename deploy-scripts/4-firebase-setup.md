# 🔥 Configurar Firebase para Producción

Esta guía te ayudará a configurar Firebase Firestore para la base de datos en producción.

---

## 📋 Pre-requisitos

- ✅ Cuenta de Google
- ⏳ Proyecto en Firebase (puede ser el mismo que ya tienes en dev)

---

## 🚀 Paso 1: Acceder a Firebase Console

1. Ve a: **https://console.firebase.google.com**
2. Inicia sesión con tu cuenta de Google

### 1.1 Usar Proyecto Existente o Crear Nuevo

**Opción A - Usar Proyecto Existente** (recomendado si ya tienes datos de desarrollo):
- Si ya tienes un proyecto Firebase con datos de desarrollo
- Puedes usar el mismo proyecto
- Firebase permite diferentes entornos en el mismo proyecto

**Opción B - Crear Proyecto Nuevo** (recomendado para producción limpia):
1. Clic en **"Add project"**
2. Project name: `Vinculo Profundo Production`
3. Clic en **"Continue"**
4. Google Analytics: Desactiva por ahora (puedes activar después)
5. Clic en **"Create project"**
6. Espera 30-60 segundos
7. Clic en **"Continue"**

---

## 🗄️ Paso 2: Habilitar Firestore

1. En el menú lateral, clic en **"Build" → "Firestore Database"**
2. Clic en **"Create database"**

### 2.1 Configurar Ubicación

```
Location: europe-west1 (Belgium)  [o la más cercana a tus usuarios]
```

**⚠️ IMPORTANTE**: La ubicación NO se puede cambiar después

3. Clic en **"Next"**

### 2.2 Reglas de Seguridad

Por ahora, selecciona:

```
Start in test mode
```

**⚠️ IMPORTANTE**: Configuraremos reglas de seguridad apropiadas más adelante

4. Clic en **"Enable"**
5. Espera 30-60 segundos mientras se crea la base de datos

---

## 🔐 Paso 3: Crear Service Account

1. Clic en el ícono de ⚙️ (Settings) arriba a la izquierda
2. Selecciona **"Project settings"**
3. Ve a la pestaña **"Service accounts"**
4. Clic en **"Generate new private key"**

### 3.1 Confirmar Descarga

- Aparecerá un popup de confirmación
- Clic en **"Generate key"**
- Se descargará un archivo JSON (ej: `vinculo-profundo-abc123-firebase-adminsdk-xyz.json`)

### 3.2 Abrir el Archivo JSON

1. Ve a tu carpeta de **Descargas**
2. Abre el archivo JSON con un editor de texto (Notepad, VSCode, etc.)

### 3.3 Extraer los Valores

Dentro del JSON verás algo como:

```json
{
  "type": "service_account",
  "project_id": "vinculo-profundo-abc123",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBg...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xyz@vinculo-profundo-abc123.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "...",
  "token_uri": "...",
  "auth_provider_x509_cert_url": "...",
  "client_x509_cert_url": "..."
}
```

### 3.4 Copiar los Valores Necesarios

**Copia estos 3 valores:**

```
FIREBASE_PROJECT_ID = [el valor de "project_id"]
FIREBASE_CLIENT_EMAIL = [el valor de "client_email"]
FIREBASE_PRIVATE_KEY = [el valor de "private_key" COMPLETO, con \n incluidos]
```

**⚠️ IMPORTANTE sobre FIREBASE_PRIVATE_KEY**:
- Debe incluir `-----BEGIN PRIVATE KEY-----`
- Debe incluir `-----END PRIVATE KEY-----`
- Debe mantener los `\n` (saltos de línea escapados)
- Debe estar entre comillas dobles cuando lo pegues en Vercel

**Ejemplo de cómo se ve correctamente:**
```
"-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG...[mucho texto]...xyz\n-----END PRIVATE KEY-----\n"
```

---

## 🛡️ Paso 4: Configurar Reglas de Seguridad

1. En Firebase Console, ve a **"Firestore Database"**
2. Clic en la pestaña **"Rules"**
3. Reemplaza todo el contenido con:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper function para verificar autenticación
    function isAuthenticated() {
      return request.auth != null;
    }

    // Helper function para verificar ownership
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    // Usuarios: Solo el propio usuario puede leer/escribir
    match /users/{userId} {
      allow read: if isOwner(userId);
      allow write: if isOwner(userId);
    }

    // Respuestas: Solo el propio usuario puede leer/escribir
    match /responses/{responseId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }

    // Preguntas: Todos los usuarios autenticados pueden leer, solo admins pueden escribir
    match /questions/{questionId} {
      allow read: if isAuthenticated();
      allow write: if false; // Solo vía Admin SDK desde el backend
    }

    // Configuración: Solo lectura para usuarios autenticados
    match /config/{document=**} {
      allow read: if isAuthenticated();
      allow write: if false; // Solo vía Admin SDK
    }

    // Denegar todo lo demás
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

4. Clic en **"Publish"**
5. Confirma en el popup

**✅ Ahora tu base de datos está protegida**

---

## 📊 Paso 5: Crear Colecciones Iniciales (Opcional)

Si quieres crear las colecciones manualmente:

### 5.1 Colección `questions`

1. Clic en **"Start collection"**
2. Collection ID: `questions`
3. Clic en **"Next"**
4. Document ID: (auto-generate)
5. Añadir campos:
   ```
   text (string): "¿Qué te hizo sentir agradecido hoy?"
   category (string): "gratitud"
   difficulty (string): "basic"
   isPremium (boolean): false
   order (number): 1
   ```
6. Clic en **"Save"**

**Nota**: También puedes cargar las preguntas usando el script:
```bash
npm run seed:questions
```
(Necesitas configurar las variables de entorno primero)

---

## 📝 Paso 6: Guardar las Credenciales

Ahora tienes:

```
FIREBASE_PROJECT_ID=vinculo-profundo-abc123
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xyz@vinculo-profundo-abc123.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvgI...\n-----END PRIVATE KEY-----\n"
```

**⚠️ IMPORTANTE**:
- NO compartas estas credenciales
- NO las subas a GitHub
- Guárdalas en un lugar seguro (Password manager)

---

## ✅ Checkpoint

En este punto deberías tener:

- ✅ Proyecto Firebase creado
- ✅ Firestore habilitada
- ✅ Service Account creado
- ✅ Credenciales descargadas y guardadas
- ✅ Reglas de seguridad configuradas
- ✅ 3 valores copiados (PROJECT_ID, CLIENT_EMAIL, PRIVATE_KEY)

---

## 📋 Próximo Paso

Ahora necesitas configurar Stripe:

→ **Abre**: `5-stripe-setup.md`

---

## 🐛 Troubleshooting

### Error: "Permission denied" al leer/escribir

**Causa**: Reglas de seguridad bloquean el acceso

**Solución**:
1. Verifica que publicaste las reglas del Paso 4
2. Verifica que el usuario esté autenticado
3. Revisa los logs en Firestore → Rules playground

### No puedo descargar el Service Account

**Causa**: Permisos insuficientes

**Solución**:
1. Verifica que eres Owner del proyecto
2. Si es un proyecto de equipo, pide a un admin que genere la key

### FIREBASE_PRIVATE_KEY no funciona

**Causa**: Formato incorrecto o falta de escaping

**Solución**:
1. Verifica que incluye `\n` (no saltos de línea reales)
2. Verifica que está entre comillas dobles
3. Verifica que incluye BEGIN y END
4. Prueba copiar directamente del JSON sin modificar

### Error: "Invalid project ID"

**Causa**: Project ID incorrecto

**Solución**:
1. Verifica en Firebase Console → Settings
2. Copia el Project ID exacto (no el Project name)

---

## 🎓 Recursos

- **Firebase Console**: https://console.firebase.google.com
- **Firestore Documentation**: https://firebase.google.com/docs/firestore
- **Security Rules**: https://firebase.google.com/docs/firestore/security/get-started
- **Admin SDK**: https://firebase.google.com/docs/admin/setup

---

**¿Listo?** → Continúa con `5-stripe-setup.md`

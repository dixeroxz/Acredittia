# Cómo desplegar ACREDITTIA en Firebase

## 1. Crear proyecto en Firebase

1. Ve a https://console.firebase.google.com
2. Crea un nuevo proyecto (ej: "acredittia")
3. Activa **Google Analytics** si quieres (opcional)

## 2. Activar servicios

En la consola de Firebase, activa:

### Authentication
- Ir a **Authentication → Sign-in method**
- Activar **Correo electrónico/contraseña**
- Crear los usuarios manualmente:
  - `admin@acredittia.cl` / `Admin2026!` → luego ve a Firestore y crea `users/{uid}` con `{ role: "admin" }`
  - `tiex@tiex.cl` / `Tiex2026!` → luego crea `users/{uid}` con `{ role: "company", companyId: "tiex" }`

### Firestore Database
- Ir a **Firestore Database → Crear base de datos**
- Seleccionar modo de producción
- Elegir ubicación (ej: us-central1 o southamerica-east1)

### Reglas de Firestore (copiar esto en Rules):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
      allow read: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    match /companies/{companyId} {
      allow read, write: if request.auth != null && (
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.companyId == companyId
      );
    }
  }
}
```

## 3. Obtener configuración

1. En Firebase Console → **Configuración del proyecto** (ícono ⚙️)
2. Scroll hasta "Tus aplicaciones" → Agregar app → **Web**
3. Copia el objeto `firebaseConfig`

## 4. Pegar config en index.html

Abre `index.html` y busca:
```javascript
const firebaseConfig = {
  apiKey: "REEMPLAZA_API_KEY",
  ...
```
Reemplaza con tu config real.

También actualiza `.firebaserc`:
```json
{
  "projects": {
    "default": "TU_PROJECT_ID_REAL"
  }
}
```

## 5. Instalar Firebase CLI y desplegar

```bash
# Instalar Firebase CLI (solo una vez)
npm install -g firebase-tools

# Login
firebase login

# Desplegar
cd /ruta/a/tu/carpeta/ACREDITTIA
firebase deploy --only hosting
```

Tu sitio estará en: `https://TU_PROJECT_ID.web.app`

## Usuarios

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| admin@acredittia.cl | Admin2026! | Admin (ve todas las empresas) |
| tiex@tiex.cl | Tiex2026! | TIEX SpA (datos de demostración) |

## Nuevas empresas

Las empresas nuevas se registran desde el landing page → "Registrar empresa".
Sus datos se guardan en:
- Firebase Auth (credenciales)
- Firestore `companies/{uid}` (perfil)
- localStorage del navegador (workers, equipos, contratos — hasta implementar Firestore CRUD completo)

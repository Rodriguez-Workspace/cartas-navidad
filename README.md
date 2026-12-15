# Cartas de Navidad

Plataforma web en tiempo real para compartir los regalos que cada persona desea para Navidad, lista para desplegar en **Firebase Hosting + Cloud Firestore + Cloud Storage**.

## Funcionalidades
- Subir regalos deseados con nombre de la persona, regalo, notas/detalles, link del producto y foto (subida directa a Cloud Storage o URL externa).
- Sincronización en tiempo real (`onSnapshot` de Cloud Firestore): cuando alguien sube, edita o elimina un regalo, todas las demás personas lo ven al instante sin recargar la página.
- Directorio de personas con contador de regalos y enlace compartible (`/?persona=...`).

---

## Pruebas locales con Firebase Emulators

1. Instala dependencias:
   ```bash
   npm install
   ```
2. En una terminal, inicia los emuladores locales de Auth, Firestore y Storage:
   ```bash
   npm run emulators
   ```
3. En otra terminal, inicia el frontend conectado a los emuladores:
   ```bash
   npm run dev:emulators
   ```
4. Abre `http://localhost:5173`.

---

## Cómo hacer Deploy en Firebase (Producción)

1. **Crea o selecciona un proyecto en Firebase Console** y habilita:
   - **Authentication → Sign-in method → Anónimo**
   - **Cloud Firestore** (modo producción)
   - **Cloud Storage** *(opcional: si usas el plan gratuito Spark sin Storage habilitado, aún puedes adjuntar fotos pegando un link de imagen externa)*
2. **Registra una Web App** en tu proyecto Firebase y copia sus credenciales en `.env.local` (usando `.env.example` como plantilla):
   ```bash
   cp .env.example .env.local
   ```
3. **Inicia sesión y selecciona tu proyecto con Firebase CLI**:
   ```bash
   npx -y firebase-tools@latest login
   npx -y firebase-tools@latest use <TU_FIREBASE_PROJECT_ID>
   ```
   *(También puedes actualizar `.firebaserc` con tu `projectId`.)*
4. **Compila y despliega en Firebase**:
   - Completo (Hosting + Firestore + Storage):
     ```bash
     npm run deploy
     ```
   - Solo plan gratuito Spark sin Cloud Storage (Hosting + Firestore):
     ```bash
     npm run deploy:spark
     ```

### Scripts disponibles
- `npm run dev`: desarrollo local usando `.env.local`.
- `npm run dev:demo`: vista previa local con datos de ejemplo y tiempo real entre pestañas.
- `npm run dev:emulators`: desarrollo local usando `.env.emulators`.
- `npm run emulators`: inicia Firebase Emulators.
- `npm test`: ejecuta las pruebas unitarias.
- `npm run typecheck`: verifica tipos de TypeScript.
- `npm run build`: compila la aplicación para producción en `dist/`.
- `npm run deploy`: compila y despliega Hosting, reglas e índices (Firestore + Storage).
- `npm run deploy:spark`: compila y despliega solo Hosting y Firestore (ideal para plan Spark sin Storage).
- `npm run deploy:hosting`: despliega solo Firebase Hosting.
- `npm run deploy:rules`: despliega solo `firestore.rules`, `firestore.indexes.json` y `storage.rules`.

# Cartas de Navidad

Plataforma web en tiempo real para compartir los regalos que cada persona desea para Navidad, lista para desplegar en **Firebase Hosting + Cloud Firestore + Cloud Storage**.

## Funcionalidades
- Subir regalos deseados con nombre de la persona, regalo, notas/detalles, link del producto y foto (subida directa a Cloud Storage o URL externa).
- Sincronización en tiempo real (`onSnapshot` de Cloud Firestore): cuando alguien sube, edita o elimina un regalo, todas las demás personas lo ven al instante sin recargar la página.
- Directorio de personas con contador de regalos.

---

## Configuración de Firebase y Deploy

1. **En Firebase Console (`cartas-navidad-3202e`)**, asegúrate de tener habilitado:
   - **Authentication → Sign-in method → Anónimo**
   - **Cloud Firestore** (modo producción)
   - **Web App registrada** en Configuración del proyecto
   - **Cloud Storage** *(opcional: si usas el plan gratuito Spark sin Storage habilitado, usa `npm run deploy:spark` y adjunta fotos pegando URLs externas)*
2. **Despliega en Firebase**:
   - En Firebase Hosting, la app carga su configuración automáticamente desde `/__/firebase/init.json`.
   - Plan completo (Hosting + Firestore + Storage):
     ```powershell
     npm run deploy
     ```
   - Plan gratuito Spark sin Storage (Hosting + Firestore):
     ```powershell
     npm run deploy:spark
     ```
3. **Para desarrollo local (`npm run dev`)**:
   - Completa los campos vacíos en `.env.local` (o copia `.env.example` a `.env.local`) con la configuración de tu Web App de Firebase.

### Scripts disponibles
- `npm run dev`: desarrollo local usando `.env.local`.
- `npm test`: ejecuta las pruebas unitarias.
- `npm run typecheck`: verifica tipos de TypeScript.
- `npm run build`: compila la aplicación para producción en `dist/`.
- `npm run deploy`: compila y despliega Hosting, Firestore y Storage.
- `npm run deploy:spark`: compila y despliega solo Hosting y Firestore (ideal para plan Spark).
- `npm run deploy:hosting`: despliega solo Firebase Hosting.
- `npm run deploy:rules`: despliega solo `firestore.rules`, `firestore.indexes.json` y `storage.rules`.

# Reportes DGII · emmymc

App web para llevar facturas y preparar las declaraciones de la DGII según el registro de cada quien: persona física (606, 607, IT-1, IR-1), SRL (además IR-17 e IR-2) o RST (RS1, RS2, RS3).

- `index.html`, `estilos.css`, `app.js`: pantallas y cálculos.
- `acceso.js`: cuentas, datos y archivos en Firebase.
- `firestore.rules`: reglas de privacidad. Se pegan en Firebase › Firestore Database › Reglas.
- `firebase-config.js`: datos públicos del proyecto de Firebase.
- `lib/`: Firebase 13.5.1 y PDF.js 3.11.174.

Al cambiar la lista de archivos de la app, sube el número de `CACHE` en `sw.js`.

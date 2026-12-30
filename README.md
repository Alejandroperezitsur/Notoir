# Notoir — App de notas offline con Room

> Desarrollo de la aplicación por **Alejandro Pérez Vázquez**. Reconstruido a partir de código académico previo como proyecto propio con alcance acotado.

Aplicación Android nativa (Kotlin, Views, Room) para tomar notas personales de forma offline. Permite crear, editar, eliminar y fijar notas, con búsqueda rápida y persistencia local en SQLite a través de Room.

## Funcionalidades

- **Crear notas:** título y contenido.
- **Editar y eliminar:** modificaciones y borrado de notas existentes.
- **Fijar notas:** mantener notas importantes en la parte superior.
- **Buscar:** filtrar notas por título o contenido.
- **Persistencia local:** todos los datos se guardan en Room (SQLite) en el dispositivo.
- **Funciona sin conexión:** no requiere conexión a internet ni cuenta de usuario.

## Arquitectura

- **Capa de datos:** Room (entidad `Note`, DAO `NoteDao`, base de datos `AppDatabase`, repositorio `NoteRepository`).
- **Capa de presentación:** Views nativas de Android (`MainActivity`).
- **Persistencia:** SQLite a través de Room con migración automática.

## Pruebas

- Pruebas unitarias de `NoteRepository` con Mockito y JUnit.
- Cobertura de operaciones CRUD: insertar, obtener todas, eliminar, buscar.

## Cómo ejecutar

Requisitos: Android Studio, JDK 17, Android SDK.

```bash
# Clonar el repositorio
git clone https://github.com/Alejandroperezitsur/Notoir.git
cd Notoir

# Sincronizar dependencias
./gradlew sync

# Ejecutar pruebas unitarias
./gradlew testDebugUnitTest

# Compilar APK de depuración
./gradlew assembleDebug
```

## Límites

- No hay sincronización multi-dispositivo ni cuenta de usuario.
- Los datos permanecen en el dispositivo local; si se desinstala la app, se pierden las notas (a menos que se exporte manualmente).
- No hay formato de texto enriquecido ni adjuntos de imagen.
- Es una app de demostración para fines de portafolio; no está publicada en tiendas de aplicaciones.

## Decisiones técnicas

- **Room** para persistencia local confiable con consultas tipadas.
- **Kotlin** como lenguaje principal con corrutinas para operaciones asíncronas de base de datos.
- **Views nativas** en lugar de Compose para mantener la app ligera y compatible con dispositivos antiguos.

<!-- ENCABEZADO: logo, nombre, cambio de idioma y una frase sobre qué hace y para quién -->
<p align="center"><img src="logo_challenge.png" alt="Logo de Challenge for Change" width="180"></p>

# Priori Dique Chosica

[English](README.md) | **Español**

Sistema web y móvil para quienes cuidan los diques de protección contra huaicos de Lurigancho-Chosica (Lima, Perú): inspeccionarlos en campo, decidir cuáles atender primero y planificar el trabajo.

<!-- RESUMEN: la versión de 30 segundos para un reclutador -->
- **Problema:** decenas de diques repartidos en varias quebradas, sin un solo lugar donde ver su estado ni decidir dónde actuar primero.
- **Solución:** una app Android que funciona sin internet para los inspectores, una web para quien planifica y una API con base de datos geográfica detrás de ambas.
- **Contexto:** hecho para el Challenge for Change. Abarca todo el sistema: base de datos, API, web, app móvil, análisis geográfico y despliegue en la nube.
- **En cifras:** 81 estructuras en 7 quebradas, 49 pruebas automáticas, desplegado en Render y Supabase.

> Apoya decisiones humanas. No certifica seguridad estructural, no emite alertas oficiales y su visor de escenarios no es una predicción hidráulica.

<!-- DESTACADOS: cada línea se puede mostrar en el código -->
## Lo más importante

| | |
|---|---|
| **Funciona sin internet** | El inspector guarda inspecciones y fotos en el teléfono y las envía después, sin duplicar |
| **Prioridad explicable** | Una fórmula transparente, con versión y guardada en cada cálculo |
| **Trazable** | Cada corrección guarda quién, cuándo, por qué, antes y después, en una auditoría que la base de datos no deja modificar |
| **Datos honestos** | Ubicaciones, inspecciones y estimaciones de exposición llevan la etiqueta documentado, estimado o demostración |
| **81 estructuras cargadas** | De informes públicos (52 diques del informe de Contraloría 2024, más estructuras posteriores), con ubicación estimada donde las fuentes no la dan |

<!-- CAPTURAS: capturas reales de la app Android, de la carpeta capturas_app -->
## La app móvil

| Ingreso | Diques asignados | Ficha del dique | Daño |
|---|---|---|---|
| <img src="capturas_app/01_ingreso.png" width="180"> | <img src="capturas_app/02_lista.png" width="180"> | <img src="capturas_app/03_ficha_dique.png" width="180"> | <img src="capturas_app/05_dano.png" width="180"> |
| **Material y erosión** | **Acceso de maquinaria** | **Fotos** | **Mis envíos** |
| <img src="capturas_app/06_material_erosion.png" width="180"> | <img src="capturas_app/08_maquinaria.png" width="180"> | <img src="capturas_app/09a_fotos.png" width="180"> | <img src="capturas_app/11_mis_envios.png" width="180"> |

<!-- FUNCIONES: todo lo que cada app permite hacer, pantalla por pantalla -->
## Qué hace cada app

**Web, para quien planifica** (12 secciones)

| Sección | Qué hace |
|---|---|
| Tablero | Resumen del estado de los diques y de los trabajos en curso |
| Mapa | Todas las estructuras en el mapa, con su estado y detalle |
| Inventario | Registrar y editar estructuras, con motivo en cada cambio; descarga en Excel |
| Ficha del dique | Historia completa de una estructura: inspecciones, fotos, prioridad, trabajos; descarga en PDF |
| Encargar inspecciones | Enviar inspecciones a los inspectores, con plazo e indicaciones |
| Revisar inspecciones | Revisar lo que enviaron los inspectores, ver las fotos, validar o corregir con motivo |
| Prioridades | Ranking según la fórmula, con el motivo cuando un dique no tiene puntaje; registrar decisiones justificadas; descarga en Excel |
| Trabajos (intervenciones) | Planificar y seguir reparaciones; terminar un trabajo exige verificarlo en campo antes de que el dique vuelva a contar como operativo |
| Rutas de maquinaria | Elegir diques y obtener una ruta por calles para vehículos pesados desde la base, con el orden de visita |
| Simulador de huaico | Recorrido animado cuesta abajo desde uno o varios diques, con las viviendas de la zona |
| Historial de cambios | Quién cambió qué, cuándo y por qué, con el antes y el después |
| Usuarios y configuración | Crear cuentas por rol, cambiar contraseñas, fijar la base de las rutas |

**App Android, para el inspector de campo**

Inicia sesión una vez y luego trabaja sin internet: lista de diques asignados, ficha del dique, un formulario de inspección guiado (especialista acompañante, daño, colmatación y erosión en escala de 0 a 3, camino de acceso, acceso de maquinaria y último punto al que llega un vehículo, fotos por tipo, GPS y observaciones) y una pantalla "Mis envíos" que muestra lo que falta enviar.

<!-- DIAGRAMA: las partes del sistema y en qué momento entra cada tecnología -->
## Arquitectura

```mermaid
flowchart LR
    I([Inspector]) --> M["App Android<br/>React Native + Expo"]
    M <--> L[("Almacenamiento del teléfono<br/>SQLite")]
    P([Planificador]) --> W["Web<br/>React + Mantine + MapLibre"]
    M -- "envía cuando hay internet" --> A["API REST<br/>Node.js + Fastify"]
    W --> A
    SH["Paquete compartido<br/>fórmula de prioridad + esquemas Zod"] -.-> A
    SH -.-> W
    A --> D[("PostgreSQL + PostGIS")]
    A --> S[("Fotos privadas<br/>S3")]
    A --> R["Rutas por calles<br/>openrouteservice / Valhalla"]
    G["Análisis geográfico<br/>Python"] -- "datos iniciales" --> D
```

<!-- TECNOLOGÍAS: cada librería, la carpeta o archivo donde se importa y qué hace ahí -->
## Tecnologías

| Tecnología | Dónde se usa | Para qué |
|---|---|---|
| TypeScript | API, web, móvil | Un solo lenguaje con tipos en todo el sistema |
| Node.js + Fastify | `apps/api` | API REST, CORS, límite de intentos de ingreso (10 por minuto) |
| postgres (postgres.js) | `apps/api/src/db.ts` | Consultas SQL parametrizadas, sin ORM |
| Zod | `packages/shared/src/schemas.ts`, `apps/api` | Validar cada dato que entra |
| Argon2 (`@node-rs/argon2`) + JWT (`jose`) | `apps/api/src/auth.ts` | Proteger contraseñas, manejar sesiones y enlaces de carga de corta duración |
| PostgreSQL + PostGIS | `apps/api/migrations` | Datos y ubicaciones |
| S3 (Supabase Storage) | `apps/api/src/storage.ts` | Fotos privadas; disco local en desarrollo |
| ExcelJS, PDFKit | `apps/api/src/routes/reports.ts` | Reportes en Excel y PDF |
| React + Mantine | `apps/web` | Interfaz del planificador |
| TanStack Query | `apps/web/src/pages` | Traer y refrescar datos del servidor |
| MapLibre | páginas de mapa, rutas, escenarios y ficha del dique en `apps/web` | Mapas sin pago de licencias |
| React Native + Expo | `apps/mobile` | App Android |
| expo-sqlite | `apps/mobile/src/db.ts` | Cola de envíos sin internet |
| expo-crypto | `apps/mobile/src/sync.ts` | SHA-256 de cada foto antes de enviarla |
| Expo SecureStore | `apps/mobile/src/api.ts` | Guardar la sesión de forma segura |
| Expo Location e ImagePicker | `apps/mobile/src/screens/Inspection.tsx` | GPS y fotos |
| Python (rasterio, shapely, pyproj) | `tools/geodata` | Cauces, ubicaciones estimadas, población expuesta |
| Vitest | `apps/api`, `packages/shared` | 49 pruebas automáticas |
| Docker Compose | `infra` | Base de datos local |
| GitHub Actions | `.github/workflows` | Consulta diaria que mantiene despierto el alojamiento gratuito |
| Render + Supabase | nube | Alojamiento en planes gratuitos |

<!-- SECCIONES DESPLEGABLES: clic para abrir. Detalle para un entrevistador técnico: cómo funciona cada parte, por qué y qué archivo leer -->
## Cómo funciona y por qué

<details>
<summary><b>Cómo se calcula la prioridad de un dique</b></summary>

```
E = (D + C + A) / 9     daño, colmatación y erosión activa, cada uno de 0 a 3
X = N / Nmax            personas expuestas, comparado con el dique más expuesto
P = E × X
```

- Si falta D, C o A, no se calcula la prioridad y se muestra el motivo.
- Cada recálculo se guarda como un lote nuevo que no se modifica, así un ranking antiguo se puede explicar después.
- P es un índice relativo, no una probabilidad de falla. La urgencia operativa se registra aparte y no cambia P.

**Por qué:** una fórmula simple se puede explicar a quien decide y revisar después. Código: `packages/shared/src/priority.ts`, `apps/api/src/services/priority.ts`.
</details>

<details>
<summary><b>Cómo funciona el envío sin internet</b></summary>

```mermaid
sequenceDiagram
    participant Teléfono
    participant API
    Teléfono->>Teléfono: guarda inspección y fotos en SQLite
    Note over Teléfono: después, con conexión
    Teléfono->>API: envía la inspección con un identificador local único
    API-->>Teléfono: confirmada (reenviar no duplica)
    Teléfono->>API: pide enlace de carga y envía cada foto con su SHA-256
    API-->>Teléfono: confirmada
    Teléfono->>API: envía correcciones con su motivo
```

**Por qué:** en las quebradas no siempre hay señal. Nada se borra del teléfono hasta que el servidor confirma, y una foto que falla no frena su inspección. Código: `apps/mobile/src/sync.ts`.
</details>

<details>
<summary><b>Cómo se arma la ruta de visitas</b></summary>

1. openrouteservice (perfil de vehículo pesado) si hay clave.
2. Si no, el servidor público de Valhalla (perfil camión).
3. Si ninguno responde, líneas rectas con un aviso claro.

Sin servicio de calles, el orden de visita usa vecino más cercano más 2-opt. El planificador puede cambiarlo a mano, indicando el motivo.

**Por qué:** la ruta nunca debe detener el sistema, y el acceso de la maquinaria igual necesita que una persona lo confirme en campo. Código: `apps/api/src/services/routing.ts`.
</details>

<details>
<summary><b>Cómo se estimaron ubicaciones y población expuesta</b></summary>

El informe de origen lista los diques sin coordenadas, así que se estimaron:
- Cauces a partir de un modelo de elevación de 30 m (dirección de flujo D8).
- Coordenadas documentadas de las mallas como puntos de referencia.
- Personas expuestas con las edificaciones de OpenStreetMap en el corredor aguas abajo, por un factor de ocupación y el tamaño promedio del hogar.

Cada estimación aparece etiquetada en la app y se puede reemplazar con datos de campo, dejando registro. Es una estimación geográfica, no un modelo hidráulico. Código: `tools/geodata`.
</details>

<details>
<summary><b>Seguridad y roles</b></summary>

- Tres roles: administrador, planificador e inspector. El inspector solo ve lo que tiene asignado.
- El usuario se vuelve a consultar en cada petición, así una cuenta desactivada pierde acceso al instante.
- La seguridad por filas está activada y los roles públicos de la base no tienen permisos: solo la API llega a los datos (`apps/api/migrations/003_bloquear_api_publica.sql`).
- La auditoría, los lotes de prioridad y las estimaciones de exposición están protegidos con triggers de la base contra cambios y borrados.
- Los enlaces para subir fotos vencen en 15 minutos y se verifica la integridad del archivo. Para descargar se necesita sesión y permiso sobre el dique.
</details>

<!-- HABILIDADES: lo que este código demuestra, con las palabras de las ofertas de empleo. Base para un CV -->
<details>
<summary><b>Habilidades que muestra este proyecto</b></summary>

- **Backend:** diseño de API REST con Node.js, Fastify y TypeScript; validación de datos con Zod; endpoints idempotentes; generación de reportes PDF y Excel.
- **Datos y SIG:** diseño de esquemas PostgreSQL y migraciones SQL; datos espaciales con PostGIS; auditoría y registros inalterables con triggers; análisis geoespacial en Python (rasterio, shapely, pyproj) sobre modelos de elevación y datos de OpenStreetMap.
- **Móvil:** React Native con Expo; diseño offline-first con cola local en SQLite y sincronización; cámara, GPS y almacenamiento seguro.
- **Frontend:** aplicación React de una sola página con Mantine, TanStack Query y mapas interactivos con MapLibre.
- **Seguridad:** control de acceso por roles, contraseñas con Argon2, sesiones JWT, límite de intentos, seguridad por filas, verificación de integridad de archivos con SHA-256.
- **Integración:** APIs de rutas de terceros con respaldo (openrouteservice, Valhalla); almacenamiento de objetos compatible con S3.
- **Algoritmos:** orden de ruta por vecino más cercano más 2-opt; dirección de flujo D8 sobre un modelo de terreno.
- **Pruebas y herramientas:** pruebas automáticas de API y unitarias con Vitest; monorepo con npm workspaces; Docker Compose; GitHub Actions; despliegue en la nube con Render y Supabase.
- **Producto:** convertir informes públicos en un modelo de datos que funciona; reglas de decisión transparentes y explicables; etiquetado claro de los datos estimados.
</details>

<details>
<summary><b>Qué comprueban las pruebas automáticas</b></summary>

49 pruebas: 40 de la API contra una base de datos real (`apps/api/test/api.test.ts`) y 9 unitarias de la fórmula (`packages/shared/src/priority.test.ts`).

- **Acceso:** se rechaza la contraseña incorrecta y la falta de sesión; un usuario desactivado pierde acceso al instante; el inspector solo llega a lo asignado.
- **Inspecciones:** enviar dos veces no duplica; los valores fuera de rango se rechazan; se ignora la prioridad enviada por el cliente.
- **Prioridad:** la fórmula coincide con el ejemplo documentado; con datos faltantes no se calcula; los cálculos pasados no se pueden alterar.
- **Operación:** terminar una reparación no marca el dique como operativo; rutas, reportes Excel y PDF; verificación de fotos.
</details>

<details>
<summary><b>Decisiones de diseño</b></summary>

| Decisión | Razón |
|---|---|
| TypeScript en todo | Fórmula y validaciones compartidas entre API y web |
| Fastify con SQL directo | Ligero, y el SQL queda claro y legible |
| PostGIS | Los datos son geográficos |
| MapLibre | Sin licencias de mapas |
| Solo Android, instalado por APK | Uso real sin internet, sin necesidad de tienda |
| Planes gratuitos y herramientas estándar | Presupuesto cero, y se puede migrar a un alojamiento de pago o municipal sin reescribir |

Lista completa: [decisiones de implementación](docs/especificacion/00_TRANSFERENCIA/04_DECISIONES_DE_IMPLEMENTACION.md).
</details>

<details>
<summary><b>Límites y siguientes pasos</b></summary>

- Las ubicaciones de los diques son estimadas y falta verificarlas con GPS en campo.
- Los criterios de daño necesitan revisión de un especialista.
- El visor de escenarios muestra un corredor por relieve, no profundidad, velocidad ni tiempo de llegada.
- El alojamiento gratuito se duerme cuando no se usa.

Detalle: [estado y limitaciones](docs/especificacion/00_TRANSFERENCIA/03_ESTADO_Y_LIMITACIONES.md).
</details>

<details>
<summary><b>Ejecutarlo en tu computadora</b></summary>

Requisitos: Node 20 o superior (desarrollado con Node 22) y Docker Desktop.

```bash
npm install
npm run db:up                      # PostGIS en localhost:5433
cp .env.example .env.local         # valores locales
cd apps/api
ENV_FILE=.env.local npm run migrate
ENV_FILE=.env.local npm run seed   # carga 81 estructuras y crea usuarios
ENV_FILE=.env.local npm run dev    # API en http://localhost:3000
# en otra terminal, desde la raíz del repositorio
npm run dev -w apps/web            # web en http://localhost:5173
```

La carga inicial lee las contraseñas de `SEED_ADMIN_PASSWORD`, `SEED_PLANNER_PASSWORD` y `SEED_INSPECTOR_PASSWORD`; si faltan, las genera al azar y las guarda en `credenciales-iniciales.txt`, que git ignora.

Pruebas: `npm test`. Las pruebas de la API usan una base PostGIS de prueba aparte, indicada en un archivo `.env.test` en la raíz del repositorio, y primero vacían sus tablas. Para generar el APK (JDK 17 y SDK de Android): `cd apps/mobile && npm install && npx expo prebuild -p android`, y luego `gradlew assembleRelease` dentro de `android`.
</details>

<!-- MÁS DOCUMENTACIÓN: la especificación completa detrás del código -->
## Más documentación

[Especificación completa](docs/especificacion).

<!-- LICENCIA: qué pueden hacer otros con este código -->
## Licencia

[MIT](LICENSE).

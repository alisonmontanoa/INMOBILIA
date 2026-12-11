# INMOBILIA — Plataforma de Gestión Inmobiliaria

**INMOBILIA** es una aplicación web de gestión inmobiliaria desarrollada con React y TypeScript. Permite visualizar propiedades, administrar publicaciones inmobiliarias, gestionar usuarios y atender consultas de potenciales clientes desde una interfaz moderna, intuitiva y responsiva.

El proyecto fue desarrollado como Proyecto Final de la asignatura **Tecnologías Web II (SIS-215)**.

---

## Descripción del proyecto

INMOBILIA ofrece una plataforma digital para la publicación y administración de bienes raíces, diferenciando los permisos de acceso según el tipo de usuario.

Su interfaz utiliza un diseño elegante y minimalista, con una identidad visual coherente tanto en la sección pública como en el entorno administrativo.

## Tecnologías utilizadas

| Tecnología | Utilización |
|---|---|
| React | Desarrollo de interfaces |
| TypeScript | Tipado estático |
| Vite | Entorno de desarrollo y compilación |
| React Router DOM | Navegación y rutas protegidas |
| Supabase | Backend, autenticación y base de datos |
| Supabase Storage | Almacenamiento de fotografías |
| Fetch API | Consumo de servicios REST |
| CSS3 | Diseño y estilos responsivos |
| Lucide React | Iconografía |

##  Funcionalidades principales

### Sección pública
- Landing page informativa.
- Catálogo de propiedades inmobiliarias.
- Visualización de detalles de cada inmueble.
- Galería de fotografías.
- Información de precios, ubicación y características.
- Formulario de consultas sobre propiedades.

### Autenticación y usuarios
- Registro e inicio de sesión.
- Autenticación mediante JWT a través de Supabase.
- Persistencia de sesión.
- Cierre de sesión.
- Control de acceso según roles.

### Panel administrativo
- Panel principal con estadísticas.
- Gestión de propiedades.
- Registro, edición y eliminación de inmuebles.
- Administración de fotografías principales y secundarias.
- Gestión de usuarios y roles.
- Administración de consultas de clientes.

### Seguridad
- Rutas protegidas.
- Restricción de funcionalidades según roles.
- Validación de formularios.
- Manejo de errores y mensajes al usuario.
- Integración con políticas de seguridad de Supabase.

### Experiencia de usuario
- Diseño responsivo.
- Interfaz consistente.
- Navegación intuitiva.
- Etiquetas y elementos semánticos.
- Optimización SEO y metadatos por página.

## Roles del sistema

| Rol | Permisos |
|---|---|
| Administrador | Gestionar propiedades, usuarios y consultas. |
| Invitado | Iniciar sesión y visualizar propiedades. |

## Estructura del proyecto

```text
INMOBILIA/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── styles/
│   └── types/
├── .env
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/alisonmontanoa/INMOBILIA.git
```

### 2. Ingresar al directorio

```bash
cd INMOBILIA
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
VITE_SUPABASE_URL=TU_URL_DE_SUPABASE
VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA_DE_SUPABASE
```

Reemplazar los valores de ejemplo por las credenciales públicas correspondientes al proyecto de Supabase.

**Importante:** No publicar archivos `.env` ni claves privadas en GitHub.

### 5. Ejecutar en desarrollo

```bash
npm run dev
```

### 6. Compilar para producción

```bash
npm run build
```

## Despliegue

La aplicación está preparada para su despliegue en **Vercel**, utilizando GitHub como repositorio del código fuente y Supabase como servicio backend.

- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

---

**INMOBILIA** — Soluciones digitales para la gestión inmobiliaria.
# Manual de Uso - Sistema de Capacitación AxionPOS

## 🎯 Descripción General
Sistema digital para gestionar capacitaciones del software AxionPOS. Permite registrar sesiones de capacitación, marcar tareas completadas y generar reportes en PDF.

## 📱 Acceso a la Aplicación
- **Web**: Abre tu navegador en: https://sedna-forms.preview.emergentagent.com
- **Móvil/Tablet**: La misma URL funciona en dispositivos móviles

## 🚀 Flujo de Trabajo

### 1. CREAR NUEVA CAPACITACIÓN

**Pantalla Principal → "Nueva Capacitación"**

#### Paso 1: Datos del Cliente
Completa el formulario con:
- ✅ **Nombre Cliente*** (obligatorio)
- ✅ **RUT*** (obligatorio) - Formato: 12.345.678-9
- Nombre Local
- Giro
- Dirección
- Teléfono
- AnyDesk
- Correo
- Puntos (infraestructura)
- Balanzas

#### Paso 2: Tipo de POS
Selecciona entre:
- **Lite**
- **Pro**
- **Full**

#### Paso 3: Información de Capacitación
- ✅ **Nombre del Capacitador*** (obligatorio)
- Fecha y Hora de Inicio (se genera automáticamente)

Presiona **"Continuar a Módulos"**

---

### 2. LLENAR MÓDULOS DE CAPACITACIÓN

Se mostrarán 3 módulos disponibles:
1. **Módulo Balanzas** (6 tareas)
2. **Punto de Venta (POS)** (55 tareas)
3. **Administración y Gestión** (119 tareas)

#### Para cada módulo:

1. **Toca el módulo** que deseas completar
2. Verás la lista de todas las tareas del módulo
3. Para cada tarea, marca:
   - ☑️ **Aplica**: Si esta tarea aplica para este cliente/tipo de POS
   - ☑️ **Entregado**: Si el capacitador ya entregó/enseñó esta tarea
   - ☑️ **Adquirido**: Si el cliente entendió/adquirió el conocimiento

#### Acciones Rápidas:
- **"Todos Aplica"**: Marca todas las tareas como "Aplica"
- **"Ninguno Aplica"**: Desmarca todas las tareas de "Aplica"
- **"Todos Entregado"**: Marca todas como "Entregado"
- **"Ninguno Entregado"**: Desmarca todas de "Entregado"

#### ⚠️ Advertencia Importante:
Si una tarea tiene **"Aplica" ✅** pero **"Entregado" ❌**, aparecerá una advertencia:
> "⚠️ Aplica pero no entregado"

Esto impedirá cerrar la capacitación hasta que se corrija.

4. **Presiona "Guardar y Volver"** cuando termines el módulo
5. Repite para los demás módulos

---

### 3. FINALIZAR CAPACITACIÓN

Una vez completados los módulos necesarios:

1. **Presiona "Finalizar y Generar PDF"**
2. El sistema valida:
   - ✅ No debe haber tareas con "Aplica=Sí" pero "Entregado=No"
   - Si hay errores, te mostrará cuántas tareas tienen problemas
3. Si todo está correcto:
   - ✅ Se marca la capacitación como "Completada"
   - ✅ Se registra fecha y hora de finalización
   - ✅ **Se genera el PDF automáticamente**

#### 📄 Archivo PDF Generado:
- **Nombre**: `capacitacion_[nombre_cliente]_[id].pdf`
- **Ubicación**: `/app/backend/pdfs/`
- **Contenido**:
  - Datos completos del cliente
  - Información de capacitación
  - Todas las tareas de los 3 módulos
  - Estado de cada tarea (Aplica/Entregado/Adquirido)

---

### 4. CONSULTAR HISTORIAL

**Pantalla Principal → "Consultar Historial"**

1. Ingresa el **RUT del cliente**
2. Presiona **"Buscar"**
3. Verás todas las capacitaciones de ese cliente:
   - Nombre del cliente
   - Estado (Completado / En Proceso)
   - Tipo de POS
   - Capacitador
   - Fecha

4. **Toca una capacitación** para ver detalles:
   - Información general
   - Estadísticas por módulo
   - **Botón "Descargar PDF"** (si está completada)

---

## 📊 Reglas de Validación

### ❌ NO SE PUEDE CERRAR la capacitación si:
- Existe **al menos 1 tarea** con:
  - "Aplica" = ✅ SÍ
  - "Entregado" = ❌ NO

**Razón**: Si aplica pero no se entregó, es responsabilidad del capacitador completarla.

### ✅ SE PUEDE CERRAR la capacitación cuando:
- Todas las tareas con "Aplica=Sí" también tienen "Entregado=Sí"
- O ninguna tarea tiene "Aplica=Sí"

---

## 🎯 Casos de Uso Comunes

### Caso 1: Cliente con POS Lite (pocas funciones)
1. Marca solo las tareas básicas como "Aplica"
2. Marca esas mismas como "Entregado"
3. El cliente marca "Adquirido" (opcional)
4. Finaliza y genera PDF

### Caso 2: Cliente con POS Full (todas las funciones)
1. Marca todas las tareas como "Aplica"
2. Ve módulo por módulo marcando "Entregado"
3. Finaliza cuando todo esté entregado
4. Genera PDF

### Caso 3: Consultar capacitaciones anteriores
1. Busca por RUT
2. Ve el historial completo
3. Descarga PDFs de capacitaciones anteriores

---

## 💡 Consejos

✅ **Para Capacitadores:**
- Usa "Acciones Rápidas" para ahorrar tiempo
- Marca "Entregado" conforme avanzas
- No dejes tareas en "Aplica pero no entregado"

✅ **Para Clientes:**
- Solo marca "Adquirido" cuando realmente entiendas la tarea
- No afecta si no adquieres todo (se puede reagendar)

✅ **Para Administradores:**
- Usa la búsqueda por RUT para hacer seguimiento
- Los PDFs quedan guardados permanentemente
- Puedes ver estadísticas por módulo

---

## 🔧 Información Técnica

### Stack Tecnológico
- **Backend**: FastAPI (Python)
- **Frontend**: React.js
- **Base de Datos**: MongoDB
- **Generación PDF**: ReportLab

### Estructura del Proyecto
```
/app/
├── backend/
│   ├── server.py           # API y lógica de negocio
│   ├── requirements.txt    # Dependencias Python
│   ├── pdfs/              # PDFs generados
│   └── .env               # Variables de entorno
├── frontend/
│   ├── src/
│   │   ├── App.js         # Componente principal
│   │   └── pages/         # Páginas de la aplicación
│   │       ├── Home.js
│   │       ├── NewTraining.js
│   │       ├── ModuleEditor.js
│   │       ├── History.js
│   │       └── TrainingDetails.js
│   ├── public/
│   │   └── axion-logo.png # Logo AxionPOS
│   └── package.json       # Dependencias Node.js
└── README.md
```

### Base de Datos
- Todas las capacitaciones se guardan en MongoDB
- Se puede buscar por RUT del cliente
- Historial completo disponible

### PDFs
- Se generan automáticamente al completar
- Se guardan en: `/app/backend/pdfs/`
- Nombre: `capacitacion_[nombre]_[id].pdf`

### API Endpoints
- `GET /api/` - Health check
- `POST /api/trainings` - Crear capacitación
- `GET /api/trainings/{id}` - Obtener capacitación
- `PUT /api/trainings/{id}` - Actualizar capacitación
- `POST /api/trainings/{id}/complete` - Finalizar y generar PDF
- `GET /api/trainings/rut/{rut}` - Buscar por RUT
- `GET /api/trainings/{id}/pdf` - Descargar PDF

---

## 🚀 Instalación y Configuración

### Backend

1. Instalar dependencias:
```bash
cd backend
pip install -r requirements.txt
```

2. Configurar variables de entorno (`.env`):
```
MONGO_URL=mongodb://localhost:27017/
DB_NAME=axionpos_trainings
CORS_ORIGINS=*
```

3. Ejecutar servidor:
```bash
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

### Frontend

1. Instalar dependencias:
```bash
cd frontend
yarn install
```

2. Configurar variables de entorno (`.env`):
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

3. Ejecutar aplicación:
```bash
yarn start
```

La aplicación estará disponible en `http://localhost:3000`

---

## 📞 Soporte

Si tienes problemas:
1. Verifica que todos los campos obligatorios estén llenos
2. Asegúrate de no tener tareas con "Aplica pero no entregado"
3. Revisa que el RUT esté en formato correcto
4. Verifica que MongoDB esté corriendo
5. Revisa los logs del backend para errores

---

## 📝 Módulos y Tareas

### Módulo Balanzas (6 tareas)
1. Explicación sobre el concepto MODULO BALANZA
2. Carga del MODULO BALANZA automático
3. SELECCIONAR BALANZA
4. VER ARTICULOS
5. CREAR ARTICULOS
6. ENVIAR

### Punto de Venta - POS (55 tareas)
Incluye: Presentación, componentes del sistema, operaciones básicas, funciones especiales (F1-F12), generación de archivos, gestión de artículos, modos especiales, botoneras, medios de pago y cuadratura de caja.

### Administración y Gestión (119 tareas)
Incluye: BackOffice, reglas generales, gestión de permisos, inventarios, facturación, abastecimiento, clientes y proveedores, informes y estadísticas, informes de caja, y armado de promociones.

---

## 🎉 ¡Listo!

Ahora puedes digitalizar todas tus capacitaciones AxionPOS de forma fácil y profesional.

**Sistema de Capacitación AxionPOS v1.0**
© 2025 AxionPOS

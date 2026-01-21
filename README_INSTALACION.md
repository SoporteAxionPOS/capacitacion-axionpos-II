# Sistema de Capacitación AxionPOS

## 📦 Contenido del Paquete

Este archivo ZIP contiene el sistema completo de capacitación AxionPOS:

```
sistema_capacitacion_axionpos/
├── backend/                 # API FastAPI con Python
│   ├── server.py           # Servidor principal
│   ├── requirements.txt    # Dependencias Python
│   └── .env               # Variables de entorno (ejemplo)
├── frontend/               # Aplicación React
│   ├── src/               # Código fuente
│   │   ├── pages/         # Páginas de la aplicación
│   │   └── App.js         # Componente principal
│   ├── public/
│   │   └── axion-logo.png # Logo AxionPOS
│   ├── package.json       # Dependencias Node.js
│   └── .env              # Variables de entorno (ejemplo)
├── MANUAL_SISTEMA.md      # Manual completo de uso
└── README.md              # Este archivo
```

## 🚀 Instalación Rápida

### Requisitos Previos

- **Python 3.8+** ([Descargar](https://www.python.org/downloads/))
- **Node.js 16+** ([Descargar](https://nodejs.org/))
- **MongoDB** ([Descargar](https://www.mongodb.com/try/download/community))
- **Yarn** (opcional, pero recomendado): `npm install -g yarn`

### Paso 1: Instalar MongoDB

1. Descarga e instala MongoDB Community Edition
2. Inicia el servicio MongoDB:
   - **Windows**: Se inicia automáticamente
   - **Linux/Mac**: `sudo systemctl start mongod`

### Paso 2: Configurar Backend

```bash
# 1. Navega a la carpeta backend
cd backend

# 2. Crea un entorno virtual Python (recomendado)
python -m venv venv

# 3. Activa el entorno virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 4. Instala las dependencias
pip install -r requirements.txt

# 5. Verifica el archivo .env (ya está configurado)
# MONGO_URL=mongodb://localhost:27017/
# DB_NAME=axionpos_trainings
# CORS_ORIGINS=*

# 6. Inicia el servidor
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

El backend estará disponible en: `http://localhost:8001`

### Paso 3: Configurar Frontend

Abre una **nueva terminal** (deja el backend corriendo):

```bash
# 1. Navega a la carpeta frontend
cd frontend

# 2. Instala las dependencias
yarn install
# O si prefieres npm:
# npm install

# 3. Verifica el archivo .env (ya está configurado)
# REACT_APP_BACKEND_URL=http://localhost:8001

# 4. Inicia la aplicación
yarn start
# O con npm:
# npm start
```

La aplicación se abrirá automáticamente en: `http://localhost:3000`

## ✅ Verificar Instalación

1. **Backend**: Abre `http://localhost:8001/api/` en tu navegador
   - Deberías ver: `{"message":"AxionPOS Training System API"}`

2. **Frontend**: Abre `http://localhost:3000`
   - Deberías ver la pantalla principal con el logo AxionPOS

3. **MongoDB**: Verifica que esté corriendo:
   ```bash
   # Linux/Mac:
   sudo systemctl status mongod
   
   # Windows: Abre "Servicios" y busca "MongoDB"
   ```

## 📱 Uso de la Aplicación

Consulta el archivo **MANUAL_SISTEMA.md** para instrucciones detalladas sobre cómo usar el sistema.

### Flujo Básico:

1. **Crear Capacitación**: Click en "Nueva Capacitación"
2. **Llenar Datos**: Completa información del cliente
3. **Editar Módulos**: Marca tareas como Aplica/Entregado/Adquirido
4. **Finalizar**: Genera PDF automáticamente
5. **Consultar**: Busca capacitaciones por RUT

## 🔧 Solución de Problemas

### Backend no inicia

```bash
# Verifica que MongoDB esté corriendo
sudo systemctl status mongod  # Linux/Mac
# O verifica en Servicios (Windows)

# Verifica que Python y las dependencias estén instaladas
python --version
pip list | grep fastapi
```

### Frontend no inicia

```bash
# Limpia caché y reinstala
rm -rf node_modules
yarn install
# O
npm install
```

### Error de conexión entre Frontend y Backend

1. Verifica que el backend esté corriendo en el puerto 8001
2. Verifica el archivo `frontend/.env`:
   ```
   REACT_APP_BACKEND_URL=http://localhost:8001
   ```
3. Reinicia ambos servicios

### Error al generar PDF

1. Verifica que reportlab esté instalado:
   ```bash
   pip install reportlab
   ```
2. Verifica que la carpeta `backend/pdfs/` exista y tenga permisos de escritura

## 📊 Estructura de la Base de Datos

El sistema crea automáticamente la base de datos `axionpos_trainings` con la colección `trainings`.

Cada documento de capacitación incluye:
- Datos del cliente (nombre, RUT, dirección, etc.)
- Información de capacitación (capacitador, fechas)
- 3 módulos con sus tareas:
  - Módulo Balanzas (6 tareas)
  - Punto de Venta POS (55 tareas)
  - Administración y Gestión (119 tareas)

## 🌐 Despliegue en Producción

### Opción 1: Servidor Tradicional

1. **Backend**:
   ```bash
   # Usa un servidor de producción
   pip install gunicorn
   gunicorn -w 4 -k uvicorn.workers.UvicornWorker server:app --bind 0.0.0.0:8001
   ```

2. **Frontend**:
   ```bash
   # Construye para producción
   yarn build
   # Sirve con nginx o cualquier servidor web
   ```

### Opción 2: Docker

Crea un `Dockerfile` para cada servicio y usa `docker-compose` para orquestar.

### Opción 3: Servicios en la Nube

- **Backend**: Heroku, AWS Lambda, Google Cloud Run
- **Frontend**: Netlify, Vercel, AWS S3 + CloudFront
- **Base de Datos**: MongoDB Atlas (gratis hasta 512MB)

## 🔐 Seguridad en Producción

Antes de desplegar:

1. Cambia el CORS en `backend/.env`:
   ```
   CORS_ORIGINS=https://tudominio.com
   ```

2. Usa HTTPS en producción

3. Configura autenticación si es necesario

4. Usa variables de entorno seguras

## 📞 Soporte

Para más información consulta:
- **Manual de Usuario**: MANUAL_SISTEMA.md
- **Documentación API**: http://localhost:8001/docs (cuando el backend esté corriendo)

## 📝 Licencia

Sistema de Capacitación AxionPOS v1.0
© 2025 AxionPOS

---

¡Gracias por usar el Sistema de Capacitación AxionPOS! 🎉

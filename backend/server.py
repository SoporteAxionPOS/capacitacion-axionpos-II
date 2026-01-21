from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class Task(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    aplica: bool = False
    entregado: bool = False
    adquirido: bool = False

class Module(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    tasks: List[Task] = []

class Training(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    # Datos del Cliente
    client_name: str
    rut: str
    local_name: Optional[str] = None
    giro: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    anydesk: Optional[str] = None
    email: Optional[str] = None
    points: Optional[str] = None
    balances: Optional[str] = None
    
    # Tipo de POS
    pos_type: str  # Lite, Pro, Full
    
    # Información de Capacitación
    trainer_name: str
    start_datetime: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    end_datetime: Optional[datetime] = None
    
    # Módulos
    modules: List[Module] = []
    
    # Estado
    completed: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TrainingCreate(BaseModel):
    client_name: str
    rut: str
    local_name: Optional[str] = None
    giro: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    anydesk: Optional[str] = None
    email: Optional[str] = None
    points: Optional[str] = None
    balances: Optional[str] = None
    pos_type: str
    trainer_name: str

class TrainingUpdate(BaseModel):
    modules: List[Module]


# Default modules and tasks
def get_default_modules():
    return [
        Module(
            name="Módulo Balanzas",
            tasks=[
                Task(name="Explicación sobre el concepto MODULO BALANZA"),
                Task(name="Carga del MODULO BALANZA automático"),
                Task(name="MODULO BALANZA/PESTAÑA BALANZA - SELECCIONAR BALANZA"),
                Task(name="MODULO BALANZA/PESTAÑA ARTICULOS - VER ARTICULOS"),
                Task(name="MODULO BALANZA/PESTAÑA ARTICULOS - CREAR ARTICULOS"),
                Task(name="MODULO BALANZA/PESTAÑA ARTICULOS - ENVIAR"),
            ]
        ),
        Module(
            name="Punto de Venta (POS)",
            tasks=[
                Task(name="Presentación del Instructor y de la empresa"),
                Task(name="Identificación y definición de los componentes del sistema (computador, impresora, gaveta, teclado, mouse)"),
                Task(name="Encendido de los equipos"),
                Task(name="Explicación sobre el concepto POS"),
                Task(name="Carga del Punto de venta automático"),
                Task(name="Agregar un artículo por código PLU y código barra"),
                Task(name="Eliminar un artículo por código PLU y código barra"),
                Task(name="Agregar un artículo por buscador"),
                Task(name="Eliminar un artículo por buscador"),
                Task(name="Agregar más de un artículo"),
                Task(name="Eliminar más de un artículo"),
                Task(name="Consultar precio de un artículo"),
                Task(name="Descuento al total de la venta"),
                Task(name="Seleccionar Boleta (Control+B)"),
                Task(name="Seleccionar Factura (Control+F)"),
                Task(name="Seleccionar Nota de Crédito (solo clientes con factura electrónica)"),
                Task(name="Seleccionar Guía de Despacho (solo clientes con factura electrónica)"),
                Task(name="Medios de Pago para una venta"),
                Task(name="Combinar medios de pago"),
                Task(name="Anulación de una venta en curso"),
                Task(name="F1 - Botón venta Auxiliar, Creación de una segunda venta sin perder la venta en curso"),
                Task(name="Navegar entre ventas abiertas"),
                Task(name="F2 – Transbank (solo si cliente esta autorizado)"),
                Task(name="F3 – Buscar Documento"),
                Task(name="F4 - Descuentos"),
                Task(name="F5 – Nueva Venta"),
                Task(name="F7 – Buscar y Consultar"),
                Task(name="F8 - Agregar un artículo por medio de la función F8 o Lápiz"),
                Task(name="F9 - Buscar clientes"),
                Task(name="F10 – Ingresos y Egresos"),
                Task(name="Ingresos - Egresos"),
                Task(name="F11 - Abrir Gaveta/ Informe de CAF restantes"),
                Task(name="F12 - Cambio de usuario"),
                Task(name="Abono de Clientes"),
                Task(name="Otras Funciones - Generar Archivo de ventas"),
                Task(name="Generar Archivo de cierre (solo si es central/sucursal)"),
                Task(name="Inf X Grupo"),
                Task(name="Inf. X Vendedor"),
                Task(name="Inf. X Articulo"),
                Task(name="Otras Funciones - Crear articulos: boton Nuevo"),
                Task(name="Boton Buscar"),
                Task(name="Ficha del producto"),
                Task(name="Nombre, Grupo, Familia, Subfamilia"),
                Task(name="Codigo de barras"),
                Task(name="Stock Articulos"),
                Task(name="Opciones de costos y precios"),
                Task(name="Tipo de producto"),
                Task(name="Mermas"),
                Task(name="Grabar / cerrar"),
                Task(name="Otras Funciones - Activar/Desactivar modo stock"),
                Task(name="Otras Funciones - Activar/Desactivar Modo cambio de precios"),
                Task(name="Botonera multiplicador"),
                Task(name="Botonera de accesos rapido"),
                Task(name="Botonera de documentos"),
                Task(name="Ingreso a la ventana de medios de pago"),
                Task(name="Cobro/vuelto"),
                Task(name="Cuadratura de Caja"),
            ]
        ),
        Module(
            name="Administración y Gestión",
            tasks=[
                Task(name="Explicación sobre el concepto BACKOFFICE/ADM GESTION"),
                Task(name="Carga del BACKOFFICE/ADM GESTION automático"),
                Task(name="REGLAS GENERALES/EMPRESA - DATOS EMPRESA"),
                Task(name="REGLAS GENERALES/EMPRESA - SUCURSALES"),
                Task(name="CLIENTES Y PROVEEDORES - DATOS CLIENTES"),
                Task(name="CLIENTES Y PROVEEDORES - INFORMACION COMERCIAL"),
                Task(name="PERSONAL"),
                Task(name="BODEGAS POR SUCURSAL"),
                Task(name="MAESTRO DE ARCHIVOS - BANCOS"),
                Task(name="MAESTRO DE ARCHIVOS - CREAR MESAS"),
                Task(name="MAESTRO DE ARCHIVOS - COBRANZAS"),
                Task(name="MAESTRO DE ARCHIVOS - CONDICIONES DE VENTA"),
                Task(name="MAESTRO DE ARCHIVOS - TARJETAS"),
                Task(name="GESTION DE PERMISOS - LISTA DE USUARIOS"),
                Task(name="GESTION DE PERMISOS - USUARIO Y CONTRASEÑA"),
                Task(name="GESTION DE PERMISOS - CAMBIO CONTRASEÑA"),
                Task(name="GESTION DE PERMISOS - TIPO DE USUARIO"),
                Task(name="GESTION DE PERMISOS - MODULOS"),
                Task(name="GESTION DE PERMISOS - SECCIONES"),
                Task(name="GESTION DE PERMISOS - PERMISOS"),
                Task(name="GESTION DE PERMISOS - ACTIVAR SEGURIDAD"),
                Task(name="GESTION DE PERMISOS - COPIAR PERFIL DE USUARIO"),
                Task(name="INVENTARIOS - ICONOS - FICHA DE PRODUCTO"),
                Task(name="INVENTARIOS - ICONOS - FICHA EXPRESS"),
                Task(name="INVENTARIOS - ICONOS - NUEVO"),
                Task(name="INVENTARIOS - ICONOS - GUARDAR"),
                Task(name="INVENTARIOS - ICONOS - ELIMINAR"),
                Task(name="INVENTARIOS - ICONOS - GRUPO FAMILIA SUBFAMILIA"),
                Task(name="INVENTARIOS - ICONOS - AJUSTES O MODIFICACIONES DE STOCK"),
                Task(name="INVENTARIOS - ICONOS - ATRÁS ADELANTE"),
                Task(name="INVENTARIOS - ICONOS - BUSCAR"),
                Task(name="INVENTARIOS - ICONOS - EXCEL"),
                Task(name="INVENTARIOS - ICONOS - SALIR"),
                Task(name="INVENTARIOS - LISTA DE PRECIOS - ABRIR LISTA DE PRECIOS"),
                Task(name="INVENTARIOS - LISTA DE PRECIOS - MANTENIMIENTO"),
                Task(name="INVENTARIOS - HERRAMIENTAS - INICIALIZAR INVENTARIOS"),
                Task(name="INVENTARIOS - HERRAMIENTAS - REHACER INVENTARIOS"),
                Task(name="INVENTARIOS - HERRAMIENTAS - HISTORICO DE INVENTARIOS"),
                Task(name="INVENTARIOS - HERRAMIENTAS - ACTUALIZACION DE STOCK Y PRECIOS"),
                Task(name="INVENTARIOS - HERRAMIENTAS - CARGAR LISTA DE PROVEEDORES"),
                Task(name="INVENTARIOS - HERRAMIENTAS - IMPORTAR MAESTRO DE PRODUCTOS"),
                Task(name="INVENTARIOS - HERRAMIENTAS - REPLICAR MAESTRO DE PRODUCTOS"),
                Task(name="INVENTARIOS - HERRAMIENTAS - CONSULTA DE STOCK POR BODEGA"),
                Task(name="INVENTARIOS - HERRAMIENTAS - CONFIGURACION DE ENCUESTAS"),
                Task(name="FACTURACION/ARCHIVO - NUEVO DOCUMENTO DE VENTA"),
                Task(name="FACTURACION/ARCHIVO - GUARDAR DOCUMENTO"),
                Task(name="FACTURACION/ARCHIVO - RECUPERAR DOCUMENTO"),
                Task(name="FACTURACION/ARCHIVO - LIMPIAR CONTENIDO DE LA VENTANA ACTIVA"),
                Task(name="FACTURACION/ARCHIVO - ANULAR DOCUMENTO"),
                Task(name="FACTURACION/ARCHIVO - IMPRIMIR"),
                Task(name="FACTURACION/ARCHIVO - DESHABILITAR DOCUMENTOS PENDIENTES"),
                Task(name="FACTURACION/ARCHIVO - CIERRE DE CAJA"),
                Task(name="FACTURACION/ARCHIVO - INGRESO DE PAGO DE CLIENTES"),
                Task(name="FACTURACION/ARCHIVO - SALIR DEL SISTEMA"),
                Task(name="FACTURACION/EDICION - SELECCIÓN DE PRODUCTOS F7"),
                Task(name="FACTURACION/EDICION - LINEA MANUAL F8"),
                Task(name="FACTURACION/EDICION - SELECCIONA VENDEDOR F6"),
                Task(name="FACTURACION/EDICION - SELECCIONA CLIENTE F9"),
                Task(name="FACTURACION/EDICION - ELIMINAR ITEMS SELECCIONADOS"),
                Task(name="FACTURACION/EDICION - ELIMINAR ITEMS NO SELECCIONADOS"),
                Task(name="FACTURACION/EDICION - CALCULADORA"),
                Task(name="FACTURACION/DOCUMENTO EN PROCESO - CLIENTE"),
                Task(name="FACTURACION/DOCUMENTO EN PROCESO - VENDEDOR"),
                Task(name="FACTURACION/DOCUMENTO EN PROCESO - MONEDA"),
                Task(name="FACTURACION/DOCUMENTO EN PROCESO - BODEGA"),
                Task(name="FACTURACION/DOCUMENTO EN PROCESO - DESTINO"),
                Task(name="FACTURACION/DOCUMENTO EN PROCESO - EMICION"),
                Task(name="FACTURACION/DOCUMENTO EN PROCESO - VENCIMIENTO"),
                Task(name="FACTURACION/DOCUMENTO EN PROCESO - TIPO DOCUMENTO"),
                Task(name="FACTURACION/DOCUMENTO EN PROCESO - TOTALES DEL DOCUMENTO"),
                Task(name="FACTURACION/TIPO DOCUMENTO - BOLETA ELECTRONICA E INTERNA"),
                Task(name="FACTURACION/TIPO DOCUMENTO - FACTURA ELECTRONICA E INTERNA"),
                Task(name="FACTURACION/TIPO DOCUMENTO - GUIA DE DESPACHO ELECTRONICA E INTERNA"),
                Task(name="FACTURACION/TIPO DOCUMENTO - NOTA DE CREDITO ELECTRONICA E INTERNA"),
                Task(name="FACTURACION/TIPO DOCUMENTO - FACTURA EXENTA"),
                Task(name="FACTURACION/TIPO DOCUMENTO - COTIZACION"),
                Task(name="FACTURACION/BOTONES - GUIAS POR LOTE"),
                Task(name="FACTURACION/BOTONES - BUSCAR"),
                Task(name="FACTURACION/BOTONES - PENDIENTES"),
                Task(name="FACTURACION/BOTONES - GLOSA"),
                Task(name="FACTURACION/INFORMACION COMPLEMENTARIA - INFORMACION DEL CLIENTE"),
                Task(name="FACTURACION/INFORMACION COMPLEMENTARIA - COMPLEMENTOS DE LA VENTA"),
                Task(name="FACTURACION/INFORMACION COMPLEMENTARIA - NUEVA VENTA"),
                Task(name="FACTURACION/INFORMACION COMPLEMENTARIA - AGREGAR ARTICULOS F7"),
                Task(name="ABASTECIMIENTO/ICONOS - NUEVO DOCUMENTO F5"),
                Task(name="ABASTECIMIENTO/ICONOS - BUSCAR DOCUMENTO F3"),
                Task(name="ABASTECIMIENTO/ICONOS - GUARDAR F2"),
                Task(name="ABASTECIMIENTO/ICONOS - ELIMINAR"),
                Task(name="ABASTECIMIENTO/ICONOS - LIMPIAR VENTANA"),
                Task(name="ABASTECIMIENTO/ICONOS - IMPRIMIR"),
                Task(name="ABASTECIMIENTO/ICONOS - LINEA MANUAL F8"),
                Task(name="ABASTECIMIENTO/ICONOS - ELIMINAR SELECCIONADO"),
                Task(name="ABASTECIMIENTO/ICONOS - ELIMINAR NO SELECCIONADO"),
                Task(name="ABASTECIMIENTO/ARCHIVO - NUEVO DOCUMENTO F5"),
                Task(name="ABASTECIMIENTO/ARCHIVO - BUSCAR DOCUMENTO F3"),
                Task(name="ABASTECIMIENTO/ARCHIVO - GUARDAR F2"),
                Task(name="ABASTECIMIENTO/ARCHIVO - ELIMINAR"),
                Task(name="ABASTECIMIENTO/ARCHIVO - LIMPIAR VENTANA"),
                Task(name="ABASTECIMIENTO/ARCHIVO - IMPRIMIR"),
                Task(name="ABASTECIMIENTO/ARCHIVO - DESHABILITAR DOCUMENTOS PENDIENTES"),
                Task(name="ABASTECIMIENTO/ARCHIVO - DESBLOQUEAR FACTURAS PENDIENTES DE PAGO"),
                Task(name="ABASTECIMIENTO/ARCHIVO - AUTORIZAR ORDEN DE COMPRA"),
                Task(name="ABASTECIMIENTO/ARCHIVO - SALIR DEL SISTEMA"),
                Task(name="ABASTECIMIENTO/EDICION - INGRESAR PRODUCTOS F7"),
                Task(name="ABASTECIMIENTO/EDICION - LINEA MANUAL F8"),
                Task(name="ABASTECIMIENTO/EDICION - BUSCAR PROVEEDOR F9"),
                Task(name="CLIENTES Y PROVEEDORES/DOCUMENTOS - INGRESO DE CARGOS FACTURAS BOLETAS"),
                Task(name="CLIENTES Y PROVEEDORES/DOCUMENTOS - INGRESO FACTURAS MASIVO"),
                Task(name="CLIENTES Y PROVEEDORES/DOCUMENTOS - INGRESO DE ABONOS Y PAGOS"),
                Task(name="CLIENTES Y PROVEEDORES/DOCUMENTOS - PAGO GENERAL DE PROVEEDORES"),
                Task(name="CLIENTES Y PROVEEDORES - PROVEEDORES"),
                Task(name="CLIENTES Y PROVEEDORES - CLIENTES"),
                Task(name="CLIENTES Y PROVEEDORES - VENDEDORES"),
                Task(name="INFORMES Y ESTADISTICAS/CONSULTAS - DISEÑO DE CONSULTAS"),
                Task(name="INFORMES Y ESTADISTICAS/CONSULTAS - SELECCIONAR CONSULTA YA EXISTENTE"),
                Task(name="INFORMES Y ESTADISTICAS/PRODUCTOS - INFORME POR GUIAS DE DESPACHO"),
                Task(name="INFORMES Y ESTADISTICAS/PRODUCTOS - MERMAS DE PRODUCTO"),
                Task(name="INFORMES Y ESTADISTICAS/PRODUCTOS - INFORME DE VENTAS"),
                Task(name="INFORMES Y ESTADISTICAS/PRODUCTOS - RANKING DE PRODUCTOS"),
                Task(name="INFORMES Y ESTADISTICAS/VENTAS - CLIENTES"),
                Task(name="INFORMES Y ESTADISTICAS/VENTAS - VENDEDORES"),
                Task(name="INFORMES Y ESTADISTICAS/VENTAS - ANALISIS DE RENTABILIDAD"),
                Task(name="INFORMES Y ESTADISTICAS/COMPRAS - COMPRAS POR PROVEEDOR"),
                Task(name="INFORMES Y ESTADISTICAS/COMPRAS - PRODUCTOS PENDIENTES DE RECEPCION"),
                Task(name="INFORMES DE CAJA - INFORME DE CAJA POR CAJERO"),
                Task(name="INFORMES DE CAJA - RESUMEN DE CIERRES"),
                Task(name="INFORMES DE CAJA - RESUMEN DE ACCESOS"),
                Task(name="INFORMES DE CAJA - INFORME DE CAJA POR VENDEDOR"),
                Task(name="ARMADO DE PROMOCIONES - RECETARIO DE PRODUCTOS"),
                Task(name="ARMADO DE PROMOCIONES - ARMADO DE PRODUCTOS"),
                Task(name="ARMADO DE PROMOCIONES - DESARMADO DE PRODUCTOS"),
            ]
        )
    ]


# Generate PDF
def generate_pdf(training: Training, pdf_path: str):
    doc = SimpleDocTemplate(pdf_path, pagesize=letter)
    story = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=18,
        textColor=colors.HexColor('#1E90FF'),
        spaceAfter=30,
        alignment=1  # Center
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#1E90FF'),
        spaceAfter=12
    )
    
    # Title
    story.append(Paragraph("REPORTE DE CAPACITACIÓN AXIONPOS", title_style))
    story.append(Spacer(1, 0.3*inch))
    
    # Client Information
    story.append(Paragraph("INFORMACIÓN DEL CLIENTE", heading_style))
    client_data = [
        ["Cliente:", training.client_name],
        ["RUT:", training.rut],
        ["Local:", training.local_name or "N/A"],
        ["Giro:", training.giro or "N/A"],
        ["Dirección:", training.address or "N/A"],
        ["Teléfono:", training.phone or "N/A"],
        ["AnyDesk:", training.anydesk or "N/A"],
        ["Correo:", training.email or "N/A"],
        ["Puntos:", training.points or "N/A"],
        ["Balanzas:", training.balances or "N/A"],
    ]
    
    client_table = Table(client_data, colWidths=[2*inch, 4*inch])
    client_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#E6F3FF')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey)
    ]))
    story.append(client_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Training Information
    story.append(Paragraph("INFORMACIÓN DE CAPACITACIÓN", heading_style))
    training_data = [
        ["Tipo de POS:", training.pos_type],
        ["Capacitador:", training.trainer_name],
        ["Inicio:", training.start_datetime.strftime("%d/%m/%Y %H:%M")],
        ["Finalización:", training.end_datetime.strftime("%d/%m/%Y %H:%M") if training.end_datetime else "En proceso"],
    ]
    
    training_table = Table(training_data, colWidths=[2*inch, 4*inch])
    training_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#E6F3FF')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey)
    ]))
    story.append(training_table)
    story.append(Spacer(1, 0.4*inch))
    
    # Modules and Tasks
    for module in training.modules:
        story.append(PageBreak())
        story.append(Paragraph(f"MÓDULO: {module.name.upper()}", heading_style))
        story.append(Spacer(1, 0.2*inch))
        
        # Tasks table
        task_data = [["#", "Tarea", "Aplica", "Entregado", "Adquirido"]]
        for idx, task in enumerate(module.tasks, 1):
            task_data.append([
                str(idx),
                task.name,
                "✓" if task.aplica else "✗",
                "✓" if task.entregado else "✗",
                "✓" if task.adquirido else "✗"
            ])
        
        task_table = Table(task_data, colWidths=[0.5*inch, 3.5*inch, 0.8*inch, 1*inch, 1*inch])
        task_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1E90FF')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('ALIGN', (2, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('FONTSIZE', (0, 1), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F0F8FF')])
        ]))
        story.append(task_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Module Statistics
        total_tasks = len(module.tasks)
        aplica_count = sum(1 for t in module.tasks if t.aplica)
        entregado_count = sum(1 for t in module.tasks if t.entregado)
        adquirido_count = sum(1 for t in module.tasks if t.adquirido)
        
        stats_text = f"<b>Resumen:</b> Total: {total_tasks} | Aplica: {aplica_count} | Entregado: {entregado_count} | Adquirido: {adquirido_count}"
        story.append(Paragraph(stats_text, styles['Normal']))
        story.append(Spacer(1, 0.2*inch))
    
    doc.build(story)


# API Routes
@api_router.get("/")
async def root():
    return {"message": "AxionPOS Training System API"}

@api_router.post("/trainings", response_model=Training)
async def create_training(input: TrainingCreate):
    training_dict = input.model_dump()
    training_obj = Training(**training_dict)
    
    # Add default modules
    training_obj.modules = get_default_modules()
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = training_obj.model_dump()
    doc['start_datetime'] = doc['start_datetime'].isoformat()
    doc['created_at'] = doc['created_at'].isoformat()
    
    _ = await db.trainings.insert_one(doc)
    return training_obj

@api_router.get("/trainings/{training_id}", response_model=Training)
async def get_training(training_id: str):
    training_doc = await db.trainings.find_one({"id": training_id}, {"_id": 0})
    
    if not training_doc:
        raise HTTPException(status_code=404, detail="Training not found")
    
    # Convert ISO string timestamps back to datetime objects
    if isinstance(training_doc['start_datetime'], str):
        training_doc['start_datetime'] = datetime.fromisoformat(training_doc['start_datetime'])
    if training_doc.get('end_datetime') and isinstance(training_doc['end_datetime'], str):
        training_doc['end_datetime'] = datetime.fromisoformat(training_doc['end_datetime'])
    if isinstance(training_doc['created_at'], str):
        training_doc['created_at'] = datetime.fromisoformat(training_doc['created_at'])
    
    return Training(**training_doc)

@api_router.put("/trainings/{training_id}", response_model=Training)
async def update_training(training_id: str, update: TrainingUpdate):
    training_doc = await db.trainings.find_one({"id": training_id}, {"_id": 0})
    
    if not training_doc:
        raise HTTPException(status_code=404, detail="Training not found")
    
    # Update modules
    update_data = {
        "modules": [m.model_dump() for m in update.modules]
    }
    
    await db.trainings.update_one(
        {"id": training_id},
        {"$set": update_data}
    )
    
    # Fetch updated training
    updated_doc = await db.trainings.find_one({"id": training_id}, {"_id": 0})
    
    # Convert ISO string timestamps back to datetime objects
    if isinstance(updated_doc['start_datetime'], str):
        updated_doc['start_datetime'] = datetime.fromisoformat(updated_doc['start_datetime'])
    if updated_doc.get('end_datetime') and isinstance(updated_doc['end_datetime'], str):
        updated_doc['end_datetime'] = datetime.fromisoformat(updated_doc['end_datetime'])
    if isinstance(updated_doc['created_at'], str):
        updated_doc['created_at'] = datetime.fromisoformat(updated_doc['created_at'])
    
    return Training(**updated_doc)

@api_router.post("/trainings/{training_id}/complete")
async def complete_training(training_id: str):
    training_doc = await db.trainings.find_one({"id": training_id}, {"_id": 0})
    
    if not training_doc:
        raise HTTPException(status_code=404, detail="Training not found")
    
    # Validate: Check for tasks with "aplica" but not "entregado"
    errors = []
    for module in training_doc['modules']:
        for task in module['tasks']:
            if task['aplica'] and not task['entregado']:
                errors.append(f"{module['name']}: {task['name']}")
    
    if errors:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "No se puede completar la capacitación. Hay tareas que aplican pero no fueron entregadas.",
                "count": len(errors),
                "tasks": errors[:10]  # Return first 10 errors
            }
        )
    
    # Mark as completed
    end_datetime = datetime.now(timezone.utc)
    await db.trainings.update_one(
        {"id": training_id},
        {
            "$set": {
                "completed": True,
                "end_datetime": end_datetime.isoformat()
            }
        }
    )
    
    # Fetch updated training for PDF generation
    updated_doc = await db.trainings.find_one({"id": training_id}, {"_id": 0})
    
    # Convert ISO string timestamps back to datetime objects
    if isinstance(updated_doc['start_datetime'], str):
        updated_doc['start_datetime'] = datetime.fromisoformat(updated_doc['start_datetime'])
    if updated_doc.get('end_datetime') and isinstance(updated_doc['end_datetime'], str):
        updated_doc['end_datetime'] = datetime.fromisoformat(updated_doc['end_datetime'])
    if isinstance(updated_doc['created_at'], str):
        updated_doc['created_at'] = datetime.fromisoformat(updated_doc['created_at'])
    
    training_obj = Training(**updated_doc)
    
    # Generate PDF
    pdf_filename = f"capacitacion_{training_obj.client_name.replace(' ', '_')}_{training_id}.pdf"
    pdf_path = ROOT_DIR / "pdfs" / pdf_filename
    generate_pdf(training_obj, str(pdf_path))
    
    return {
        "message": "Capacitación completada y PDF generado exitosamente",
        "pdf_filename": pdf_filename,
        "training": training_obj
    }

@api_router.get("/trainings/rut/{rut}")
async def get_trainings_by_rut(rut: str):
    trainings_cursor = db.trainings.find({"rut": rut}, {"_id": 0})
    trainings_list = await trainings_cursor.to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for training_doc in trainings_list:
        if isinstance(training_doc['start_datetime'], str):
            training_doc['start_datetime'] = datetime.fromisoformat(training_doc['start_datetime'])
        if training_doc.get('end_datetime') and isinstance(training_doc['end_datetime'], str):
            training_doc['end_datetime'] = datetime.fromisoformat(training_doc['end_datetime'])
        if isinstance(training_doc['created_at'], str):
            training_doc['created_at'] = datetime.fromisoformat(training_doc['created_at'])
    
    return [Training(**doc) for doc in trainings_list]

@api_router.get("/trainings/{training_id}/pdf")
async def download_pdf(training_id: str):
    training_doc = await db.trainings.find_one({"id": training_id}, {"_id": 0})
    
    if not training_doc:
        raise HTTPException(status_code=404, detail="Training not found")
    
    if not training_doc.get('completed'):
        raise HTTPException(status_code=400, detail="Training not completed yet")
    
    pdf_filename = f"capacitacion_{training_doc['client_name'].replace(' ', '_')}_{training_id}.pdf"
    pdf_path = ROOT_DIR / "pdfs" / pdf_filename
    
    if not pdf_path.exists():
        raise HTTPException(status_code=404, detail="PDF not found")
    
    return FileResponse(
        path=pdf_path,
        media_type='application/pdf',
        filename=pdf_filename
    )


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

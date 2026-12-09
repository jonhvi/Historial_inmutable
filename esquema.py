"""
esquema.py - Definición y validación de campos de admisión y egreso.
"""

from datetime import datetime


ESTADOS = [
    "Amazonas",
    "Anzoátegui",
    "Apure",
    "Aragua",
    "Barinas",
    "Bolívar",
    "Carabobo",
    "Cojedes",
    "Delta Amacuro",
    "Distrito Capital",
    "Falcón",
    "Guárico",
    "La Guaira",
    "Lara",
    "Mérida",
    "Miranda",
    "Monagas",
    "Nueva Esparta",
    "Portuguesa",
    "Sucre",
    "Táchira",
    "Trujillo",
    "Yaracuy",
    "Zulia",
    "Dependencias Federales",
    "Otro país",
]

SEXOS = ["Femenino", "Masculino"]

SERVICIOS = [
    "Emergencia",
    "Medicina Interna",
    "Cirugía General",
    "Pediatría",
    "Ginecología y Obstetricia",
    "Traumatología",
    "Cardiología",
    "Terapia Intensiva",
    "Otro",
]

TIPOS_SEGURO = [
    "Ninguno",
    "IVSS (Seguro Social Obligatorio)",
    "Seguro privado (póliza)",
    "Otro",
]

TIPOS_SALIDA = ["Curación", "Mejoría", "Muerte", "Otras causas"]
SI_NO = ["Sí", "No"]
ESTUDIOS = ["Ninguno", "Biopsia", "Autopsia"]


CAMPOS_ADMISION = [
    {
        "nombre": "cedula",
        "etiqueta": "Cédula de identidad",
        "seccion": "Identificación del paciente",
        "tipo": "cedula",
        "obligatorio": True,
    },
    {
        "nombre": "apellidos",
        "etiqueta": "Apellidos",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": True,
    },
    {
        "nombre": "nombres",
        "etiqueta": "Nombres",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": True,
    },
    {
        "nombre": "sexo",
        "etiqueta": "Sexo",
        "seccion": "Identificación del paciente",
        "tipo": "opcion",
        "obligatorio": True,
        "opciones": SEXOS,
    },
    {
        "nombre": "fecha_nacimiento",
        "etiqueta": "Fecha de nacimiento",
        "seccion": "Identificación del paciente",
        "tipo": "fecha",
        "obligatorio": True,
    },
    {
        "nombre": "lugar_nacimiento",
        "etiqueta": "Lugar de nacimiento",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": True,
    },
    {
        "nombre": "centro_nacimiento",
        "etiqueta": "Clínica u hospital de nacimiento",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": False,
    },
    {
        "nombre": "nacionalidad",
        "etiqueta": "Nacionalidad",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": True,
    },
    {
        "nombre": "procedencia",
        "etiqueta": "Procedencia por estado",
        "seccion": "Identificación del paciente",
        "tipo": "opcion",
        "obligatorio": True,
        "opciones": ESTADOS,
    },
    {
        "nombre": "direccion",
        "etiqueta": "Dirección actual completa",
        "seccion": "Contacto",
        "tipo": "texto",
        "obligatorio": True,
    },
    {
        "nombre": "telefono",
        "etiqueta": "Teléfono",
        "seccion": "Contacto",
        "tipo": "telefono",
        "obligatorio": True,
    },
    {
        "nombre": "emergencia_nombre",
        "etiqueta": "Avisar en caso de emergencia a",
        "seccion": "Contacto de emergencia",
        "tipo": "texto",
        "obligatorio": True,
    },
    {
        "nombre": "emergencia_parentesco",
        "etiqueta": "Parentesco",
        "seccion": "Contacto de emergencia",
        "tipo": "texto",
        "obligatorio": True,
    },
    {
        "nombre": "emergencia_direccion",
        "etiqueta": "Dirección del contacto",
        "seccion": "Contacto de emergencia",
        "tipo": "texto",
        "obligatorio": False,
    },
    {
        "nombre": "emergencia_telefono",
        "etiqueta": "Teléfono del contacto",
        "seccion": "Contacto de emergencia",
        "tipo": "telefono",
        "obligatorio": True,
    },
    {
        "nombre": "seguro_tipo",
        "etiqueta": "Tipo de seguro",
        "seccion": "Datos del seguro",
        "tipo": "opcion",
        "obligatorio": True,
        "opciones": TIPOS_SEGURO,
    },
    {
        "nombre": "seguro_entidad",
        "etiqueta": "Entidad aseguradora",
        "seccion": "Datos del seguro",
        "tipo": "texto",
        "obligatorio": False,
    },
    {
        "nombre": "seguro_numero",
        "etiqueta": "N° de afiliado o de póliza",
        "seccion": "Datos del seguro",
        "tipo": "codigo",
        "obligatorio": False,
    },
    {
        "nombre": "fecha_admision",
        "etiqueta": "Fecha de admisión",
        "seccion": "Datos del ingreso",
        "tipo": "fecha",
        "obligatorio": True,
    },
    {
        "nombre": "hora_admision",
        "etiqueta": "Hora de admisión",
        "seccion": "Datos del ingreso",
        "tipo": "hora",
        "obligatorio": True,
    },
    {
        "nombre": "servicio",
        "etiqueta": "Servicio",
        "seccion": "Datos del ingreso",
        "tipo": "opcion",
        "obligatorio": True,
        "opciones": SERVICIOS,
    },
    {
        "nombre": "fecha_admision_anterior",
        "etiqueta": "Fecha de admisión anterior",
        "seccion": "Datos del ingreso",
        "tipo": "fecha",
        "obligatorio": False,
    },
    {
        "nombre": "medico_admision",
        "etiqueta": "Médico de admisión",
        "seccion": "Responsables y firmas",
        "tipo": "texto",
        "obligatorio": False,
    },
    {
        "nombre": "jefe_servicio",
        "etiqueta": "Jefe de servicio",
        "seccion": "Responsables y firmas",
        "tipo": "texto",
        "obligatorio": False,
    },
    {
        "nombre": "jefe_departamento",
        "etiqueta": "Jefe del departamento (egreso)",
        "seccion": "Responsables y firmas",
        "tipo": "texto",
        "obligatorio": False,
    },
    {
        "nombre": "motivo_admision",
        "etiqueta": "Motivo de admisión",
        "seccion": "Datos clínicos",
        "tipo": "textolargo",
        "obligatorio": True,
    },
    {
        "nombre": "enfermedad_actual",
        "etiqueta": "Enfermedad actual",
        "seccion": "Datos clínicos",
        "tipo": "textolargo",
        "obligatorio": True,
    },
    {
        "nombre": "diagnostico_admision",
        "etiqueta": "Diagnóstico de admisión",
        "seccion": "Datos clínicos",
        "tipo": "textolargo",
        "obligatorio": True,
    },
]


CAMPOS_EGRESO = [
    {
        "nombre": "tipo_salida",
        "etiqueta": "Salida por",
        "seccion": "Salida",
        "tipo": "opcion",
        "obligatorio": True,
        "opciones": TIPOS_SALIDA,
    },
    {
        "nombre": "causa_otra",
        "etiqueta": "Especifique la causa",
        "seccion": "Salida",
        "tipo": "texto",
        "obligatorio": False,
    },
    {
        "nombre": "fecha_salida",
        "etiqueta": "Fecha de salida",
        "seccion": "Salida",
        "tipo": "fecha",
        "obligatorio": True,
    },
    {
        "nombre": "hora_salida",
        "etiqueta": "Hora de salida",
        "seccion": "Salida",
        "tipo": "hora",
        "obligatorio": True,
    },
    {
        "nombre": "autopsia_solicitada",
        "etiqueta": "Autopsia solicitada",
        "seccion": "Salida",
        "tipo": "opcion",
        "obligatorio": True,
        "opciones": SI_NO,
    },
    {
        "nombre": "diagnostico_final",
        "etiqueta": "Diagnóstico clínico final",
        "seccion": "Datos clínicos finales",
        "tipo": "textolargo",
        "obligatorio": True,
    },
    {
        "nombre": "intervencion_tratamiento",
        "etiqueta": "Intervención o tratamiento",
        "seccion": "Datos clínicos finales",
        "tipo": "textolargo",
        "obligatorio": True,
    },
    {
        "nombre": "estudio_anatomopatologico",
        "etiqueta": "Estudio anatomopatológico",
        "seccion": "Datos clínicos finales",
        "tipo": "opcion",
        "obligatorio": True,
        "opciones": ESTUDIOS,
    },
    {
        "nombre": "diagnostico_anatomopatologico",
        "etiqueta": "Diagnóstico anatomopatológico",
        "seccion": "Datos clínicos finales",
        "tipo": "textolargo",
        "obligatorio": False,
    },
]


CAMPOS_POR_TIPO = {
    "admision": CAMPOS_ADMISION,
    "egreso": CAMPOS_EGRESO,
}


def fecha_hora(fecha_str, hora_str):
    """Combina fecha (AAAA-MM-DD) y hora (HH:MM) en un objeto datetime."""
    if not fecha_str or not hora_str:
        raise ValueError("Fecha y hora son obligatorias.")
    return datetime.strptime(f"{fecha_str.strip()} {hora_str.strip()}", "%Y-%m-%d %H:%M")


def calcular_edad(fecha_nacimiento, fecha_referencia):
    """Calcula la edad en años entre dos fechas (AAAA-MM-DD)."""
    fn = datetime.strptime(str(fecha_nacimiento).strip(), "%Y-%m-%d")
    fr = datetime.strptime(str(fecha_referencia).strip(), "%Y-%m-%d")
    edad = fr.year - fn.year
    if (fr.month, fr.day) < (fn.month, fn.day):
        edad -= 1
    if edad < 0:
        raise ValueError("La fecha de referencia es anterior a la de nacimiento.")
    return edad


def buscar_campo(tipo, nombre):
    """Devuelve la definición de un campo para el tipo indicado o None."""
    for campo in CAMPOS_POR_TIPO.get(tipo, []):
        if campo["nombre"] == nombre:
            return campo
    return None


def valor_por_defecto(campo):
    """Devuelve un valor inicial sugerido para el campo."""
    if campo.get("tipo") == "opcion" and campo.get("opciones"):
        return campo["opciones"][0]
    return ""


def normalizar_valor(campo, valor):
    """Valida y normaliza un valor. Devuelve (limpio, mensaje_error)."""
    etiqueta = campo["etiqueta"]
    tipo = campo["tipo"]
    if not isinstance(valor, str):
        return None, f"'{etiqueta}' debe ser texto."
    limpio = valor.strip()
    if campo.get("obligatorio") and limpio == "":
        return None, f"'{etiqueta}' es obligatorio."
    if limpio == "":
        return "", None

    match tipo:
        case "cedula":
            if len(limpio) < 5 or not any(ch.isdigit() for ch in limpio):
                return None, f"'{etiqueta}' no tiene un formato válido."
        case "telefono":
            digitos = [ch for ch in limpio if ch.isdigit()]
            if len(digitos) < 7:
                return None, f"'{etiqueta}' debe tener al menos 7 dígitos."
        case "fecha":
            try:
                datetime.strptime(limpio, "%Y-%m-%d")
            except ValueError:
                return None, f"'{etiqueta}' debe tener el formato AAAA-MM-DD."
        case "hora":
            try:
                datetime.strptime(limpio, "%H:%M")
            except ValueError:
                return None, f"'{etiqueta}' debe tener el formato HH:MM."
        case "opcion":
            opciones = campo.get("opciones", [])
            if limpio not in opciones:
                return None, f"'{etiqueta}' debe ser una de las opciones: {', '.join(opciones)}."
        case _:
            pass

    return limpio, None


def _validar_conjunto(tipo, datos):
    """Valida y normaliza un diccionario completo, devolviendo (limpios, errores)."""
    errores = {}
    if not isinstance(datos, dict):
        errores["_general"] = "Los datos deben ser un diccionario."
        return {}, errores

    campos = CAMPOS_POR_TIPO[tipo]
    conocidos = {c["nombre"] for c in campos}
    for clave in datos:
        if clave not in conocidos:
            errores[clave] = f"Campo desconocido para {tipo}: '{clave}'."

    limpios = {}
    for campo in campos:
        nombre = campo["nombre"]
        if nombre not in datos:
            if campo.get("obligatorio"):
                errores[nombre] = f"Falta el campo obligatorio '{campo['etiqueta']}'."
            else:
                limpios[nombre] = ""
            continue
        limpio, err = normalizar_valor(campo, datos[nombre])
        if err:
            errores[nombre] = err
        else:
            limpios[nombre] = limpio

    return limpios, errores


def validar_admision(datos, ahora=None):
    """Valida los datos de admisión y devuelve (limpios, errores)."""
    limpios, errores = _validar_conjunto("admision", datos)
    if not errores and limpios.get("fecha_nacimiento") and limpios.get("fecha_admision"):
        try:
            fn = datetime.strptime(limpios["fecha_nacimiento"], "%Y-%m-%d")
            fa = datetime.strptime(limpios["fecha_admision"], "%Y-%m-%d")
            if fn > fa:
                errores["fecha_nacimiento"] = "No puede ser posterior a la fecha de admisión."
        except ValueError:
            pass
    return limpios, errores


def validar_egreso(datos, admision=None, ahora=None):
    """Valida los datos de egreso y devuelve (limpios, errores)."""
    limpios, errores = _validar_conjunto("egreso", datos)
    if (
        not errores
        and admision
        and admision.get("fecha_admision")
        and admision.get("hora_admision")
        and limpios.get("fecha_salida")
        and limpios.get("hora_salida")
    ):
        try:
            dt_adm = fecha_hora(admision["fecha_admision"], admision["hora_admision"])
            dt_sal = fecha_hora(limpios["fecha_salida"], limpios["hora_salida"])
            if dt_sal < dt_adm:
                errores["fecha_salida"] = "No puede ser anterior a la admisión."
        except ValueError:
            pass
    return limpios, errores


def exportar_esquema():
    """Devuelve una copia serializable del esquema de admisión y egreso."""
    return {
        "admision": [dict(c) for c in CAMPOS_ADMISION],
        "egreso": [dict(c) for c in CAMPOS_EGRESO],
    }
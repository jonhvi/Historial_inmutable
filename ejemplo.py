"""
ejemplo.py - Datos de ejemplo para probar el historial clínico inmutable.
"""

from datetime import datetime, timedelta

from cadena import (
    calcular_hash,
    crear_cadena_nueva,
    registrar_admision,
    registrar_correccion,
    registrar_egreso,
    registrar_nota,
)


def construir_ejemplo(operador="Jonh", base=None):
    """Crea una cadena de ejemplo con varios pacientes, ingresos, egresos, correcciones y notas."""
    inicio = base or datetime.now().replace(microsecond=0) - timedelta(days=20)
    t = inicio

    def paso(minutos=5):
        nonlocal t
        t = t + timedelta(minutes=minutos)
        return t.strftime("%Y-%m-%d %H:%M:%S")

    cadena = crear_cadena_nueva()

    # Paciente 1: ingreso 1 (con egreso, corrección y nota) + ingreso 2 (aún ingresado)
    adm1, _ = registrar_admision(
        cadena,
        {
            "cedula": "V-90000001",
            "apellidos": "Colmenares Rojas",
            "nombres": "María Fernanda",
            "sexo": "Femenino",
            "fecha_nacimiento": "1984-03-12",
            "lugar_nacimiento": "San Juan de los Morros",
            "centro_nacimiento": "Hospital Dr. Israel Ranuárez Balza",
            "nacionalidad": "Venezolana",
            "procedencia": "Guárico",
            "direccion": "Av. Bolívar, Edif. Los Pinos, Piso 3, Apto 3-B, San Juan de los Morros",
            "telefono": "0412-5550101",
            "emergencia_nombre": "Carlos Colmenares",
            "emergencia_parentesco": "Hermano",
            "emergencia_direccion": "Calle 5, Casa 12, San Juan de los Morros",
            "emergencia_telefono": "0414-5550102",
            "seguro_tipo": "IVSS (Seguro Social Obligatorio)",
            "seguro_entidad": "",
            "seguro_numero": "IVSS-4455001",
            "fecha_admision": "2026-11-12",
            "hora_admision": "08:30",
            "servicio": "Medicina Interna",
            "fecha_admision_anterior": "",
            "medico_admision": "Jonh",
            "jefe_servicio": "Dr. Luis Paredes",
            "jefe_departamento": "Dra. Carmen Salas",
            "motivo_admision": "Fiebre y dificultad para respirar de cuatro días de evolución.",
            "enfermedad_actual": (
                "Paciente refiere tos con expectoración, fiebre de 38.5 °C y dolor "
                "torácico al respirar desde hace cuatro días. Recibió paracetamol sin mejoría."
            ),
            "diagnostico_admision": "Neumonía adquirida en la comunidad.",
        },
        operador=operador,
        ahora=paso(10),
    )
    assert adm1 is not None

    registrar_egreso(
        cadena,
        adm1["indice"],
        {
            "tipo_salida": "Mejoría",
            "causa_otra": "",
            "fecha_salida": "2026-11-17",
            "hora_salida": "11:00",
            "autopsia_solicitada": "No",
            "diagnostico_final": "Neumonía adquirida en la comunidad, resuelta.",
            "intervencion_tratamiento": "Antibioticoterapia endovenosa por 5 días y oxigenoterapia.",
            "estudio_anatomopatologico": "Ninguno",
            "diagnostico_anatomopatologico": "",
        },
        operador=operador,
        ahora=paso(10),
    )

    registrar_correccion(
        cadena,
        adm1["indice"],
        {"telefono": "0412-5550110"},
        "El teléfono estaba mal transcrito.",
        operador=operador,
        ahora=paso(10),
    )

    registrar_nota(
        cadena,
        adm1["indice"],
        "Se indicó control ambulatorio en 15 días.",
        operador=operador,
    )

    registrar_admision(
        cadena,
        {
            "cedula": "V-90000001",
            "apellidos": "Colmenares Rojas",
            "nombres": "María Fernanda",
            "sexo": "Femenino",
            "fecha_nacimiento": "1984-03-12",
            "lugar_nacimiento": "San Juan de los Morros",
            "centro_nacimiento": "Hospital Dr. Israel Ranuárez Balza",
            "nacionalidad": "Venezolana",
            "procedencia": "Guárico",
            "direccion": "Av. Bolívar, Edif. Los Pinos, Piso 3, Apto 3-B, San Juan de los Morros",
            "telefono": "0412-5550110",
            "emergencia_nombre": "Carlos Colmenares",
            "emergencia_parentesco": "Hermano",
            "emergencia_direccion": "",
            "emergencia_telefono": "0414-5550102",
            "seguro_tipo": "IVSS (Seguro Social Obligatorio)",
            "seguro_entidad": "",
            "seguro_numero": "IVSS-4455001",
            "fecha_admision": "2026-11-30",
            "hora_admision": "16:45",
            "servicio": "Emergencia",
            "fecha_admision_anterior": "2026-11-12",
            "medico_admision": "Jonh",
            "jefe_servicio": "Dr. Marcos Rivas",
            "jefe_departamento": "Dra. Carmen Salas",
            "motivo_admision": "Dolor abdominal intenso desde la mañana.",
            "enfermedad_actual": "Dolor en fosa ilíaca derecha, náuseas y un vómito. Sin fiebre.",
            "diagnostico_admision": "Abdomen agudo, probable apendicitis.",
        },
        operador=operador,
        ahora=paso(10),
    )

    # Paciente 2: ingreso con egreso y corrección sobre el egreso
    adm2, _ = registrar_admision(
        cadena,
        {
            "cedula": "V-90000002",
            "apellidos": "Mendoza Ibarra",
            "nombres": "Luis Alberto",
            "sexo": "Masculino",
            "fecha_nacimiento": "1995-11-02",
            "lugar_nacimiento": "Maracay",
            "centro_nacimiento": "Hospital Central de Maracay",
            "nacionalidad": "Venezolana",
            "procedencia": "Aragua",
            "direccion": "Urb. Las Delicias, Calle 3, Casa 45, Maracay",
            "telefono": "0424-5550201",
            "emergencia_nombre": "Rosa Ibarra",
            "emergencia_parentesco": "Madre",
            "emergencia_direccion": "",
            "emergencia_telefono": "0414-5550202",
            "seguro_tipo": "Seguro privado (póliza)",
            "seguro_entidad": "Seguros Ejemplo C.A.",
            "seguro_numero": "POL-778899",
            "fecha_admision": "2026-11-23",
            "hora_admision": "21:10",
            "servicio": "Traumatología",
            "fecha_admision_anterior": "",
            "medico_admision": "Jonh",
            "jefe_servicio": "Dr. Andrés Ochoa",
            "jefe_departamento": "Dr. Rafael Peña",
            "motivo_admision": "Caída en motocicleta con dolor e impotencia funcional en la muñeca derecha.",
            "enfermedad_actual": (
                "Paciente sufre accidente de tránsito hace dos horas; refiere dolor intenso "
                "y deformidad en la muñeca derecha. No perdió el conocimiento."
            ),
            "diagnostico_admision": "Fractura de radio distal derecho.",
        },
        operador=operador,
        ahora=paso(10),
    )
    assert adm2 is not None

    egr2, _ = registrar_egreso(
        cadena,
        adm2["indice"],
        {
            "tipo_salida": "Curación",
            "causa_otra": "",
            "fecha_salida": "2026-11-25",
            "hora_salida": "10:30",
            "autopsia_solicitada": "No",
            "diagnostico_final": "Fractura de radio distal derecho, sin desplazamiento.",
            "intervencion_tratamiento": "Reducción cerrada e inmovilización con yeso por seis semanas.",
            "estudio_anatomopatologico": "Ninguno",
            "diagnostico_anatomopatologico": "",
        },
        operador=operador,
        ahora=paso(10),
    )
    assert egr2 is not None

    registrar_correccion(
        cadena,
        egr2["indice"],
        {
            "diagnostico_final": "Fractura de radio distal derecho, sin desplazamiento (tipo Colles)."
        },
        "Se precisa el tipo de fractura según el informe radiológico.",
        operador=operador,
        ahora=paso(10),
    )

    # Paciente 3: ingreso reciente sin egreso
    registrar_admision(
        cadena,
        {
            "cedula": "V-90000003",
            "apellidos": "Pérez Salazar",
            "nombres": "Ana Karina",
            "sexo": "Femenino",
            "fecha_nacimiento": "1999-07-21",
            "lugar_nacimiento": "Valencia",
            "centro_nacimiento": "Maternidad del Sur",
            "nacionalidad": "Venezolana",
            "procedencia": "Carabobo",
            "direccion": "Av. Universidad, Res. El Parque, Torre B, Piso 5, Valencia",
            "telefono": "0416-5550301",
            "emergencia_nombre": "Jorge Pérez",
            "emergencia_parentesco": "Padre",
            "emergencia_direccion": "",
            "emergencia_telefono": "0412-5550302",
            "seguro_tipo": "Ninguno",
            "seguro_entidad": "",
            "seguro_numero": "",
            "fecha_admision": "2026-12-01",
            "hora_admision": "07:15",
            "servicio": "Ginecología y Obstetricia",
            "fecha_admision_anterior": "",
            "medico_admision": "Jonh",
            "jefe_servicio": "Dra. Valeria Gómez",
            "jefe_departamento": "Dra. Carmen Salas",
            "motivo_admision": "Control de embarazo de 38 semanas con contracciones.",
            "enfermedad_actual": (
                "Gestante de 38 semanas con contracciones regulares cada 8 minutos desde la madrugada."
            ),
            "diagnostico_admision": "Embarazo de 38 semanas en trabajo de parto.",
        },
        operador=operador,
        ahora=paso(10),
    )

    return cadena


def cargar_ejemplo(cadena, operador="Jonh", ahora=None):
    """Agrega los bloques de ejemplo a una cadena existente y devuelve lista de errores."""
    base_dt = ahora if isinstance(ahora, datetime) else datetime.now().replace(microsecond=0)
    ejemplo_cadena = construir_ejemplo(operador=operador, base=base_dt - timedelta(days=20))
    for bloque in ejemplo_cadena[1:]:
        ultimo = cadena[-1]
        copia = dict(bloque)
        copia["indice"] = ultimo["indice"] + 1
        copia["hash_anterior"] = ultimo["hash"]
        copia["hash"] = calcular_hash(copia)
        cadena.append(copia)
    return []
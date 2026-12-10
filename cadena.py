"""
cadena.py - Lógica de la cadena de bloques del Historial Clínico Inmutable.

Cada acción sobre una historia clínica se guarda como un "bloque" (un diccionario)
que incluye el hash SHA-256 del bloque anterior. Si alguien modifica un bloque
pasado, su hash deja de coincidir y validar_cadena lo detecta.

Tipos de bloque:
    genesis     primer bloque de la cadena
    admision    Parte I de la historia clínica (un ingreso del paciente)
    egreso      Parte II (salida del paciente); cierra un ingreso
    correccion  cambia uno o más datos de una admisión o un egreso
    nota        comentario o aclaración sobre un registro

Nada se borra ni se sobrescribe: "cambiar un dato" significa agregar un bloque
de corrección con el valor anterior, el nuevo, el motivo y quién lo hizo. El dato
vigente se obtiene aplicando las correcciones, y el original siempre sigue en la cadena.

Las funciones registrar_* devuelven (bloque, errores). Si hay errores, el bloque es
None y errores es un diccionario {campo: mensaje} (la clave "_general" es para
errores que no son de un campo concreto).
"""

import hashlib
import json
import unicodedata
from datetime import datetime

import esquema


# ============================================================ hash y bloques
def calcular_hash(bloque):
    """Devuelve el hash SHA-256 de un bloque, como texto de 64 caracteres.

    Se calcula con todos los campos excepto "hash" (no puede incluirse a sí mismo).
    sort_keys=True fija el orden de las claves, también dentro de diccionarios
    anidados, para que el mismo bloque siempre produzca el mismo hash.
    """
    datos = {clave: valor for clave, valor in bloque.items() if clave != "hash"}
    texto = json.dumps(datos, sort_keys=True)
    return hashlib.sha256(texto.encode()).hexdigest()


def crear_bloque(indice, tipo, operador, contenido, hash_anterior, fecha=None):
    """Crea un bloque con sus campos comunes, el contenido propio de su tipo y su hash."""
    bloque = {
        "indice": indice,
        "fecha": fecha or datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "tipo": tipo,
        "operador": operador,
        "hash_anterior": hash_anterior,
    }
    bloque.update(contenido)
    bloque["hash"] = calcular_hash(bloque)
    return bloque


def crear_cadena_nueva():
    """Devuelve una cadena nueva con solo el bloque génesis (su hash_anterior es "0")."""
    return [crear_bloque(0, "genesis", "Sistema", {"descripcion": "Bloque génesis"}, "0")]


def validar_cadena(cadena):
    """Devuelve la lista de índices dañados (el bloque alterado y los siguientes).

    Para cada bloque se comprueba que su hash guardado coincida con el recalculado y
    que su hash_anterior coincida con el hash del bloque previo. Una vez detectado un
    bloque alterado, los posteriores se consideran dañados porque dependen de él.
    """
    danados = []
    cadena_rota = False
    for i, bloque in enumerate(cadena):
        hash_ok = bloque["hash"] == calcular_hash(bloque)
        enlace_ok = True
        if i > 0:
            enlace_ok = bloque["hash_anterior"] == cadena[i - 1]["hash"]
        if not hash_ok or not enlace_ok:
            cadena_rota = True
        if cadena_rota:
            danados.append(bloque["indice"])
    return danados


def alterar_bloque(cadena, indice, campo, valor):
    """Simula una manipulación: cambia un dato de un bloque SIN recalcular su hash.

    Sirve para demostrar que la validación detecta la alteración.
    Devuelve True si el campo existía y se modificó.
    """
    bloque = buscar_bloque(cadena, indice)
    if bloque is None:
        return False
    if "datos" in bloque and campo in bloque["datos"]:
        bloque["datos"][campo] = valor
        return True
    if campo in bloque and campo != "hash":
        bloque[campo] = valor
        return True
    return False


# ============================================================ consultas sobre la cadena
def buscar_bloque(cadena, indice):
    """Devuelve el bloque con ese índice, o None si no existe."""
    for bloque in cadena:
        if bloque["indice"] == indice:
            return bloque
    return None


def bloques_que_referencian(cadena, indice, tipo):
    """Bloques de un tipo que apuntan al bloque indicado, en orden de registro."""
    return [b for b in cadena if b.get("tipo") == tipo and b.get("referencia_bloque") == indice]


def datos_vigentes(cadena, indice):
    """Datos actuales de una admisión o un egreso: los originales más sus correcciones.

    El bloque original no se modifica; las correcciones se aplican en orden.
    """
    bloque = buscar_bloque(cadena, indice)
    if bloque is None:
        return None
    datos = dict(bloque["datos"])
    for correccion in bloques_que_referencian(cadena, indice, "correccion"):
        for campo, cambio in correccion["cambios"].items():
            datos[campo] = cambio["despues"]
    return datos


def egreso_de(cadena, indice_admision):
    """Devuelve el bloque de egreso de una admisión, o None si todavía está ingresado."""
    egresos = bloques_que_referencian(cadena, indice_admision, "egreso")
    return egresos[0] if egresos else None


def _edad_segura(datos):
    """Edad al ingreso, o None si las fechas no son válidas (por ejemplo, si el dato fue alterado)."""
    try:
        return esquema.calcular_edad(datos["fecha_nacimiento"], datos["fecha_admision"])
    except (KeyError, ValueError, TypeError):
        return None


def ficha(cadena, indice_admision):
    """Resumen completo de un ingreso: datos vigentes, egreso, correcciones y notas.

    Devuelve None si el índice no corresponde a una admisión.
    """
    admision = buscar_bloque(cadena, indice_admision)
    if admision is None or admision["tipo"] != "admision":
        return None
    datos = datos_vigentes(cadena, indice_admision)
    if datos is None:
        return None
    egreso = egreso_de(cadena, indice_admision)
    indices = [indice_admision] + ([egreso["indice"]] if egreso else [])

    # Correcciones y notas que apuntan a la admisión o a su egreso, en orden de registro.
    correcciones = [b for b in cadena if b.get("tipo") == "correccion" and b.get("referencia_bloque") in indices]
    notas = [b for b in cadena if b.get("tipo") == "nota" and b.get("referencia_bloque") in indices]

    return {
        "indice": indice_admision,
        "historia_n": admision["historia_n"],
        "ingreso_n": admision["ingreso_n"],
        "bloque_admision": admision,
        "admision": datos,
        "edad": _edad_segura(datos),
        "bloque_egreso": egreso,
        "egreso": datos_vigentes(cadena, egreso["indice"]) if egreso else None,
        "estado": "Egresado" if egreso else "Ingresado",
        "correcciones": correcciones,
        "notas": notas,
    }


def admisiones(cadena):
    """Lista de bloques de admisión, en orden."""
    return [b for b in cadena if b.get("tipo") == "admision"]


def pacientes(cadena):
    """Agrupa las admisiones por historia clínica (un paciente puede tener varios ingresos).

    Devuelve una lista de diccionarios con los datos vigentes del ingreso más reciente
    y la lista de índices de todos sus ingresos.
    """
    por_historia = {}
    for adm in admisiones(cadena):
        por_historia.setdefault(adm["historia_n"], []).append(adm["indice"])
    resultado = []
    for historia_n, indices in sorted(por_historia.items()):
        datos = datos_vigentes(cadena, indices[-1])
        if datos is None:
            continue
        resultado.append({
            "historia_n": historia_n,
            "cedula": datos["cedula"],
            "apellidos": datos["apellidos"],
            "nombres": datos["nombres"],
            "ingresos": indices,
        })
    return resultado


def _sin_tildes(texto):
    """Minúsculas y sin tildes, para buscar sin distinguir 'José' de 'jose'."""
    descompuesto = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in descompuesto if unicodedata.category(c) != "Mn")


def buscar(cadena, texto):
    """Índices de las admisiones cuyos datos vigentes contienen el texto buscado."""
    clave = _sin_tildes(texto.strip())
    if clave == "":
        return []
    encontrados = []
    for adm in admisiones(cadena):
        datos = datos_vigentes(cadena, adm["indice"])
        if datos is None:
            continue
        campos = [adm["historia_n"], datos["cedula"], datos["apellidos"], datos["nombres"],
                  datos["servicio"], datos["diagnostico_admision"], datos["telefono"]]
        if any(clave in _sin_tildes(str(c)) for c in campos):
            encontrados.append(adm["indice"])
    return encontrados


# ============================================================ registro de bloques
def _agregar(cadena, tipo, operador, contenido, fecha=None):
    """Agrega un bloque enlazado al último de la cadena."""
    ultimo = cadena[-1]
    bloque = crear_bloque(ultimo["indice"] + 1, tipo, operador, contenido, ultimo["hash"], fecha=fecha)
    cadena.append(bloque)
    return bloque


def _precondiciones(cadena, operador):
    """Comprobaciones comunes antes de registrar algo. Devuelve (operador_limpio, errores)."""
    errores = {}
    operador = " ".join(str(operador or "").split())
    if len(operador) < 3:
        errores["operador"] = "Indique el nombre del operador (mínimo 3 caracteres)."
    if validar_cadena(cadena):
        errores["_general"] = "La cadena tiene bloques alterados: no se pueden registrar datos nuevos."
    return operador, errores


def _numero_historia(cadena, cedula):
    """Número de historia del paciente: el que ya tiene (misma cédula) o uno nuevo."""
    mayor = 0
    for adm in admisiones(cadena):
        vigente = datos_vigentes(cadena, adm["indice"])
        if vigente and vigente["cedula"] == cedula:
            return adm["historia_n"]
        mayor = max(mayor, int(adm["historia_n"].split("-")[1]))
    return f"HC-{mayor + 1:06d}"


def registrar_admision(cadena, datos, operador, ahora=None):
    """Registra la Parte I (un ingreso). Devuelve (bloque, errores)."""
    operador, errores = _precondiciones(cadena, operador)
    limpios, errores_campos = esquema.validar_admision(datos, ahora)
    errores.update(errores_campos)
    if errores:
        return None, errores

    historia_n = _numero_historia(cadena, limpios["cedula"])
    ingreso_n = sum(1 for a in admisiones(cadena) if a["historia_n"] == historia_n) + 1
    contenido = {"historia_n": historia_n, "ingreso_n": ingreso_n, "datos": limpios}
    return _agregar(cadena, "admision", operador, contenido, fecha=ahora), {}


def registrar_egreso(cadena, referencia, datos, operador, ahora=None):
    """Registra la Parte II (salida) de un ingreso. Cada ingreso solo se cierra una vez."""
    operador, errores = _precondiciones(cadena, operador)
    admision = buscar_bloque(cadena, referencia)
    if admision is None or admision["tipo"] != "admision":
        errores["_general"] = "El bloque indicado no es una admisión."
        return None, errores
    if egreso_de(cadena, referencia) is not None:
        errores["_general"] = "Este ingreso ya tiene egreso. Para cambiar un dato, registre una corrección."
        return None, errores

    limpios, errores_campos = esquema.validar_egreso(
        datos, datos_vigentes(cadena, referencia), ahora)
    errores.update(errores_campos)
    if errores:
        return None, errores

    contenido = {"referencia_bloque": referencia, "historia_n": admision["historia_n"],
                 "ingreso_n": admision["ingreso_n"], "datos": limpios}
    return _agregar(cadena, "egreso", operador, contenido, fecha=ahora), {}


def registrar_correccion(cadena, referencia, nuevos_valores, motivo, operador, ahora=None):
    """Corrige datos de una admisión o de un egreso agregando un bloque de corrección.

    nuevos_valores: {campo: nuevo_valor} solo con los campos que cambian.
    El valor anterior lo toma el sistema de los datos vigentes (no lo escribe el usuario).
    """
    operador, errores = _precondiciones(cadena, operador)
    original = buscar_bloque(cadena, referencia)
    if original is None or original["tipo"] not in ("admision", "egreso"):
        errores["_general"] = "Solo se pueden corregir admisiones y egresos."
        return None, errores

    motivo = " ".join(str(motivo or "").split())
    if len(motivo) < 5:
        errores["motivo"] = "Indique el motivo de la corrección (mínimo 5 caracteres)."
    elif len(motivo) > 500:
        errores["motivo"] = "El motivo debe tener como máximo 500 caracteres."

    campos = esquema.CAMPOS_POR_TIPO[original["tipo"]]
    nombres_campos = {c["nombre"] for c in campos}
    for nombre in nuevos_valores:
        if nombre not in nombres_campos:
            errores[nombre] = "Este campo no existe en el registro."
    if errores:
        return None, errores

    # Se valida el registro completo ya corregido, para respetar también las reglas cruzadas.
    vigente = datos_vigentes(cadena, referencia)
    if vigente is None:
        return None, {"_general": "No se encontraron datos vigentes para el bloque indicado."}
    propuesto = dict(vigente)
    propuesto.update(nuevos_valores)
    if original["tipo"] == "admision":
        limpios, errores_campos = esquema.validar_admision(propuesto, ahora)
        egreso = egreso_de(cadena, referencia)
        if egreso and not errores_campos:
            # La admisión corregida no puede quedar después de la salida.
            sal = datos_vigentes(cadena, egreso["indice"])
            if sal and (esquema.fecha_hora(limpios["fecha_admision"], limpios["hora_admision"])
                        > esquema.fecha_hora(sal["fecha_salida"], sal["hora_salida"])):
                errores_campos["fecha_admision"] = "No puede ser posterior a la salida registrada."
    else:
        admision = datos_vigentes(cadena, original["referencia_bloque"])
        limpios, errores_campos = esquema.validar_egreso(propuesto, admision, ahora)
    errores.update(errores_campos)
    if errores:
        return None, errores

    cambios = {}
    for nombre in nuevos_valores:
        if limpios[nombre] != vigente[nombre]:
            cambios[nombre] = {"antes": vigente[nombre], "despues": limpios[nombre]}
    # Los campos que la validación ajustó solos (por ejemplo, limpiar un dato que ya no aplica).
    for campo in campos:
        nombre = campo["nombre"]
        if nombre not in cambios and limpios.get(nombre, vigente[nombre]) != vigente[nombre]:
            cambios[nombre] = {"antes": vigente[nombre], "despues": limpios[nombre]}
    if not cambios:
        return None, {"_general": "No hay cambios: los valores son iguales a los vigentes."}

    contenido = {"referencia_bloque": referencia, "historia_n": original["historia_n"],
                 "cambios": cambios, "motivo": motivo}
    return _agregar(cadena, "correccion", operador, contenido, fecha=ahora), {}


def registrar_nota(cadena, referencia, texto, operador):
    """Agrega una nota (comentario o aclaración) a una admisión o un egreso."""
    operador, errores = _precondiciones(cadena, operador)
    original = buscar_bloque(cadena, referencia)
    if original is None or original["tipo"] not in ("admision", "egreso"):
        errores["_general"] = "Solo se pueden agregar notas a admisiones y egresos."
        return None, errores
    texto = str(texto or "").strip()
    if len(texto) < 3:
        errores["texto"] = "La nota debe tener al menos 3 caracteres."
    elif len(texto) > 1000:
        errores["texto"] = "La nota debe tener como máximo 1000 caracteres."
    if errores:
        return None, errores

    contenido = {"referencia_bloque": referencia, "historia_n": original["historia_n"],
                 "texto": texto}
    return _agregar(cadena, "nota", operador, contenido), {}
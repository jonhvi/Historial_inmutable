"""
main.py - Menú de consola del Historial Clínico Inmutable.
"""

import almacenamiento
import ejemplo
import esquema
import visual
from cadena import (
    admisiones,
    alterar_bloque,
    buscar,
    buscar_bloque,
    crear_cadena_nueva,
    datos_vigentes,
    ficha,
    pacientes,
    registrar_admision,
    registrar_correccion,
    registrar_egreso,
    registrar_nota,
    validar_cadena,
)


def _mapa_campos(campos):
    """Convierte una lista de definiciones de campo en un diccionario por nombre."""
    return {c["nombre"]: c for c in campos}


def pedir_numero(mensaje):
    """Pide un número entero. Devuelve None si lo escrito no es un número."""
    try:
        return int(input(mensaje))
    except ValueError:
        print("Escriba un número válido.")
        return None


def pedir_campo(spec, defecto=""):
    """Pide un campo hasta que sea válido. Devuelve el valor normalizado o None si se cancela."""
    etiqueta = spec["etiqueta"] + ("" if spec["obligatorio"] else " (opcional)")
    if spec["tipo"] == "opcion":
        print(f"{etiqueta}:")
        for n, opcion in enumerate(spec["opciones"], start=1):
            print(f"   {n}. {opcion}")
    while True:
        sugerencia = f" [{defecto}]" if defecto else ""
        texto = input(
            f"{etiqueta}{sugerencia}: "
            if spec["tipo"] != "opcion"
            else f"Elija{sugerencia}: "
        ).strip()
        if texto.lower() == "cancelar":
            return None
        if texto == "" and defecto:
            texto = defecto
        if (
            spec["tipo"] == "opcion"
            and texto.isdigit()
            and 1 <= int(texto) <= len(spec["opciones"])
        ):
            texto = spec["opciones"][int(texto) - 1]
        valor, error = esquema.normalizar_valor(spec, texto)
        if error:
            print("  ->", error)
            continue
        return valor


def debe_preguntar(nombre, datos):
    """Indica si un campo condicional hace falta según lo respondido antes."""
    if nombre in ("seguro_entidad", "seguro_numero"):
        return datos.get("seguro_tipo") != "Ninguno"
    if nombre == "causa_otra":
        return datos.get("tipo_salida") == "Otras causas"
    if nombre == "diagnostico_anatomopatologico":
        return datos.get("estudio_anatomopatologico") != "Ninguno"
    return True


def mostrar_errores(errores):
    """Imprime los errores devueltos por las funciones de registro."""
    adm_map = _mapa_campos(esquema.CAMPOS_ADMISION)
    egr_map = _mapa_campos(esquema.CAMPOS_EGRESO)
    for campo, mensaje in errores.items():
        if campo in ("_general", "operador", "motivo", "texto"):
            print(f"  ! {mensaje}")
        else:
            etiqueta = (
                adm_map.get(campo) or egr_map.get(campo) or {}
            ).get("etiqueta", campo)
            print(f"  ! {etiqueta}: {mensaje}")


def llenar_formulario(campos, datos):
    """Pide todos los campos de un formulario. Devuelve False si el usuario cancela."""
    seccion = None
    for spec in campos:
        nombre = spec["nombre"]
        if not debe_preguntar(nombre, datos):
            continue
        if spec["seccion"] != seccion:
            seccion = spec["seccion"]
            print(f"\n--- {seccion.upper()} ---")
        valor = pedir_campo(spec, esquema.valor_por_defecto(spec))
        if valor is None:
            print("Registro cancelado.")
            return False
        datos[nombre] = valor
    return True


def corregir_errores_de_formulario(campos, datos, errores):
    """Vuelve a pedir solo los campos con error. Devuelve False si no se puede continuar."""
    mostrar_errores(errores)
    mapa = _mapa_campos(campos)
    corregibles = [n for n in errores if n in mapa]
    if not corregibles:
        return False
    print("Corrija los campos indicados:")
    for nombre in corregibles:
        valor = pedir_campo(mapa[nombre], datos.get(nombre, ""))
        if valor is None:
            print("Registro cancelado.")
            return False
        datos[nombre] = valor
    return True


def accion_admision(cadena, operador):
    """Formulario de la Parte I. Devuelve True si se registró."""
    print("\n=== PARTE I · ADMISIÓN ===  (escriba 'cancelar' para abandonar)")
    datos = {}
    if not llenar_formulario(esquema.CAMPOS_ADMISION, datos):
        return False
    while True:
        bloque, errores = registrar_admision(cadena, datos, operador)
        if not errores and bloque is not None:
            print(
                f"\nAdmisión registrada: bloque #{bloque['indice']} · {bloque['historia_n']} · ingreso {bloque['ingreso_n']}."
            )
            return True
        if not corregir_errores_de_formulario(esquema.CAMPOS_ADMISION, datos, errores):
            return False


def elegir_admision(cadena, mensaje):
    """Pide el número de bloque de una admisión. Devuelve el bloque o None."""
    indice = pedir_numero(mensaje)
    if indice is None:
        return None
    bloque = buscar_bloque(cadena, indice)
    if bloque is None or bloque["tipo"] != "admision":
        print(
            "Ese bloque no es una admisión. Use la opción 6 para ver los números de bloque."
        )
        return None
    return bloque


def accion_egreso(cadena, operador):
    """Formulario de la Parte II. Devuelve True si se registró."""
    admision = elegir_admision(
        cadena, "Número del bloque de la admisión que egresa: "
    )
    if admision is None:
        return False
    print(
        f"\n=== PARTE II · EGRESO de {admision['historia_n']} (ingreso {admision['ingreso_n']}) ==="
    )
    datos = {}
    if not llenar_formulario(esquema.CAMPOS_EGRESO, datos):
        return False
    while True:
        bloque, errores = registrar_egreso(cadena, admision["indice"], datos, operador)
        if not errores and bloque is not None:
            print(f"\nEgreso registrado: bloque #{bloque['indice']}.")
            return True
        if not corregir_errores_de_formulario(esquema.CAMPOS_EGRESO, datos, errores):
            return False


def accion_correccion(cadena, operador):
    """Corrige datos de una admisión o de un egreso, sin borrar los originales."""
    indice = pedir_numero("Número del bloque a corregir (admisión o egreso): ")
    if indice is None:
        return False
    bloque = buscar_bloque(cadena, indice)
    if bloque is None or bloque["tipo"] not in ("admision", "egreso"):
        print("Solo se pueden corregir bloques de admisión o de egreso.")
        return False
    campos = esquema.CAMPOS_POR_TIPO[bloque["tipo"]]
    mapa = _mapa_campos(campos)
    nombres = [c["nombre"] for c in campos]
    nuevos = {}
    while True:
        vigente = datos_vigentes(cadena, indice) or {}
        print(f"\nDatos vigentes del bloque #{indice} ({bloque['tipo']}):")
        for n, nombre in enumerate(nombres, start=1):
            marca = "*" if nombre in nuevos else " "
            print(
                f" {marca}{n:>2}. {mapa[nombre]['etiqueta']}: {nuevos.get(nombre, vigente.get(nombre, ''))}"
            )
        eleccion = input(
            "Número del campo a corregir (Enter para terminar): "
        ).strip()
        if eleccion == "":
            break
        if not eleccion.isdigit() or not 1 <= int(eleccion) <= len(nombres):
            print("Número de campo no válido.")
            continue
        nombre = nombres[int(eleccion) - 1]
        valor = pedir_campo(mapa[nombre], nuevos.get(nombre, vigente.get(nombre, "")))
        if valor is None:
            print("Corrección cancelada.")
            return False
        nuevos[nombre] = valor
    if not nuevos:
        print("No se indicó ningún cambio.")
        return False
    motivo = input("Motivo de la corrección: ")
    corr, errores = registrar_correccion(cadena, indice, nuevos, motivo, operador)
    if errores or corr is None:
        mostrar_errores(errores)
        return False
    print(
        f"\nCorrección registrada: bloque #{corr['indice']}. El dato original se conserva en la cadena."
    )
    return True


def accion_nota(cadena, operador):
    """Agrega una nota a una admisión o a un egreso."""
    indice = pedir_numero("Número del bloque (admisión o egreso): ")
    if indice is None:
        return False
    texto = input("Texto de la nota: ")
    nota, errores = registrar_nota(cadena, indice, texto, operador)
    if errores or nota is None:
        mostrar_errores(errores)
        return False
    print(f"Nota registrada: bloque #{nota['indice']}.")
    return True


def imprimir_datos(campos, vigente, original):
    """Imprime los campos agrupados por sección; marca con * los que fueron corregidos."""
    seccion = None
    for spec in campos:
        nombre = spec["nombre"]
        valor = vigente.get(nombre, "")
        if valor == "" and not spec["obligatorio"]:
            continue
        if spec["seccion"] != seccion:
            seccion = spec["seccion"]
            print(f"  [{seccion}]")
        marca = "*" if vigente.get(nombre) != original.get(nombre) else " "
        print(f"   {marca}{spec['etiqueta']}: {valor}")


def mostrar_ficha(cadena, indice):
    """Muestra la historia clínica completa de un ingreso."""
    f = ficha(cadena, indice)
    if f is None:
        print("Ese bloque no es una admisión.")
        return
    adm = f["bloque_admision"]
    print(
        f"\n{'=' * 64}\n HISTORIA CLÍNICA {f['historia_n']} · Ingreso {f['ingreso_n']} · {f['estado'].upper()}\n{'=' * 64}"
    )
    print(
        f"PARTE I · ADMISIÓN  (bloque #{adm['indice']}, {adm['fecha']}, registró: {adm['operador']})"
    )
    print(f"  Edad al ingreso: {f['edad']} años")
    imprimir_datos(esquema.CAMPOS_ADMISION, f["admision"], adm["datos"])
    if f["egreso"]:
        egr = f["bloque_egreso"]
        print(
            f"\nPARTE II · EGRESO  (bloque #{egr['indice']}, {egr['fecha']}, registró: {egr['operador']})"
        )
        imprimir_datos(esquema.CAMPOS_EGRESO, f["egreso"], egr["datos"])
    if f["correcciones"]:
        print(
            "\nCORRECCIONES  (los datos originales se conservan; * = dato corregido)"
        )
        adm_map = _mapa_campos(esquema.CAMPOS_ADMISION)
        egr_map = _mapa_campos(esquema.CAMPOS_EGRESO)
        for corr in f["correcciones"]:
            print(
                f"  Bloque #{corr['indice']} · {corr['fecha']} · {corr['operador']} · Motivo: {corr['motivo']}"
            )
            for nombre, cambio in corr["cambios"].items():
                spec = adm_map.get(nombre) or egr_map.get(nombre)
                etiqueta = spec["etiqueta"] if spec else nombre
                print(
                    f"     {etiqueta}: «{cambio['antes']}» -> «{cambio['despues']}»"
                )
    if f["notas"]:
        print("\nNOTAS")
        for nota in f["notas"]:
            print(
                f"  Bloque #{nota['indice']} · {nota['fecha']} · {nota['operador']}: {nota['texto']}"
            )


def mostrar_pacientes(cadena):
    """Lista los pacientes con sus ingresos y el estado de cada uno."""
    lista = pacientes(cadena)
    if not lista:
        print("Todavía no hay pacientes registrados.")
        return
    for p in lista:
        print(f"\n{p['historia_n']} · {p['cedula']} · {p['apellidos']}, {p['nombres']}")
        for indice in p["ingresos"]:
            f = ficha(cadena, indice)
            if f:
                print(
                    f"    Ingreso {f['ingreso_n']} · bloque #{indice} · {f['admision']['fecha_admision']} · "
                    f"{f['admision']['servicio']} · {f['estado']}"
                )


def validar_y_avisar(cadena):
    """Valida la cadena e informa el resultado."""
    danados = validar_cadena(cadena)
    if danados:
        print(f"¡ALERTA! Se detectaron bloques alterados o comprometidos: {danados}")
    else:
        print(f"Cadena intacta: {len(cadena)} bloques válidos.")
    return danados


def mostrar_menu(operador):
    """Imprime las opciones del menú."""
    print(f"\n=== HISTORIAL CLÍNICO INMUTABLE ===   Operador: {operador}")
    print(" 1. Registrar admisión (Parte I)")
    print(" 2. Registrar egreso (Parte II)")
    print(" 3. Corregir un registro")
    print(" 4. Agregar una nota")
    print(" 5. Ver historia clínica de un ingreso")
    print(" 6. Pacientes e ingresos")
    print(" 7. Buscar")
    print(" 8. Validar la cadena")
    print(" 9. Simular manipulación de un bloque")
    print("10. Cargar datos de ejemplo (ficticios)")
    print("11. Reiniciar la cadena")
    print("12. Cambiar de operador")
    print(" 0. Salir")


def pedir_operador():
    """Pide el nombre del operador que registra los datos."""
    while True:
        nombre = " ".join(input("Operador (nombre y apellido): ").split())
        if len(nombre) >= 3:
            return nombre
        print("Escriba al menos 3 caracteres.")


def guardar_y_actualizar(cadena):
    """Guarda datos/cadena.json y actualiza web/datos.js para que la página muestre lo último."""
    almacenamiento.guardar(cadena)
    visual.generar_datos(cadena)


def main():
    """Carga la cadena y ejecuta el menú hasta que se elija salir."""
    cadena = almacenamiento.cargar()
    if cadena is None:
        cadena = crear_cadena_nueva()
        guardar_y_actualizar(cadena)
    elif any("tipo" not in b for b in cadena):
        print("El archivo cadena.json tiene el formato anterior y no es compatible.")
        if input("¿Empezar una cadena nueva? (s/n): ").strip().lower() == "s":
            cadena = crear_cadena_nueva()
            guardar_y_actualizar(cadena)
        else:
            return
    visual.generar_datos(cadena)
    validar_y_avisar(cadena)
    operador = pedir_operador()

    while True:
        mostrar_menu(operador)
        opcion = input("Elija una opción: ").strip()

        match opcion:
            case "1":
                if accion_admision(cadena, operador):
                    guardar_y_actualizar(cadena)
            case "2":
                if accion_egreso(cadena, operador):
                    guardar_y_actualizar(cadena)
            case "3":
                if accion_correccion(cadena, operador):
                    guardar_y_actualizar(cadena)
            case "4":
                if accion_nota(cadena, operador):
                    guardar_y_actualizar(cadena)
            case "5":
                indice = pedir_numero("Número del bloque de la admisión: ")
                if indice is not None:
                    mostrar_ficha(cadena, indice)
            case "6":
                mostrar_pacientes(cadena)
            case "7":
                texto = input(
                    "Buscar (nombre, cédula, historia, servicio o diagnóstico): "
                )
                resultados = buscar(cadena, texto)
                if not resultados:
                    print("Sin resultados.")
                for indice in resultados:
                    f = ficha(cadena, indice)
                    if f:
                        print(
                            f"  Bloque #{indice} · {f['historia_n']} · {f['admision']['apellidos']}, "
                            f"{f['admision']['nombres']} · {f['admision']['servicio']} · {f['estado']}"
                        )
            case "8":
                validar_y_avisar(cadena)
            case "9":
                indice = pedir_numero("Número del bloque a alterar: ")
                if indice is not None:
                    campo = input(
                        "Campo a alterar (por ejemplo, diagnostico_admision): "
                    ).strip()
                    valor = input("Nuevo valor: ")
                    if alterar_bloque(cadena, indice, campo, valor):
                        guardar_y_actualizar(cadena)
                        validar_y_avisar(cadena)
                    else:
                        print(
                            "No se pudo alterar: revise el número de bloque y el nombre del campo."
                        )
            case "10":
                if len(admisiones(cadena)) > 0:
                    print(
                        "Ya hay pacientes registrados; reinicie la cadena (opción 11) para cargar el ejemplo."
                    )
                else:
                    errores = ejemplo.cargar_ejemplo(cadena, operador)
                    guardar_y_actualizar(cadena)
                    print(
                        "Datos de ejemplo cargados."
                        if not errores
                        else f"Errores: {errores}"
                    )
                    validar_y_avisar(cadena)
            case "11":
                if (
                    input(
                        "Se borrará todo y quedará solo el bloque génesis. ¿Seguro? (s/n): "
                    )
                    .strip()
                    .lower()
                    == "s"
                ):
                    cadena = crear_cadena_nueva()
                    guardar_y_actualizar(cadena)
                    print("Cadena reiniciada.")
            case "12":
                operador = pedir_operador()
            case "0":
                print("Hasta luego.")
                break
            case _:
                print("Opción no válida.")


main()
"""
pruebas.py - Pruebas automáticas del modelo de datos y de la cadena.

Uso:  python pruebas.py  (o python3 pruebas.py)
Cada prueba es una función que usa assert; el resumen final indica cuántas pasaron.
"""

import copy
import hashlib
import json
from datetime import datetime

import cadena as cd
import ejemplo
import esquema
import visual

AHORA = datetime(2026, 12, 1, 12, 0)
OP = "Dra. Prueba"


def admision_valida(**cambios):
    """Datos de una admisión válida; 'cambios' permite modificar campos para cada prueba."""
    datos = {
        "cedula": "V-90000010",
        "apellidos": "Prueba Uno",
        "nombres": "Persona Ficticia",
        "sexo": "Femenino",
        "fecha_nacimiento": "1990-06-15",
        "lugar_nacimiento": "Caracas",
        "centro_nacimiento": "",
        "nacionalidad": "Venezolana",
        "procedencia": "Distrito Capital",
        "direccion": "Av. Principal, Casa 1, Caracas",
        "telefono": "0412-5550001",
        "emergencia_nombre": "Contacto Uno",
        "emergencia_parentesco": "Hermano",
        "emergencia_direccion": "",
        "emergencia_telefono": "0414-5550002",
        "seguro_tipo": "Ninguno",
        "seguro_entidad": "",
        "seguro_numero": "",
        "fecha_admision": "2026-11-30",
        "hora_admision": "09:00",
        "servicio": "Emergencia",
        "fecha_admision_anterior": "",
        "medico_admision": "Jonh",
        "jefe_servicio": "",
        "jefe_departamento": "",
        "motivo_admision": "Dolor de cabeza intenso.",
        "enfermedad_actual": "Cefalea de dos días.",
        "diagnostico_admision": "Migraña.",
    }
    datos.update(cambios)
    return datos


def egreso_valido(**cambios):
    """Datos de un egreso válido."""
    datos = {
        "tipo_salida": "Mejoría",
        "causa_otra": "",
        "fecha_salida": "2026-11-30",
        "hora_salida": "15:00",
        "autopsia_solicitada": "No",
        "diagnostico_final": "Migraña resuelta.",
        "intervencion_tratamiento": "Analgesia y reposo.",
        "estudio_anatomopatologico": "Ninguno",
        "diagnostico_anatomopatologico": "",
    }
    datos.update(cambios)
    return datos


def cadena_con_admision(**cambios):
    """Cadena nueva con una admisión registrada. Devuelve (cadena, bloque_admision)."""
    c = cd.crear_cadena_nueva()
    bloque, errores = cd.registrar_admision(c, admision_valida(**cambios), OP, AHORA)
    assert errores == {}, errores
    assert bloque is not None
    return c, bloque


# ------------------------------------------------------------------ hash y cadena
def test_hash_es_estable_y_de_64_caracteres():
    b = {"indice": 1, "a": "x", "b": {"z": 1, "y": 2}}
    assert cd.calcular_hash(b) == cd.calcular_hash(dict(reversed(list(b.items()))))
    assert len(cd.calcular_hash(b)) == 64


def test_hash_de_referencia_sha256_abc():
    assert hashlib.sha256(b"abc").hexdigest() == (
        "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    )


def test_cadena_nueva_es_valida():
    assert cd.validar_cadena(cd.crear_cadena_nueva()) == []


def test_cadena_con_ejemplos_es_valida():
    c = cd.crear_cadena_nueva()
    assert ejemplo.cargar_ejemplo(c, ahora=AHORA) == []
    assert cd.validar_cadena(c) == []


def test_alterar_un_dato_se_detecta_en_cascada():
    c = cd.crear_cadena_nueva()
    ejemplo.cargar_ejemplo(c, ahora=AHORA)
    assert cd.alterar_bloque(c, 2, "tipo_salida", "Muerte") is True
    danados = cd.validar_cadena(c)
    assert danados[0] == 2 and danados == list(range(2, len(c)))


def test_alterar_el_enlace_se_detecta():
    c = cd.crear_cadena_nueva()
    ejemplo.cargar_ejemplo(c, ahora=AHORA)
    c[3]["hash_anterior"] = "0" * 64
    assert cd.validar_cadena(c)[0] == 3


def test_no_se_registra_sobre_una_cadena_alterada():
    c, adm = cadena_con_admision()
    cd.alterar_bloque(c, adm["indice"], "diagnostico_admision", "Otro")
    bloque, errores = cd.registrar_nota(c, adm["indice"], "Nota de prueba", OP)
    assert bloque is None and "_general" in errores


# ------------------------------------------------------------------ validación de campos
def test_cedula_se_valida():
    limpios_ok, err_ok = esquema.validar_admision(admision_valida(cedula="V-90000010"))
    assert err_ok == {} and limpios_ok["cedula"] == "V-90000010"
    _, err_bad = esquema.validar_admision(admision_valida(cedula="123"))
    assert "cedula" in err_bad


def test_telefono_se_valida():
    limpios_ok, err_ok = esquema.validar_admision(admision_valida(telefono="0412-5550001"))
    assert err_ok == {} and limpios_ok["telefono"] == "0412-5550001"
    _, err_bad = esquema.validar_admision(admision_valida(telefono="123"))
    assert "telefono" in err_bad


def test_fechas_y_formatos_invalidos_se_rechazan():
    _, err_fmt = esquema.validar_admision(admision_valida(fecha_nacimiento="15/06/1990"))
    assert "fecha_nacimiento" in err_fmt
    _, err_fut = esquema.validar_admision(
        admision_valida(fecha_nacimiento="2027-01-01", fecha_admision="2026-11-30")
    )
    assert "fecha_nacimiento" in err_fut
    _, err_ok = esquema.validar_admision(admision_valida(fecha_nacimiento="1990-06-15"))
    assert err_ok == {}


def test_campos_obligatorios_faltantes():
    c = cd.crear_cadena_nueva()
    bloque, errores = cd.registrar_admision(c, {}, OP, AHORA)
    assert bloque is None
    for campo in ("cedula", "apellidos", "telefono", "diagnostico_admision"):
        assert campo in errores


def test_operador_es_obligatorio():
    c = cd.crear_cadena_nueva()
    _, errores = cd.registrar_admision(c, admision_valida(), "", AHORA)
    assert "operador" in errores


def test_tildes_y_enes_se_conservan():
    c, adm = cadena_con_admision(apellidos="Núñez Peña", nombres="José Ángel")
    assert adm["datos"]["apellidos"] == "Núñez Peña"
    assert cd.validar_cadena(c) == []


# ------------------------------------------------------------------ historias e ingresos
def test_misma_cedula_conserva_la_historia_y_cuenta_ingresos():
    c, a1 = cadena_con_admision()
    a2, errores = cd.registrar_admision(
        c, admision_valida(fecha_admision="2026-11-30", hora_admision="20:00"), OP, AHORA
    )
    assert errores == {}
    assert a2 is not None
    assert a2["historia_n"] == a1["historia_n"] and a2["ingreso_n"] == 2
    otro, _ = cd.registrar_admision(c, admision_valida(cedula="V-90000011"), OP, AHORA)
    assert otro is not None
    assert otro["historia_n"] == "HC-000002" and otro["ingreso_n"] == 1


def test_pacientes_agrupa_los_ingresos():
    c, _ = cadena_con_admision()
    cd.registrar_admision(
        c, admision_valida(fecha_admision="2026-11-30", hora_admision="20:00"), OP, AHORA
    )
    lista = cd.pacientes(c)
    assert len(lista) == 1 and len(lista[0]["ingresos"]) == 2


def test_busqueda_ignora_tildes_y_mayusculas():
    c, _ = cadena_con_admision(nombres="José Ángel")
    assert len(cd.buscar(c, "JOSE angel")) == 1
    assert cd.buscar(c, "inexistente") == []
    assert len(cd.buscar(c, "HC-000001")) == 1


def test_ficha_calcula_edad_y_estado():
    c, adm = cadena_con_admision()
    f = cd.ficha(c, adm["indice"])
    assert f is not None
    assert f["edad"] == 36 and f["estado"] == "Ingresado" and f["egreso"] is None


# ------------------------------------------------------------------ egreso
def test_egreso_cierra_el_ingreso_una_sola_vez():
    c, adm = cadena_con_admision()
    e1, err1 = cd.registrar_egreso(c, adm["indice"], egreso_valido(), OP, AHORA)
    ficha_egresado = cd.ficha(c, adm["indice"])
    assert e1 is not None and err1 == {} and ficha_egresado is not None
    assert ficha_egresado["estado"] == "Egresado"
    e2, err2 = cd.registrar_egreso(c, adm["indice"], egreso_valido(), OP, AHORA)
    assert e2 is None and "_general" in err2


def test_egreso_no_puede_ser_anterior_a_la_admision():
    c, adm = cadena_con_admision()
    _, errores = cd.registrar_egreso(
        c, adm["indice"], egreso_valido(fecha_salida="2026-11-29"), OP, AHORA
    )
    assert "fecha_salida" in errores


def test_egreso_solo_sobre_una_admision():
    c, _ = cadena_con_admision()
    _, errores = cd.registrar_egreso(c, 0, egreso_valido(), OP, AHORA)
    assert "_general" in errores


# ------------------------------------------------------------------ correcciones
def test_correccion_no_modifica_el_original_y_la_cadena_sigue_valida():
    c, adm = cadena_con_admision()
    original = copy.deepcopy(adm["datos"])
    corr, errores = cd.registrar_correccion(
        c, adm["indice"], {"telefono": "0416-5559999"}, "Número mal transcrito", OP, AHORA
    )
    bloque_adm = cd.buscar_bloque(c, adm["indice"])
    vigente = cd.datos_vigentes(c, adm["indice"])
    assert corr is not None and errores == {}
    assert bloque_adm is not None and bloque_adm["datos"] == original
    assert vigente is not None and vigente["telefono"] == "0416-5559999"
    assert corr["cambios"]["telefono"] == {"antes": "0412-5550001", "despues": "0416-5559999"}
    assert cd.validar_cadena(c) == []


def test_correcciones_sucesivas_se_aplican_en_orden():
    c, adm = cadena_con_admision()
    cd.registrar_correccion(
        c, adm["indice"], {"servicio": "Cardiología"}, "Servicio mal indicado", OP, AHORA
    )
    corr2, _ = cd.registrar_correccion(
        c, adm["indice"], {"servicio": "Terapia Intensiva"}, "Traslado confirmado", OP, AHORA
    )
    vigente = cd.datos_vigentes(c, adm["indice"])
    ficha_adm = cd.ficha(c, adm["indice"])
    assert corr2 is not None
    assert corr2["cambios"]["servicio"]["antes"] == "Cardiología"
    assert vigente is not None and vigente["servicio"] == "Terapia Intensiva"
    assert ficha_adm is not None and len(ficha_adm["correcciones"]) == 2


def test_correccion_exige_motivo_y_cambios_reales():
    c, adm = cadena_con_admision()
    _, e1 = cd.registrar_correccion(
        c, adm["indice"], {"telefono": "0416-5559999"}, "", OP, AHORA
    )
    assert "motivo" in e1
    _, e2 = cd.registrar_correccion(
        c, adm["indice"], {"telefono": "0412-5550001"}, "Sin cambios reales", OP, AHORA
    )
    assert "_general" in e2


def test_correccion_valida_el_nuevo_valor():
    c, adm = cadena_con_admision()
    _, errores = cd.registrar_correccion(
        c, adm["indice"], {"cedula": "abc"}, "Corrección de cédula", OP, AHORA
    )
    assert "cedula" in errores


def test_correccion_de_un_egreso():
    c, adm = cadena_con_admision()
    egr, _ = cd.registrar_egreso(c, adm["indice"], egreso_valido(), OP, AHORA)
    assert egr is not None
    corr, errores = cd.registrar_correccion(
        c,
        egr["indice"],
        {"diagnostico_final": "Migraña con aura, resuelta."},
        "Diagnóstico más preciso",
        OP,
        AHORA,
    )
    ficha_adm = cd.ficha(c, adm["indice"])
    assert corr is not None and errores == {}
    assert ficha_adm is not None and ficha_adm["egreso"] is not None
    assert ficha_adm["egreso"]["diagnostico_final"] == "Migraña con aura, resuelta."


def test_no_se_corrige_el_genesis_ni_una_nota():
    c, adm = cadena_con_admision()
    nota, _ = cd.registrar_nota(c, adm["indice"], "Una nota", OP)
    assert nota is not None
    _, e1 = cd.registrar_correccion(c, 0, {"x": "y"}, "Intento inválido", OP, AHORA)
    _, e2 = cd.registrar_correccion(c, nota["indice"], {"x": "y"}, "Intento inválido", OP, AHORA)
    assert "_general" in e1 and "_general" in e2


def test_correccion_de_fecha_admision_no_puede_pasar_la_salida():
    c, adm = cadena_con_admision()
    cd.registrar_egreso(c, adm["indice"], egreso_valido(), OP, AHORA)
    _, errores = cd.registrar_correccion(
        c,
        adm["indice"],
        {"fecha_admision": "2026-12-01", "hora_admision": "10:00"},
        "Fecha mal escrita",
        OP,
        AHORA,
    )
    assert errores


# ------------------------------------------------------------------ notas
def test_notas_se_asocian_a_su_registro():
    c, adm = cadena_con_admision()
    nota, errores = cd.registrar_nota(c, adm["indice"], "Control en 15 días.", OP)
    ficha_adm = cd.ficha(c, adm["indice"])
    assert nota is not None and errores == {} and nota["referencia_bloque"] == adm["indice"]
    assert ficha_adm is not None
    assert [n["texto"] for n in ficha_adm["notas"]] == ["Control en 15 días."]
    _, e = cd.registrar_nota(c, adm["indice"], "  ", OP)
    assert "texto" in e


# ------------------------------------------------------------------ datos para la página
def test_datos_de_la_pagina_son_serializables_y_completos():
    c = cd.crear_cadena_nueva()
    ejemplo.cargar_ejemplo(c, ahora=AHORA)
    datos = visual.construir_datos(c)
    texto = json.dumps(datos)
    assert json.loads(texto)["danados"] == []
    assert len(datos["fichas"]) == len(cd.admisiones(c)) == 4
    assert len(datos["pacientes"]) == 3
    assert {"admision", "egreso"} == set(datos["esquema"])
    assert datos["esquema"]["admision"][0]["nombre"] == "cedula"


def test_datos_de_la_pagina_con_la_cadena_alterada_no_fallan():
    c = cd.crear_cadena_nueva()
    ejemplo.cargar_ejemplo(c, ahora=AHORA)
    cd.alterar_bloque(c, 1, "fecha_nacimiento", "texto cualquiera")
    datos = visual.construir_datos(c)
    assert datos["danados"][0] == 1
    json.dumps(datos)


def test_datos_de_la_pagina_con_cadena_de_formato_anterior():
    anterior = [
        {
            "indice": 0,
            "fecha": "2026-01-01 00:00:00",
            "paciente": "x",
            "hash_anterior": "0",
            "hash": "h",
        }
    ]
    datos = visual.construir_datos(anterior)
    assert datos["fichas"] == {} and datos["pacientes"] == []


# ------------------------------------------------------------------ ejecución
def main():
    pruebas = [(n, f) for n, f in globals().items() if n.startswith("test_") and callable(f)]
    fallos = []
    for nombre, funcion in pruebas:
        try:
            funcion()
            print(f"  OK   {nombre}")
        except AssertionError as error:
            print(f"  FALLÓ {nombre}  {error}")
            fallos.append(nombre)
        except Exception as error:
            print(f"  ERROR {nombre}  {type(error).__name__}: {error}")
            fallos.append(nombre)
    print(f"\n{len(pruebas) - len(fallos)} de {len(pruebas)} pruebas superadas.")
    return 1 if fallos else 0


if __name__ == "__main__":
    raise SystemExit(main())
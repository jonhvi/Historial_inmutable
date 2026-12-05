"""
visual.py - Genera web/datos.js a partir de la cadena para la interfaz web.
"""

import json
import os
from datetime import datetime

import cadena as cd
import esquema


def construir_datos(cadena):
    """Construye el objeto DATOS completo que espera web/app.js."""
    if (
        not isinstance(cadena, list)
        or not cadena
        or not isinstance(cadena[0], dict)
        or "tipo" not in cadena[0]
    ):
        return {
            "cadena": cadena if isinstance(cadena, list) else [],
            "danados": [],
            "pacientes": [],
            "fichas": {},
            "esquema": esquema.exportar_esquema(),
            "generado": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        }

    danados = cd.validar_cadena(cadena)
    fichas = {}
    for adm in cd.admisiones(cadena):
        idx = adm["indice"]
        fichas[str(idx)] = cd.ficha(cadena, idx)

    return {
        "cadena": cadena,
        "danados": danados,
        "pacientes": cd.pacientes(cadena),
        "fichas": fichas,
        "esquema": esquema.exportar_esquema(),
        "generado": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    }


def generar_datos(cadena):
    """Escribe web/datos.js con la variable global DATOS."""
    datos = construir_datos(cadena)
    os.makedirs("web", exist_ok=True)
    with open("web/datos.js", "w", encoding="utf-8") as archivo:
        archivo.write("const DATOS = ")
        json.dump(datos, archivo, ensure_ascii=False, indent=2)
        archivo.write(";\n")
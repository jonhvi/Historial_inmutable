"""
almacenamiento.py - Lectura y escritura del archivo datos/cadena.json.

Separar el almacenamiento de la lógica (cadena.py) permite cambiar la forma de
guardar los datos sin tocar el resto del programa.
"""

import json  # leer y escribir archivos JSON
import os  # crear carpetas

# Ruta del archivo donde se guarda la cadena. Es una constante: no cambia
# mientras el programa se ejecuta.
RUTA = "datos/cadena.json"


def cargar():
    """Lee la cadena guardada.

    Devuelve la lista de bloques, o None si el archivo no existe o está dañado.
    """
    try:
        # "with" cierra el archivo automáticamente al terminar el bloque.
        with open(RUTA, "r", encoding="utf-8") as archivo:
            # json.load convierte el texto JSON en una lista de diccionarios.
            return json.load(archivo)
    except FileNotFoundError:
        # Todavía no existe el archivo (por ejemplo, en la primera ejecución).
        return None
    except json.JSONDecodeError:
        # El archivo existe, pero está mal escrito (por ejemplo, editado a mano con un error).
        print("El archivo cadena.json está dañado o mal escrito.")
        return None


def guardar(cadena):
    """Guarda la lista de bloques en datos/cadena.json."""
    # Crea la carpeta datos/ si no existe; exist_ok=True evita un error si ya existe.
    os.makedirs("datos", exist_ok=True)
    with open(RUTA, "w", encoding="utf-8") as archivo:
        # indent=2 deja el archivo legible; ensure_ascii=False conserva las tildes.
        json.dump(cadena, archivo, ensure_ascii=False, indent=2)

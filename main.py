import almacenamiento
import visual
from cadena import (crear_cadena_nueva, agregar_bloque, agregar_aclaracion,
                    validar_cadena, buscar_por_paciente, buscar_bloque,
                    notas_de_bloque, es_aclaracion, alterar_bloque)


def mostrar_menu():
    print("\n=== HISTORIAL CLÍNICO INMUTABLE ===")
    print("1. Agregar consulta")
    print("2. Ver cadena")
    print("3. Buscar por paciente")
    print("4. Recargar archivo, validar y actualizar datos")
    print("5. Simular manipulación de un bloque")
    print("6. Reiniciar cadena")
    print("7. Registrar nota aclaratoria")
    print("8. Consultar un bloque y sus notas")
    print("0. Salir")


def actualizar_pagina(cadena):
    danados = validar_cadena(cadena)
    visual.generar_datos(cadena, danados)
    if danados:
        print("¡ALERTA! Bloques dañados:", danados)
    else:
        print("Cadena intacta.")
    print("Datos actualizados: abre (o recarga) web/index.html en tu navegador.")


def imprimir_bloques(bloques):
    if not bloques:
        print("No se encontraron bloques.")
    for b in bloques:
        marca = ""
        if es_aclaracion(b):
            marca = f" [ACLARA #{b['referencia_bloque']}]"
        print(f"#{b['indice']}{marca} | {b['fecha']} | {b['paciente']} | "
              f"{b['diagnostico']} | {b['tratamiento']} | {b['hash'][:12]}...")


def pedir_numero(mensaje):
    try:
        return int(input(mensaje))
    except ValueError:
        print("Escribe un número válido.")
        return None


def registrar_aclaracion(cadena):
    """Devuelve True si se agregó la aclaración."""
    referencia = pedir_numero("Número del bloque que quieres aclarar: ")
    if referencia is None:
        return False
    texto = input("Texto de la aclaración: ").strip()
    if texto == "":
        print("El texto de la aclaración es obligatorio.")
        return False
    autor = input("Médico / Autor: ").strip() or "No especificado"
    try:
        agregar_aclaracion(cadena, referencia, texto, autor)
    except ValueError as error:
        print(error)
        return False
    return True


def consultar_bloque(cadena):
    indice = pedir_numero("Número del bloque a consultar: ")
    if indice is None:
        return
    bloque = buscar_bloque(cadena, indice)
    if bloque is None:
        print("Ese bloque no existe.")
        return
    imprimir_bloques([bloque])
    notas = notas_de_bloque(cadena, indice)
    if notas:
        print("Notas posteriores sobre esta consulta:")
        for nota in notas:
            print(f"  - Bloque #{nota['indice']} ({nota['fecha']}): "
                  f"{nota['diagnostico']} - {nota['tratamiento']}")
    else:
        print("Sin notas posteriores.")


def main():
    cadena = almacenamiento.cargar()
    if cadena is None:
        cadena = crear_cadena_nueva()
        almacenamiento.guardar(cadena)
    actualizar_pagina(cadena)

    while True:
        mostrar_menu()
        opcion = input("Elige una opción: ").strip()

        match opcion:
            case "1":
                paciente = input("Paciente: ").strip()
                diagnostico = input("Diagnóstico: ").strip()
                tratamiento = input("Médico / Tratamiento: ").strip() or "No especificado"
                if paciente == "" or diagnostico == "":
                    print("El paciente y el diagnóstico son obligatorios.")
                else:
                    agregar_bloque(cadena, paciente, diagnostico, tratamiento)
                    almacenamiento.guardar(cadena)
                    actualizar_pagina(cadena)
            case "2":
                imprimir_bloques(cadena)
            case "3":
                nombre = input("Nombre a buscar: ")
                imprimir_bloques(buscar_por_paciente(cadena, nombre))
            case "4":
                recargada = almacenamiento.cargar()
                if recargada is None:
                    print("No se pudo leer el archivo.")
                else:
                    cadena = recargada
                    actualizar_pagina(cadena)
            case "5":
                try:
                    posicion = int(input("Número del bloque a alterar: "))
                    if posicion < 0 or posicion >= len(cadena):
                        print("Ese bloque no existe.")
                    else:
                        nuevo = input("Nuevo diagnóstico: ").strip()
                        alterar_bloque(cadena, posicion, nuevo)
                        almacenamiento.guardar(cadena)
                        actualizar_pagina(cadena)
                except ValueError:
                    print("Escribe un número válido.")
            case "6":
                if input("¿Seguro? (s/n): ").strip().lower() == "s":
                    cadena = crear_cadena_nueva()
                    almacenamiento.guardar(cadena)
                    actualizar_pagina(cadena)
            case "7":
                if registrar_aclaracion(cadena):
                    almacenamiento.guardar(cadena)
                    actualizar_pagina(cadena)
            case "8":
                consultar_bloque(cadena)
            case "0":
                print("Hasta luego.")
                break
            case _:
                print("Opción no válida.")


main()
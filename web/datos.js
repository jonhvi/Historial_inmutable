const DATOS = {
  "cadena": [
    {
      "indice": 0,
      "fecha": "2026-12-02 03:30:19",
      "tipo": "genesis",
      "operador": "Sistema",
      "hash_anterior": "0",
      "descripcion": "Bloque génesis",
      "hash": "9d8c80fb11bf6ddb2ea557ae9823a195e1a08dc027585c54b7c9fda29590f3a2"
    },
    {
      "indice": 1,
      "fecha": "2026-12-02 03:31:00",
      "tipo": "admision",
      "operador": "Jonh",
      "hash_anterior": "9d8c80fb11bf6ddb2ea557ae9823a195e1a08dc027585c54b7c9fda29590f3a2",
      "historia_n": "HC-000001",
      "ingreso_n": 1,
      "datos": {
        "cedula": "V-90000001",
        "apellidos": "Colmenares Rojas",
        "nombres": "María Fernanda",
        "sexo": "Femenino",
        "fecha_nacimiento": "1984-03-12",
        "lugar_nacimiento": "San Juan de los Morros",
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
        "motivo_admision": "Fiebre y dificultad para respirar de cuatro días de evolución.",
        "enfermedad_actual": "Paciente refiere tos con expectoración, fiebre de 38.5 °C y dolor torácico al respirar desde hace cuatro días. Recibió paracetamol sin mejoría.",
        "diagnostico_admision": "Neumonía adquirida en la comunidad."
      },
      "hash": "a846489346ca482fd7fcde05501d24a8222aa296c9aa2c456702860f858ea64c"
    },
    {
      "indice": 2,
      "fecha": "2026-12-02 03:31:00",
      "tipo": "egreso",
      "operador": "Jonh",
      "hash_anterior": "a846489346ca482fd7fcde05501d24a8222aa296c9aa2c456702860f858ea64c",
      "referencia_bloque": 1,
      "historia_n": "HC-000001",
      "ingreso_n": 1,
      "datos": {
        "tipo_salida": "Mejoría",
        "causa_otra": "",
        "fecha_salida": "2026-11-17",
        "hora_salida": "11:00",
        "autopsia_solicitada": "No",
        "diagnostico_final": "Neumonía adquirida en la comunidad, resuelta.",
        "intervencion_tratamiento": "Antibioticoterapia endovenosa por 5 días y oxigenoterapia.",
        "estudio_anatomopatologico": "Ninguno",
        "diagnostico_anatomopatologico": ""
      },
      "hash": "cc28361d439c1683eadc76e3893b0244d76e2fa7ecbad6f2009cdf03f54cdc12"
    },
    {
      "indice": 3,
      "fecha": "2026-12-02 03:31:00",
      "tipo": "correccion",
      "operador": "Jonh",
      "hash_anterior": "cc28361d439c1683eadc76e3893b0244d76e2fa7ecbad6f2009cdf03f54cdc12",
      "referencia_bloque": 1,
      "historia_n": "HC-000001",
      "cambios": {
        "telefono": {
          "antes": "0412-5550101",
          "despues": "0412-5550110"
        }
      },
      "motivo": "El teléfono estaba mal transcrito.",
      "hash": "9fed97be51aade25da16ad47f2d1cf53876b26d6d20486de755bdf321e133b24"
    },
    {
      "indice": 4,
      "fecha": "2026-12-02 03:31:00",
      "tipo": "nota",
      "operador": "Jonh",
      "hash_anterior": "9fed97be51aade25da16ad47f2d1cf53876b26d6d20486de755bdf321e133b24",
      "referencia_bloque": 1,
      "historia_n": "HC-000001",
      "texto": "Se indicó control ambulatorio en 15 días.",
      "hash": "09c45960dd53142ef7ac331d07911630e4b136e25b1245a9e7128c441ce840cc"
    },
    {
      "indice": 5,
      "fecha": "2026-12-02 03:31:00",
      "tipo": "admision",
      "operador": "Jonh",
      "hash_anterior": "09c45960dd53142ef7ac331d07911630e4b136e25b1245a9e7128c441ce840cc",
      "historia_n": "HC-000001",
      "ingreso_n": 2,
      "datos": {
        "cedula": "V-90000001",
        "apellidos": "Colmenares Rojas",
        "nombres": "María Fernanda",
        "sexo": "Femenino",
        "fecha_nacimiento": "1984-03-12",
        "lugar_nacimiento": "San Juan de los Morros",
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
        "motivo_admision": "Dolor abdominal intenso desde la mañana.",
        "enfermedad_actual": "Dolor en fosa ilíaca derecha, náuseas y un vómito. Sin fiebre.",
        "diagnostico_admision": "Abdomen agudo, probable apendicitis."
      },
      "hash": "992e08b1db0081d31a0044f18db4361c4395a67c08c8ab32489d8841b247f0a3"
    },
    {
      "indice": 6,
      "fecha": "2026-12-02 03:31:00",
      "tipo": "admision",
      "operador": "Jonh",
      "hash_anterior": "992e08b1db0081d31a0044f18db4361c4395a67c08c8ab32489d8841b247f0a3",
      "historia_n": "HC-000002",
      "ingreso_n": 1,
      "datos": {
        "cedula": "V-90000002",
        "apellidos": "Mendoza Ibarra",
        "nombres": "Luis Alberto",
        "sexo": "Masculino",
        "fecha_nacimiento": "1995-11-02",
        "lugar_nacimiento": "Maracay",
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
        "motivo_admision": "Caída en motocicleta con dolor e impotencia funcional en la muñeca derecha.",
        "enfermedad_actual": "Paciente sufre accidente de tránsito hace dos horas; refiere dolor intenso y deformidad en la muñeca derecha. No perdió el conocimiento.",
        "diagnostico_admision": "Fractura de radio distal derecho."
      },
      "hash": "fa1ed5d46afb31fe20c9c91493b48437ef2a8a599c0d0bf3c0118da495fecfa0"
    },
    {
      "indice": 7,
      "fecha": "2026-12-02 03:31:00",
      "tipo": "egreso",
      "operador": "Jonh",
      "hash_anterior": "fa1ed5d46afb31fe20c9c91493b48437ef2a8a599c0d0bf3c0118da495fecfa0",
      "referencia_bloque": 6,
      "historia_n": "HC-000002",
      "ingreso_n": 1,
      "datos": {
        "tipo_salida": "Curación",
        "causa_otra": "",
        "fecha_salida": "2026-11-25",
        "hora_salida": "10:30",
        "autopsia_solicitada": "No",
        "diagnostico_final": "Fractura de radio distal derecho, sin desplazamiento.",
        "intervencion_tratamiento": "Reducción cerrada e inmovilización con yeso por seis semanas.",
        "estudio_anatomopatologico": "Ninguno",
        "diagnostico_anatomopatologico": ""
      },
      "hash": "881b0067af4c1c22cf6ef56b168f351eff730973feef6e90e8a8fb250cb04783"
    },
    {
      "indice": 8,
      "fecha": "2026-12-02 03:31:00",
      "tipo": "correccion",
      "operador": "Jonh",
      "hash_anterior": "881b0067af4c1c22cf6ef56b168f351eff730973feef6e90e8a8fb250cb04783",
      "referencia_bloque": 7,
      "historia_n": "HC-000002",
      "cambios": {
        "diagnostico_final": {
          "antes": "Fractura de radio distal derecho, sin desplazamiento.",
          "despues": "Fractura de radio distal derecho, sin desplazamiento (tipo Colles)."
        }
      },
      "motivo": "Se precisa el tipo de fractura según el informe radiológico.",
      "hash": "6944af2cdb4d377427a91563309d13614e05d722f4358a473e7f265d6b5e6876"
    },
    {
      "indice": 9,
      "fecha": "2026-12-02 03:31:00",
      "tipo": "admision",
      "operador": "Jonh",
      "hash_anterior": "6944af2cdb4d377427a91563309d13614e05d722f4358a473e7f265d6b5e6876",
      "historia_n": "HC-000003",
      "ingreso_n": 1,
      "datos": {
        "cedula": "V-90000003",
        "apellidos": "Pérez Salazar",
        "nombres": "Ana Karina",
        "sexo": "Femenino",
        "fecha_nacimiento": "1999-07-21",
        "lugar_nacimiento": "Valencia",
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
        "motivo_admision": "Control de embarazo de 38 semanas con contracciones.",
        "enfermedad_actual": "Gestante de 38 semanas con contracciones regulares cada 8 minutos desde la madrugada.",
        "diagnostico_admision": "Embarazo de 38 semanas en trabajo de parto."
      },
      "hash": "014a09d24477cd7dbfe1bef2d22098a87c86477043f09e9e29dd3718aa91543c"
    }
  ],
  "danados": [],
  "pacientes": [
    {
      "historia_n": "HC-000001",
      "cedula": "V-90000001",
      "apellidos": "Colmenares Rojas",
      "nombres": "María Fernanda",
      "ingresos": [
        1,
        5
      ]
    },
    {
      "historia_n": "HC-000002",
      "cedula": "V-90000002",
      "apellidos": "Mendoza Ibarra",
      "nombres": "Luis Alberto",
      "ingresos": [
        6
      ]
    },
    {
      "historia_n": "HC-000003",
      "cedula": "V-90000003",
      "apellidos": "Pérez Salazar",
      "nombres": "Ana Karina",
      "ingresos": [
        9
      ]
    }
  ],
  "fichas": {
    "1": {
      "indice": 1,
      "historia_n": "HC-000001",
      "ingreso_n": 1,
      "bloque_admision": {
        "indice": 1,
        "fecha": "2026-12-02 03:31:00",
        "tipo": "admision",
        "operador": "Jonh",
        "hash_anterior": "9d8c80fb11bf6ddb2ea557ae9823a195e1a08dc027585c54b7c9fda29590f3a2",
        "historia_n": "HC-000001",
        "ingreso_n": 1,
        "datos": {
          "cedula": "V-90000001",
          "apellidos": "Colmenares Rojas",
          "nombres": "María Fernanda",
          "sexo": "Femenino",
          "fecha_nacimiento": "1984-03-12",
          "lugar_nacimiento": "San Juan de los Morros",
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
          "motivo_admision": "Fiebre y dificultad para respirar de cuatro días de evolución.",
          "enfermedad_actual": "Paciente refiere tos con expectoración, fiebre de 38.5 °C y dolor torácico al respirar desde hace cuatro días. Recibió paracetamol sin mejoría.",
          "diagnostico_admision": "Neumonía adquirida en la comunidad."
        },
        "hash": "a846489346ca482fd7fcde05501d24a8222aa296c9aa2c456702860f858ea64c"
      },
      "admision": {
        "cedula": "V-90000001",
        "apellidos": "Colmenares Rojas",
        "nombres": "María Fernanda",
        "sexo": "Femenino",
        "fecha_nacimiento": "1984-03-12",
        "lugar_nacimiento": "San Juan de los Morros",
        "nacionalidad": "Venezolana",
        "procedencia": "Guárico",
        "direccion": "Av. Bolívar, Edif. Los Pinos, Piso 3, Apto 3-B, San Juan de los Morros",
        "telefono": "0412-5550110",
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
        "motivo_admision": "Fiebre y dificultad para respirar de cuatro días de evolución.",
        "enfermedad_actual": "Paciente refiere tos con expectoración, fiebre de 38.5 °C y dolor torácico al respirar desde hace cuatro días. Recibió paracetamol sin mejoría.",
        "diagnostico_admision": "Neumonía adquirida en la comunidad."
      },
      "edad": 42,
      "bloque_egreso": {
        "indice": 2,
        "fecha": "2026-12-02 03:31:00",
        "tipo": "egreso",
        "operador": "Jonh",
        "hash_anterior": "a846489346ca482fd7fcde05501d24a8222aa296c9aa2c456702860f858ea64c",
        "referencia_bloque": 1,
        "historia_n": "HC-000001",
        "ingreso_n": 1,
        "datos": {
          "tipo_salida": "Mejoría",
          "causa_otra": "",
          "fecha_salida": "2026-11-17",
          "hora_salida": "11:00",
          "autopsia_solicitada": "No",
          "diagnostico_final": "Neumonía adquirida en la comunidad, resuelta.",
          "intervencion_tratamiento": "Antibioticoterapia endovenosa por 5 días y oxigenoterapia.",
          "estudio_anatomopatologico": "Ninguno",
          "diagnostico_anatomopatologico": ""
        },
        "hash": "cc28361d439c1683eadc76e3893b0244d76e2fa7ecbad6f2009cdf03f54cdc12"
      },
      "egreso": {
        "tipo_salida": "Mejoría",
        "causa_otra": "",
        "fecha_salida": "2026-11-17",
        "hora_salida": "11:00",
        "autopsia_solicitada": "No",
        "diagnostico_final": "Neumonía adquirida en la comunidad, resuelta.",
        "intervencion_tratamiento": "Antibioticoterapia endovenosa por 5 días y oxigenoterapia.",
        "estudio_anatomopatologico": "Ninguno",
        "diagnostico_anatomopatologico": ""
      },
      "estado": "Egresado",
      "correcciones": [
        {
          "indice": 3,
          "fecha": "2026-12-02 03:31:00",
          "tipo": "correccion",
          "operador": "Jonh",
          "hash_anterior": "cc28361d439c1683eadc76e3893b0244d76e2fa7ecbad6f2009cdf03f54cdc12",
          "referencia_bloque": 1,
          "historia_n": "HC-000001",
          "cambios": {
            "telefono": {
              "antes": "0412-5550101",
              "despues": "0412-5550110"
            }
          },
          "motivo": "El teléfono estaba mal transcrito.",
          "hash": "9fed97be51aade25da16ad47f2d1cf53876b26d6d20486de755bdf321e133b24"
        }
      ],
      "notas": [
        {
          "indice": 4,
          "fecha": "2026-12-02 03:31:00",
          "tipo": "nota",
          "operador": "Jonh",
          "hash_anterior": "9fed97be51aade25da16ad47f2d1cf53876b26d6d20486de755bdf321e133b24",
          "referencia_bloque": 1,
          "historia_n": "HC-000001",
          "texto": "Se indicó control ambulatorio en 15 días.",
          "hash": "09c45960dd53142ef7ac331d07911630e4b136e25b1245a9e7128c441ce840cc"
        }
      ]
    },
    "5": {
      "indice": 5,
      "historia_n": "HC-000001",
      "ingreso_n": 2,
      "bloque_admision": {
        "indice": 5,
        "fecha": "2026-12-02 03:31:00",
        "tipo": "admision",
        "operador": "Jonh",
        "hash_anterior": "09c45960dd53142ef7ac331d07911630e4b136e25b1245a9e7128c441ce840cc",
        "historia_n": "HC-000001",
        "ingreso_n": 2,
        "datos": {
          "cedula": "V-90000001",
          "apellidos": "Colmenares Rojas",
          "nombres": "María Fernanda",
          "sexo": "Femenino",
          "fecha_nacimiento": "1984-03-12",
          "lugar_nacimiento": "San Juan de los Morros",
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
          "motivo_admision": "Dolor abdominal intenso desde la mañana.",
          "enfermedad_actual": "Dolor en fosa ilíaca derecha, náuseas y un vómito. Sin fiebre.",
          "diagnostico_admision": "Abdomen agudo, probable apendicitis."
        },
        "hash": "992e08b1db0081d31a0044f18db4361c4395a67c08c8ab32489d8841b247f0a3"
      },
      "admision": {
        "cedula": "V-90000001",
        "apellidos": "Colmenares Rojas",
        "nombres": "María Fernanda",
        "sexo": "Femenino",
        "fecha_nacimiento": "1984-03-12",
        "lugar_nacimiento": "San Juan de los Morros",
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
        "motivo_admision": "Dolor abdominal intenso desde la mañana.",
        "enfermedad_actual": "Dolor en fosa ilíaca derecha, náuseas y un vómito. Sin fiebre.",
        "diagnostico_admision": "Abdomen agudo, probable apendicitis."
      },
      "edad": 42,
      "bloque_egreso": null,
      "egreso": null,
      "estado": "Ingresado",
      "correcciones": [],
      "notas": []
    },
    "6": {
      "indice": 6,
      "historia_n": "HC-000002",
      "ingreso_n": 1,
      "bloque_admision": {
        "indice": 6,
        "fecha": "2026-12-02 03:31:00",
        "tipo": "admision",
        "operador": "Jonh",
        "hash_anterior": "992e08b1db0081d31a0044f18db4361c4395a67c08c8ab32489d8841b247f0a3",
        "historia_n": "HC-000002",
        "ingreso_n": 1,
        "datos": {
          "cedula": "V-90000002",
          "apellidos": "Mendoza Ibarra",
          "nombres": "Luis Alberto",
          "sexo": "Masculino",
          "fecha_nacimiento": "1995-11-02",
          "lugar_nacimiento": "Maracay",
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
          "motivo_admision": "Caída en motocicleta con dolor e impotencia funcional en la muñeca derecha.",
          "enfermedad_actual": "Paciente sufre accidente de tránsito hace dos horas; refiere dolor intenso y deformidad en la muñeca derecha. No perdió el conocimiento.",
          "diagnostico_admision": "Fractura de radio distal derecho."
        },
        "hash": "fa1ed5d46afb31fe20c9c91493b48437ef2a8a599c0d0bf3c0118da495fecfa0"
      },
      "admision": {
        "cedula": "V-90000002",
        "apellidos": "Mendoza Ibarra",
        "nombres": "Luis Alberto",
        "sexo": "Masculino",
        "fecha_nacimiento": "1995-11-02",
        "lugar_nacimiento": "Maracay",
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
        "motivo_admision": "Caída en motocicleta con dolor e impotencia funcional en la muñeca derecha.",
        "enfermedad_actual": "Paciente sufre accidente de tránsito hace dos horas; refiere dolor intenso y deformidad en la muñeca derecha. No perdió el conocimiento.",
        "diagnostico_admision": "Fractura de radio distal derecho."
      },
      "edad": 31,
      "bloque_egreso": {
        "indice": 7,
        "fecha": "2026-12-02 03:31:00",
        "tipo": "egreso",
        "operador": "Jonh",
        "hash_anterior": "fa1ed5d46afb31fe20c9c91493b48437ef2a8a599c0d0bf3c0118da495fecfa0",
        "referencia_bloque": 6,
        "historia_n": "HC-000002",
        "ingreso_n": 1,
        "datos": {
          "tipo_salida": "Curación",
          "causa_otra": "",
          "fecha_salida": "2026-11-25",
          "hora_salida": "10:30",
          "autopsia_solicitada": "No",
          "diagnostico_final": "Fractura de radio distal derecho, sin desplazamiento.",
          "intervencion_tratamiento": "Reducción cerrada e inmovilización con yeso por seis semanas.",
          "estudio_anatomopatologico": "Ninguno",
          "diagnostico_anatomopatologico": ""
        },
        "hash": "881b0067af4c1c22cf6ef56b168f351eff730973feef6e90e8a8fb250cb04783"
      },
      "egreso": {
        "tipo_salida": "Curación",
        "causa_otra": "",
        "fecha_salida": "2026-11-25",
        "hora_salida": "10:30",
        "autopsia_solicitada": "No",
        "diagnostico_final": "Fractura de radio distal derecho, sin desplazamiento (tipo Colles).",
        "intervencion_tratamiento": "Reducción cerrada e inmovilización con yeso por seis semanas.",
        "estudio_anatomopatologico": "Ninguno",
        "diagnostico_anatomopatologico": ""
      },
      "estado": "Egresado",
      "correcciones": [
        {
          "indice": 8,
          "fecha": "2026-12-02 03:31:00",
          "tipo": "correccion",
          "operador": "Jonh",
          "hash_anterior": "881b0067af4c1c22cf6ef56b168f351eff730973feef6e90e8a8fb250cb04783",
          "referencia_bloque": 7,
          "historia_n": "HC-000002",
          "cambios": {
            "diagnostico_final": {
              "antes": "Fractura de radio distal derecho, sin desplazamiento.",
              "despues": "Fractura de radio distal derecho, sin desplazamiento (tipo Colles)."
            }
          },
          "motivo": "Se precisa el tipo de fractura según el informe radiológico.",
          "hash": "6944af2cdb4d377427a91563309d13614e05d722f4358a473e7f265d6b5e6876"
        }
      ],
      "notas": []
    },
    "9": {
      "indice": 9,
      "historia_n": "HC-000003",
      "ingreso_n": 1,
      "bloque_admision": {
        "indice": 9,
        "fecha": "2026-12-02 03:31:00",
        "tipo": "admision",
        "operador": "Jonh",
        "hash_anterior": "6944af2cdb4d377427a91563309d13614e05d722f4358a473e7f265d6b5e6876",
        "historia_n": "HC-000003",
        "ingreso_n": 1,
        "datos": {
          "cedula": "V-90000003",
          "apellidos": "Pérez Salazar",
          "nombres": "Ana Karina",
          "sexo": "Femenino",
          "fecha_nacimiento": "1999-07-21",
          "lugar_nacimiento": "Valencia",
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
          "motivo_admision": "Control de embarazo de 38 semanas con contracciones.",
          "enfermedad_actual": "Gestante de 38 semanas con contracciones regulares cada 8 minutos desde la madrugada.",
          "diagnostico_admision": "Embarazo de 38 semanas en trabajo de parto."
        },
        "hash": "014a09d24477cd7dbfe1bef2d22098a87c86477043f09e9e29dd3718aa91543c"
      },
      "admision": {
        "cedula": "V-90000003",
        "apellidos": "Pérez Salazar",
        "nombres": "Ana Karina",
        "sexo": "Femenino",
        "fecha_nacimiento": "1999-07-21",
        "lugar_nacimiento": "Valencia",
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
        "motivo_admision": "Control de embarazo de 38 semanas con contracciones.",
        "enfermedad_actual": "Gestante de 38 semanas con contracciones regulares cada 8 minutos desde la madrugada.",
        "diagnostico_admision": "Embarazo de 38 semanas en trabajo de parto."
      },
      "edad": 27,
      "bloque_egreso": null,
      "egreso": null,
      "estado": "Ingresado",
      "correcciones": [],
      "notas": []
    }
  },
  "esquema": {
    "admision": [
      {
        "nombre": "cedula",
        "etiqueta": "Cédula de identidad",
        "seccion": "Identificación del paciente",
        "tipo": "cedula",
        "obligatorio": true
      },
      {
        "nombre": "apellidos",
        "etiqueta": "Apellidos",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": true
      },
      {
        "nombre": "nombres",
        "etiqueta": "Nombres",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": true
      },
      {
        "nombre": "sexo",
        "etiqueta": "Sexo",
        "seccion": "Identificación del paciente",
        "tipo": "opcion",
        "obligatorio": true,
        "opciones": [
          "Femenino",
          "Masculino"
        ]
      },
      {
        "nombre": "fecha_nacimiento",
        "etiqueta": "Fecha de nacimiento",
        "seccion": "Identificación del paciente",
        "tipo": "fecha",
        "obligatorio": true
      },
      {
        "nombre": "lugar_nacimiento",
        "etiqueta": "Lugar de nacimiento",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": true
      },
      {
        "nombre": "centro_nacimiento",
        "etiqueta": "Clínica u hospital de nacimiento",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": false
      },
      {
        "nombre": "nacionalidad",
        "etiqueta": "Nacionalidad",
        "seccion": "Identificación del paciente",
        "tipo": "texto",
        "obligatorio": true
      },
      {
        "nombre": "procedencia",
        "etiqueta": "Procedencia por estado",
        "seccion": "Identificación del paciente",
        "tipo": "opcion",
        "obligatorio": true,
        "opciones": [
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
          "Otro país"
        ]
      },
      {
        "nombre": "direccion",
        "etiqueta": "Dirección actual completa",
        "seccion": "Contacto",
        "tipo": "texto",
        "obligatorio": true
      },
      {
        "nombre": "telefono",
        "etiqueta": "Teléfono",
        "seccion": "Contacto",
        "tipo": "telefono",
        "obligatorio": true
      },
      {
        "nombre": "emergencia_nombre",
        "etiqueta": "Avisar en caso de emergencia a",
        "seccion": "Contacto de emergencia",
        "tipo": "texto",
        "obligatorio": true
      },
      {
        "nombre": "emergencia_parentesco",
        "etiqueta": "Parentesco",
        "seccion": "Contacto de emergencia",
        "tipo": "texto",
        "obligatorio": true
      },
      {
        "nombre": "emergencia_direccion",
        "etiqueta": "Dirección del contacto",
        "seccion": "Contacto de emergencia",
        "tipo": "texto",
        "obligatorio": false
      },
      {
        "nombre": "emergencia_telefono",
        "etiqueta": "Teléfono del contacto",
        "seccion": "Contacto de emergencia",
        "tipo": "telefono",
        "obligatorio": true
      },
      {
        "nombre": "seguro_tipo",
        "etiqueta": "Tipo de seguro",
        "seccion": "Datos del seguro",
        "tipo": "opcion",
        "obligatorio": true,
        "opciones": [
          "Ninguno",
          "IVSS (Seguro Social Obligatorio)",
          "Seguro privado (póliza)",
          "Otro"
        ]
      },
      {
        "nombre": "seguro_entidad",
        "etiqueta": "Entidad aseguradora",
        "seccion": "Datos del seguro",
        "tipo": "texto",
        "obligatorio": false
      },
      {
        "nombre": "seguro_numero",
        "etiqueta": "N° de afiliado o de póliza",
        "seccion": "Datos del seguro",
        "tipo": "codigo",
        "obligatorio": false
      },
      {
        "nombre": "fecha_admision",
        "etiqueta": "Fecha de admisión",
        "seccion": "Datos del ingreso",
        "tipo": "fecha",
        "obligatorio": true
      },
      {
        "nombre": "hora_admision",
        "etiqueta": "Hora de admisión",
        "seccion": "Datos del ingreso",
        "tipo": "hora",
        "obligatorio": true
      },
      {
        "nombre": "servicio",
        "etiqueta": "Servicio",
        "seccion": "Datos del ingreso",
        "tipo": "opcion",
        "obligatorio": true,
        "opciones": [
          "Emergencia",
          "Medicina Interna",
          "Cirugía General",
          "Pediatría",
          "Ginecología y Obstetricia",
          "Traumatología",
          "Cardiología",
          "Terapia Intensiva",
          "Otro"
        ]
      },
      {
        "nombre": "fecha_admision_anterior",
        "etiqueta": "Fecha de admisión anterior",
        "seccion": "Datos del ingreso",
        "tipo": "fecha",
        "obligatorio": false
      },
      {
        "nombre": "medico_admision",
        "etiqueta": "Médico de admisión",
        "seccion": "Responsables y firmas",
        "tipo": "texto",
        "obligatorio": false
      },
      {
        "nombre": "jefe_servicio",
        "etiqueta": "Jefe de servicio",
        "seccion": "Responsables y firmas",
        "tipo": "texto",
        "obligatorio": false
      },
      {
        "nombre": "jefe_departamento",
        "etiqueta": "Jefe del departamento (egreso)",
        "seccion": "Responsables y firmas",
        "tipo": "texto",
        "obligatorio": false
      },
      {
        "nombre": "motivo_admision",
        "etiqueta": "Motivo de admisión",
        "seccion": "Datos clínicos",
        "tipo": "textolargo",
        "obligatorio": true
      },
      {
        "nombre": "enfermedad_actual",
        "etiqueta": "Enfermedad actual",
        "seccion": "Datos clínicos",
        "tipo": "textolargo",
        "obligatorio": true
      },
      {
        "nombre": "diagnostico_admision",
        "etiqueta": "Diagnóstico de admisión",
        "seccion": "Datos clínicos",
        "tipo": "textolargo",
        "obligatorio": true
      },
      {
        "nombre": "antecedentes_heredofamiliares",
        "etiqueta": "Antecedentes heredofamiliares",
        "seccion": "Antecedentes heredofamiliares",
        "tipo": "textolargo",
        "obligatorio": false
      },
      {
        "nombre": "antecedentes_patologicos",
        "etiqueta": "Antecedentes patológicos",
        "seccion": "Antecedentes patológicos",
        "tipo": "textolargo",
        "obligatorio": false
      },
      {
        "nombre": "antecedentes_no_patologicos",
        "etiqueta": "Antecedentes no patológicos",
        "seccion": "Antecedentes no patológicos",
        "tipo": "textolargo",
        "obligatorio": false
      },
      {
        "nombre": "antecedentes_gineco_obstetricos",
        "etiqueta": "Antecedentes gineco-obstétricos",
        "seccion": "Antecedentes gineco-obstétricos",
        "tipo": "textolargo",
        "obligatorio": false
      }
    ],
    "egreso": [
      {
        "nombre": "tipo_salida",
        "etiqueta": "Salida por",
        "seccion": "Salida",
        "tipo": "opcion",
        "obligatorio": true,
        "opciones": [
          "Curación",
          "Mejoría",
          "Muerte",
          "Otras causas"
        ]
      },
      {
        "nombre": "causa_otra",
        "etiqueta": "Especifique la causa",
        "seccion": "Salida",
        "tipo": "texto",
        "obligatorio": false
      },
      {
        "nombre": "fecha_salida",
        "etiqueta": "Fecha de salida",
        "seccion": "Salida",
        "tipo": "fecha",
        "obligatorio": true
      },
      {
        "nombre": "hora_salida",
        "etiqueta": "Hora de salida",
        "seccion": "Salida",
        "tipo": "hora",
        "obligatorio": true
      },
      {
        "nombre": "autopsia_solicitada",
        "etiqueta": "Autopsia solicitada",
        "seccion": "Salida",
        "tipo": "opcion",
        "obligatorio": true,
        "opciones": [
          "Sí",
          "No"
        ]
      },
      {
        "nombre": "diagnostico_final",
        "etiqueta": "Diagnóstico clínico final",
        "seccion": "Datos clínicos finales",
        "tipo": "textolargo",
        "obligatorio": true
      },
      {
        "nombre": "intervencion_tratamiento",
        "etiqueta": "Intervención o tratamiento",
        "seccion": "Datos clínicos finales",
        "tipo": "textolargo",
        "obligatorio": true
      },
      {
        "nombre": "estudio_anatomopatologico",
        "etiqueta": "Estudio anatomopatológico",
        "seccion": "Datos clínicos finales",
        "tipo": "opcion",
        "obligatorio": true,
        "opciones": [
          "Ninguno",
          "Biopsia",
          "Autopsia"
        ]
      },
      {
        "nombre": "diagnostico_anatomopatologico",
        "etiqueta": "Diagnóstico anatomopatológico",
        "seccion": "Datos clínicos finales",
        "tipo": "textolargo",
        "obligatorio": false
      }
    ]
  },
  "generado": "2026-12-03 12:37:23"
};
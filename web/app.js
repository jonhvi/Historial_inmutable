const CLAVE_CADENA_LOCAL = "hci_cadena_bloques_v1";
let bloquesActuales = [];
let indiceSeleccionado = null;
let editandoHistoriaActual = false;

function obtenerFechaYHoraActual() {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString("es-VE");
  const hora = ahora.toLocaleTimeString("es-VE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  return {
    fecha,
    hora,
    fechaHoraCompleta: `${fecha} ${hora}`
  };
}

function obtenerOperadorActualSeguro() {
  if (typeof obtenerUsuarioActivo === "function") {
    const activo = (obtenerUsuarioActivo() || "").trim();
    if (activo) return activo;
  }
  return "operador";
}

function obtenerBloquesDelOperadorActual() {
  const operadorActual = obtenerOperadorActualSeguro().toLowerCase();
  return bloquesActuales.filter((b) => {
    const opBloque = (b.operador || "").trim().toLowerCase();
    return opBloque === operadorActual;
  });
}

function exportarHistoriasParaGit() {
  const bloquesOperador = obtenerBloquesDelOperadorActual();
  const contenido = JSON.stringify(bloquesOperador, null, 2);
  const blob = new Blob([contenido], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `historias_${obtenerOperadorActualSeguro()}_git.json`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

function normalizarCadenaInicial() {
  const guardada = localStorage.getItem(CLAVE_CADENA_LOCAL);
  if (guardada) {
    try {
      const parsed = JSON.parse(guardada);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {}
  }

  if (Array.isArray(window.DATOS_CADENA)) return window.DATOS_CADENA;
  if (Array.isArray(window.cadena)) return window.cadena;
  if (window.datos && Array.isArray(window.datos.bloques)) return window.datos.bloques;
  if (Array.isArray(window.bloques)) return window.bloques;
  return [];
}

function guardarCadenaLocal(bloques) {
  localStorage.setItem(CLAVE_CADENA_LOCAL, JSON.stringify(bloques));
}

function clavePaciente(bloque) {
  const ced = (bloque.cedula || "").trim().toLowerCase();
  const nom = (bloque.paciente || `${bloque.apellidos || ""} ${bloque.nombres || ""}`)
    .trim()
    .toLowerCase();
  return ced || nom;
}

function contarVisitasPorPaciente(bloques) {
  const mapa = {};
  bloques.forEach((b) => {
    const clave = clavePaciente(b);
    if (!clave) return;
    mapa[clave] = (mapa[clave] || 0) + 1;
  });
  return mapa;
}

async function calcularHashBloque(bloque) {
  const payload = JSON.stringify({
    indice: bloque.indice ?? bloque.index ?? 0,
    fecha: bloque.fecha ?? bloque.timestamp ?? "",
    hora: bloque.hora ?? "",
    historia_num: bloque.historia_num ?? "",
    cedula: bloque.cedula ?? "",
    fecha_admision: bloque.fecha_admision ?? "",
    hora_admision: bloque.hora_admision ?? "",
    servicio: bloque.servicio ?? "",
    apellidos: bloque.apellidos ?? "",
    nombres: bloque.nombres ?? "",
    paciente: bloque.paciente ?? "",
    edad: bloque.edad ?? "",
    nacimiento: bloque.nacimiento ?? "",
    procedencia: bloque.procedencia ?? "",
    nacionalidad: bloque.nacionalidad ?? "",
    sso: bloque.sso ?? "",
    direccion: bloque.direccion ?? "",
    telefono: bloque.telefono ?? "",
    emergencia_contacto: bloque.emergencia_contacto ?? "",
    parentesco: bloque.parentesco ?? "",
    emergencia_dir_tel: bloque.emergencia_dir_tel ?? "",
    fecha_adm_ant: bloque.fecha_adm_ant ?? "",
    motivo_admision: bloque.motivo_admision ?? "",
    enfermedad_actual: bloque.enfermedad_actual ?? "",
    diagnostico: bloque.diagnostico ?? "",
    firma_medico: bloque.firma_medico ?? "",
    firma_jefe_servicio: bloque.firma_jefe_servicio ?? "",
    condicion_salida: bloque.condicion_salida ?? "",
    diagnostico_final: bloque.diagnostico_final ?? "",
    tratamiento: bloque.tratamiento ?? "",
    fecha_salida: bloque.fecha_salida ?? "",
    hora_salida: bloque.hora_salida ?? "",
    firma_jefe_depto: bloque.firma_jefe_depto ?? "",
    anatomo_patologico: bloque.anatomo_patologico ?? "",
    notas_aclaratorias: bloque.notas_aclaratorias ?? [],
    hash_anterior: bloque.hash_anterior ?? bloque.prev_hash ?? "0"
  });
  return await hashTextoSHA256(payload);
}

async function verificarIntegridadCadena(bloques) {
  const resultados = [];
  for (let i = 0; i < bloques.length; i++) {
    const b = bloques[i];
    const hashEsperadoAnterior =
      i === 0
        ? (b.hash_anterior ?? b.prev_hash ?? "GENESIS")
        : (bloques[i - 1].hash ?? "");

    const actualPrev = b.hash_anterior ?? b.prev_hash ?? "";
    const hashCalculado = await calcularHashBloque(b);
    const hashCoincide = b.hash ? b.hash === hashCalculado : true;
    const enlaceValido = i === 0 ? true : actualPrev === hashEsperadoAnterior;

    resultados.push({
      valido: hashCoincide && enlaceValido,
      hashCalculado
    });
  }
  return resultados;
}

async function recalcularHashesDesde(indiceInicio) {
  const operadorActual = obtenerOperadorActualSeguro().toLowerCase();
  const indicesOperador = [];

  bloquesActuales.forEach((b, idx) => {
    const opBloque = (b.operador || "").trim().toLowerCase();
    if (opBloque === operadorActual) {
      indicesOperador.push(idx);
    }
  });

  const posInicio = indicesOperador.indexOf(indiceInicio);
  const inicioReal = posInicio >= 0 ? posInicio : 0;

  for (let pos = inicioReal; pos < indicesOperador.length; pos++) {
    const idxActual = indicesOperador[pos];
    bloquesActuales[idxActual].indice = pos;
    if (pos > 0) {
      const idxAnterior = indicesOperador[pos - 1];
      bloquesActuales[idxActual].hash_anterior = bloquesActuales[idxAnterior].hash;
    }
    bloquesActuales[idxActual].hash = await calcularHashBloque(bloquesActuales[idxActual]);
  }
}

async function agregarNotaAclaratoria(indiceBloque) {
  const bloquesOperador = obtenerBloquesDelOperadorActual();
  const bloque = bloquesOperador[indiceBloque];
  if (!bloque) return;

  const indiceGlobal = bloquesActuales.indexOf(bloque);
  if (indiceGlobal < 0) return;

  const motivoEl = document.getElementById("nota-motivo");
  const diagEl = document.getElementById("nota-diagnostico");
  const tratEl = document.getElementById("nota-tratamiento");

  const motivo = (motivoEl?.value || "").trim();
  const nuevoDiag = (diagEl?.value || "").trim();
  const nuevoTrat = (tratEl?.value || "").trim();

  if (!motivo) {
    alert("Indique el motivo de la corrección o nota aclaratoria.");
    return;
  }

  if (!Array.isArray(bloque.notas_aclaratorias)) {
    bloque.notas_aclaratorias = [];
  }

  const sello = obtenerFechaYHoraActual();

  const nota = {
    fecha: sello.fechaHoraCompleta,
    operador: obtenerOperadorActualSeguro(),
    motivo,
    diagnostico_anterior: bloque.diagnostico ?? "",
    tratamiento_anterior: bloque.tratamiento ?? "",
    diagnostico_nuevo: nuevoDiag || bloque.diagnostico || "",
    tratamiento_nuevo: nuevoTrat || bloque.tratamiento || ""
  };

  if (nuevoDiag) bloque.diagnostico = nuevoDiag;
  if (nuevoTrat) bloque.tratamiento = nuevoTrat;
  bloque.notas_aclaratorias.push(nota);

  await recalcularHashesDesde(indiceGlobal);
  guardarCadenaLocal(bloquesActuales);
  indiceSeleccionado = indiceBloque;
  await renderizarCadena();
}

function escaparAttr(texto) {
  return (texto ?? "")
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function descargarHistoriaClinicaPDF() {
  const hoja = document.getElementById("hoja-hc-imprimible");
  if (!hoja) {
    alert("Primero abra una historia clínica para descargarla en PDF.");
    return;
  }

  const ventana = window.open("", "_blank", "width=900,height=700");
  if (!ventana) {
    alert("Permita las ventanas emergentes en su navegador para generar el PDF.");
    return;
  }

  ventana.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Historia Clínica - Hospital.SitioUno</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 20px;
          color: #111;
          background: #fff;
        }
        @media print {
          body { margin: 0; }
        }
      </style>
    </head>
    <body>
      ${hoja.outerHTML}
      <script>
        window.onload = function () {
          window.print();
        };
      <\/script>
    </body>
    </html>
  `);
  ventana.document.close();
}

async function guardarEdicionHistoriaClinica(indiceBloque) {
  const bloquesOperador = obtenerBloquesDelOperadorActual();
  const bloque = bloquesOperador[indiceBloque];
  if (!bloque) return;

  const indiceGlobal = bloquesActuales.indexOf(bloque);
  if (indiceGlobal < 0) return;

  const motivo = (document.getElementById("edit-hc-motivo")?.value || "").trim();
  if (!motivo) {
    alert("Indique el motivo de la edición para dejar constancia en la historia clínica.");
    return;
  }

  const leer = (id) => (document.getElementById(id)?.value || "").trim();

  const diagnosticoAnterior = bloque.diagnostico ?? "";
  const tratamientoAnterior = bloque.tratamiento ?? "";

  bloque.historia_num = leer("edit-hc-historia-num");
  bloque.cedula = leer("edit-hc-cedula");
  bloque.servicio = leer("edit-hc-servicio");
  bloque.apellidos = leer("edit-hc-apellidos");
  bloque.nombres = leer("edit-hc-nombres");
  bloque.paciente = `${bloque.apellidos} ${bloque.nombres}`.trim() || bloque.paciente || "";
  bloque.edad = leer("edit-hc-edad");
  bloque.nacimiento = leer("edit-hc-nacimiento");
  bloque.procedencia = leer("edit-hc-procedencia");
  bloque.nacionalidad = leer("edit-hc-nacionalidad");
  bloque.sso = leer("edit-hc-sso");
  bloque.direccion = leer("edit-hc-direccion");
  bloque.telefono = leer("edit-hc-telefono");
  bloque.emergencia_contacto = leer("edit-hc-emergencia-contacto");
  bloque.parentesco = leer("edit-hc-parentesco");
  bloque.emergencia_dir_tel = leer("edit-hc-emergencia-dir-tel");
  bloque.fecha_adm_ant = leer("edit-hc-fecha-adm-ant");
  bloque.motivo_admision = leer("edit-hc-motivo-admision");
  bloque.enfermedad_actual = leer("edit-hc-enfermedad-actual");
  bloque.diagnostico = leer("edit-hc-diagnostico");
  bloque.firma_medico = leer("edit-hc-firma-medico");
  bloque.firma_jefe_servicio = leer("edit-hc-firma-jefe-servicio");
  bloque.condicion_salida = leer("edit-hc-condicion-salida");
  bloque.diagnostico_final = leer("edit-hc-diagnostico-final");
  bloque.tratamiento = leer("edit-hc-tratamiento");
  bloque.fecha_salida = leer("edit-hc-fecha-salida");
  bloque.hora_salida = leer("edit-hc-hora-salida");
  bloque.firma_jefe_depto = leer("edit-hc-firma-jefe-depto");
  bloque.anatomo_patologico = leer("edit-hc-anatomo-patologico");

  if (!Array.isArray(bloque.notas_aclaratorias)) {
    bloque.notas_aclaratorias = [];
  }

  const sello = obtenerFechaYHoraActual();
  bloque.notas_aclaratorias.push({
    fecha: sello.fechaHoraCompleta,
    operador: obtenerOperadorActualSeguro(),
    motivo: `Edición de historia clínica: ${motivo}`,
    diagnostico_anterior: diagnosticoAnterior,
    tratamiento_anterior: tratamientoAnterior,
    diagnostico_nuevo: bloque.diagnostico,
    tratamiento_nuevo: bloque.tratamiento
  });

  editandoHistoriaActual = false;
  await recalcularHashesDesde(indiceGlobal);
  guardarCadenaLocal(bloquesActuales);
  indiceSeleccionado = indiceBloque;
  await renderizarCadena();
  const bloquesActualizados = obtenerBloquesDelOperadorActual();
  mostrarHistoriaClinicaPaciente(bloquesActualizados[indiceBloque], indiceBloque);
}

function mostrarHistoriaClinicaPaciente(bloque, indiceBloque = indiceSeleccionado) {
  const seccion = document.getElementById("vista-historia-clinica");
  const destino = document.getElementById("contenido-historia-clinica");
  if (!seccion || !destino || !bloque) return;

  const obtenerTexto = (valor, respaldo = "—") => {
    const limpio = (valor ?? "").toString().trim();
    return limpio ? limpio : respaldo;
  };

  const nombreCompletoPaciente = obtenerTexto(
    bloque.paciente || `${bloque.apellidos || ""} ${bloque.nombres || ""}`
  );

  const campo = (id, valorActual, placeholder = "") => {
    if (!editandoHistoriaActual) {
      return `<span>${obtenerTexto(valorActual)}</span>`;
    }
    return `<input type="text" id="${id}" value="${escaparAttr(valorActual)}" placeholder="${escaparAttr(placeholder)}" style="width: 100%; padding: 4px 6px; margin-top: 2px; box-sizing: border-box;">`;
  };

  const area = (id, valorActual, rows = 2, placeholder = "") => {
    if (!editandoHistoriaActual) {
      return `<div style="margin-top: 4px;">${obtenerTexto(valorActual)}</div>`;
    }
    return `<textarea id="${id}" rows="${rows}" placeholder="${escaparAttr(placeholder)}" style="width: 100%; padding: 6px; margin-top: 4px; box-sizing: border-box;">${escaparAttr(valorActual)}</textarea>`;
  };

  const salidaHtml = !editandoHistoriaActual
    ? obtenerTexto(bloque.condicion_salida)
    : `
      <select id="edit-hc-condicion-salida" style="padding: 4px 6px; margin-left: 6px;">
        <option value="">Seleccione...</option>
        <option value="Curación" ${bloque.condicion_salida === "Curación" ? "selected" : ""}>Curación</option>
        <option value="Mejoría" ${bloque.condicion_salida === "Mejoría" ? "selected" : ""}>Mejoría</option>
        <option value="Muerte (Autopsia pedida)" ${bloque.condicion_salida === "Muerte (Autopsia pedida)" ? "selected" : ""}>Muerte (Autopsia pedida)</option>
        <option value="Otras causas" ${bloque.condicion_salida === "Otras causas" ? "selected" : ""}>Otras causas</option>
      </select>
    `;

  const botonPdfHtml = !editandoHistoriaActual
    ? `<button type="button" id="btn-descargar-pdf-hc" class="btn-primario btn-mini">Descargar PDF</button>`
    : "";

  const panelEdicionHtml = editandoHistoriaActual
    ? `
      <div style="margin-top: 14px; padding: 12px; background: #f4f7fa; border: 1px solid #111;">
        <strong>Motivo de la edición (obligatorio para registrar en notas aclaratorias y recalcular hash):</strong>
        <input type="text" id="edit-hc-motivo" placeholder="Ej. Corrección de dato clínico o actualización de evolución" style="width: 100%; padding: 6px; margin: 8px 0; box-sizing: border-box;">
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button type="button" id="btn-guardar-edicion-hc" class="btn-primario btn-mini">Guardar cambios y recalcular hash</button>
          <button type="button" id="btn-cancelar-edicion-hc" class="btn-secundario btn-mini">Cancelar edición</button>
        </div>
      </div>
    `
    : "";

  destino.innerHTML = `
    <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; margin-top: 10px;">
      ${botonPdfHtml}
      <button type="button" id="btn-editar-hc" class="btn-secundario btn-mini">
        ${editandoHistoriaActual ? "Editando historia..." : "Editar historia clínica"}
      </button>
    </div>

    <div id="hoja-hc-imprimible" style="border: 2px solid #111; padding: 16px; background: #ffffff; color: #111; font-family: Arial, sans-serif;">
      <div style="display: grid; grid-template-columns: 1.4fr 1fr; border-bottom: 2px solid #111; padding-bottom: 10px; gap: 12px;">
        <div>
          <div style="font-weight: bold; font-size: 1.05rem;">Hospital.SitioUno</div>
          <div style="margin-top: 10px; text-align: center;">
            <div style="font-size: 1.35rem; font-weight: bold; letter-spacing: 1px;">HISTORIA CLÍNICA</div>
            <div style="font-size: 0.95rem; font-weight: bold;">Parte I</div>
          </div>
        </div>

        <div style="border-left: 2px solid #111; padding-left: 12px; font-size: 0.9rem; line-height: 1.65;">
          <div><strong>Historia N°:</strong> ${campo("edit-hc-historia-num", bloque.historia_num)}</div>
          <div><strong>Cédula de Identidad N°:</strong> ${campo("edit-hc-cedula", bloque.cedula)}</div>
          <div><strong>Fecha de Admisión:</strong> ${obtenerTexto(bloque.fecha_admision || bloque.fecha)}</div>
          <div><strong>Hora:</strong> ${obtenerTexto(bloque.hora_admision || bloque.hora)}</div>
          <div><strong>Servicio:</strong> ${campo("edit-hc-servicio", bloque.servicio)}</div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #111; padding: 8px 0; gap: 10px; font-size: 0.92rem;">
        <div><strong>Apellidos:</strong> ${campo("edit-hc-apellidos", bloque.apellidos)}</div>
        <div><strong>Nombres:</strong> ${campo("edit-hc-nombres", bloque.nombres || nombreCompletoPaciente)}</div>
      </div>

      <div style="display: grid; grid-template-columns: 0.7fr 1.3fr; border-bottom: 1px solid #111; padding: 8px 0; gap: 10px; font-size: 0.92rem;">
        <div><strong>Edad:</strong> ${campo("edit-hc-edad", bloque.edad)}</div>
        <div><strong>Fecha y Lugar de Nacimiento:</strong> ${campo("edit-hc-nacimiento", bloque.nacimiento)}</div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #111; padding: 8px 0; gap: 10px; font-size: 0.92rem;">
        <div><strong>Procedencia por Estado:</strong> ${campo("edit-hc-procedencia", bloque.procedencia)}</div>
        <div><strong>Nacionalidad:</strong> ${campo("edit-hc-nacionalidad", bloque.nacionalidad)}</div>
        <div><strong>S.S.O u Otros:</strong> ${campo("edit-hc-sso", bloque.sso)}</div>
      </div>

      <div style="display: grid; grid-template-columns: 1.4fr 1fr; border-bottom: 1px solid #111; padding: 8px 0; gap: 10px; font-size: 0.92rem;">
        <div><strong>Dirección Actual Completa:</strong> ${campo("edit-hc-direccion", bloque.direccion)}</div>
        <div><strong>Teléfono:</strong> ${campo("edit-hc-telefono", bloque.telefono)}</div>
      </div>

      <div style="display: grid; grid-template-columns: 1.3fr 1fr; border-bottom: 1px solid #111; padding: 8px 0; gap: 10px; font-size: 0.92rem;">
        <div><strong>Avisar en Caso de Emergencia a:</strong> ${campo("edit-hc-emergencia-contacto", bloque.emergencia_contacto)}</div>
        <div><strong>Parentesco:</strong> ${campo("edit-hc-parentesco", bloque.parentesco)}</div>
      </div>

      <div style="display: grid; grid-template-columns: 1.3fr 1fr; border-bottom: 2px solid #111; padding: 8px 0; gap: 10px; font-size: 0.92rem;">
        <div><strong>Dirección y Teléfono:</strong> ${campo("edit-hc-emergencia-dir-tel", bloque.emergencia_dir_tel)}</div>
        <div><strong>Fecha Admisión Ant.:</strong> ${campo("edit-hc-fecha-adm-ant", bloque.fecha_adm_ant)}</div>
      </div>

      <div style="text-align: center; font-size: 0.82rem; border-bottom: 1px solid #111; padding: 5px 0;">
        Nota: Al ser admitido el paciente debe firmar la autorización que aparece al dorso de la hoja.
      </div>

      <div style="border-bottom: 1px solid #111; padding: 8px 0; font-size: 0.92rem;">
        <strong>MOTIVO DE ADMISIÓN:</strong> ${campo("edit-hc-motivo-admision", bloque.motivo_admision)}
      </div>

      <div style="border-bottom: 1px solid #111; padding: 8px 0; font-size: 0.92rem;">
        <strong>ENFERMEDAD ACTUAL:</strong> (Hacer relato conciso y completo de las dolencias, indicando fecha de comienzo, duración y tratamiento de cada una de ellas)
        ${area("edit-hc-enfermedad-actual", bloque.enfermedad_actual, 3)}
      </div>

      <div style="border-bottom: 2px solid #111; padding: 8px 0; font-size: 0.92rem;">
        <strong>DIAGNÓSTICO DE ADMISIÓN:</strong>
        ${area("edit-hc-diagnostico", bloque.diagnostico, 2)}
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; border-bottom: 2px solid #111; padding: 12px 0; gap: 16px; text-align: center; font-size: 0.9rem;">
        <div>
          <div style="border-bottom: 1px solid #111; min-height: 22px; margin-bottom: 4px;">${campo("edit-hc-firma-medico", bloque.firma_medico)}</div>
          <strong>Firma del Médico de Admisión</strong>
        </div>
        <div>
          <div style="border-bottom: 1px solid #111; min-height: 22px; margin-bottom: 4px;">${campo("edit-hc-firma-jefe-servicio", bloque.firma_jefe_servicio)}</div>
          <strong>Firma del Jefe de Servicio</strong>
        </div>
      </div>

      <div style="border-bottom: 1px solid #111; padding: 8px 0; font-size: 0.92rem;">
        <strong>SALIDA:</strong> ${salidaHtml}
      </div>

      <div style="border-bottom: 1px solid #111; padding: 8px 0; font-size: 0.92rem;">
        <strong>DIAGNÓSTICO CLÍNICO FINAL:</strong> ${campo("edit-hc-diagnostico-final", bloque.diagnostico_final)}
      </div>

      <div style="border-bottom: 1px solid #111; padding: 8px 0; font-size: 0.92rem;">
        <strong>INTERVENCIÓN O TRATAMIENTO:</strong>
        ${area("edit-hc-tratamiento", bloque.tratamiento, 2)}
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr 1.2fr; border-bottom: 1px solid #111; padding: 8px 0; gap: 10px; font-size: 0.9rem;">
        <div><strong>FECHA DE SALIDA:</strong> ${campo("edit-hc-fecha-salida", bloque.fecha_salida)}</div>
        <div><strong>HORA:</strong> ${campo("edit-hc-hora-salida", bloque.hora_salida)}</div>
        <div><strong>FIRMA DEL JEFE DEL DEPARTAMENTO:</strong> ${campo("edit-hc-firma-jefe-depto", bloque.firma_jefe_depto)}</div>
      </div>

      <div style="padding-top: 8px; font-size: 0.92rem;">
        <strong>DIAGNÓSTICO ANATOMO-PATOLÓGICO:</strong> ${campo("edit-hc-anatomo-patologico", bloque.anatomo_patologico)}
      </div>

      <div style="display: flex; justify-content: space-between; margin-top: 12px; padding-top: 6px; border-top: 2px solid #111; font-size: 0.85rem; font-weight: bold;">
        <span>H.C.I.</span>
        <span>HISTORIA I</span>
      </div>
    </div>

    ${panelEdicionHtml}
  `;

  document.getElementById("btn-descargar-pdf-hc")?.addEventListener("click", descargarHistoriaClinicaPDF);

  document.getElementById("btn-editar-hc")?.addEventListener("click", () => {
    editandoHistoriaActual = true;
    mostrarHistoriaClinicaPaciente(bloque, indiceBloque);
  });

  document.getElementById("btn-cancelar-edicion-hc")?.addEventListener("click", () => {
    editandoHistoriaActual = false;
    mostrarHistoriaClinicaPaciente(bloque, indiceBloque);
  });

  document.getElementById("btn-guardar-edicion-hc")?.addEventListener("click", () => {
    if (typeof indiceBloque === "number" && indiceBloque >= 0) {
      guardarEdicionHistoriaClinica(indiceBloque);
    }
  });

  seccion.style.display = "block";
  seccion.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderizarDesglose(bloque, infoIntegridad, indiceBloque) {
  const contenedor = document.getElementById("desglose-hash");
  if (!contenedor) return;

  if (!bloque) {
    contenedor.innerHTML =
      '<p class="placeholder-desglose">Seleccione un bloque de la cadena superior para visualizar el desglose completo de sus campos, timestamp, hash actual y hash anterior.</p>';
    return;
  }

  const bloquesOperador = obtenerBloquesDelOperadorActual();
  const fecha = bloque.fecha ?? bloque.timestamp ?? "Sin fecha";
  const cedula = bloque.cedula ?? "No especificada";
  const paciente = bloque.paciente ?? (`${bloque.apellidos || ""} ${bloque.nombres || ""}`.trim() || "Sin nombre");
  const diagnostico = bloque.diagnostico ?? "";
  const tratamiento = bloque.tratamiento ?? "";
  const hashActual = bloque.hash ?? infoIntegridad?.hashCalculado ?? "";
  const hashAnterior = bloque.hash_anterior ?? bloque.prev_hash ?? "0";
  const notas = Array.isArray(bloque.notas_aclaratorias) ? bloque.notas_aclaratorias : [];

  const historialPaciente = bloquesOperador.filter((b) => clavePaciente(b) === clavePaciente(bloque));

  const notasHtml = notas.length
    ? notas
        .map(
          (n, idxNota) => `
          <div style="margin-bottom:8px; padding:8px; background:#fff; border:1px solid #cfd8e0; border-radius:4px;">
            <strong>Corrección #${idxNota + 1}</strong> (${n.fecha} · ${n.operador})<br>
            <span><strong>Motivo:</strong> ${n.motivo}</span><br>
            <span><strong>Diagnóstico previo:</strong> ${n.diagnostico_anterior}</span><br>
            <span><strong>Tratamiento previo:</strong> ${n.tratamiento_anterior}</span>
          </div>`
        )
        .join("")
    : "<span>Sin notas aclaratorias registradas.</span>";

  contenedor.innerHTML = `
    <table class="tabla-desglose">
      <tr><th>Fecha y hora</th><td>${fecha}</td></tr>
      <tr><th>Cédula de identidad</th><td>${cedula}</td></tr>
      <tr><th>Paciente</th><td>${paciente} (${historialPaciente.length} registro(s) en historial)</td></tr>
      <tr><th>Diagnóstico vigente</th><td class="mono">${diagnostico}</td></tr>
      <tr><th>Tratamiento vigente</th><td class="mono">${tratamiento}</td></tr>
      <tr><th>Notas / correcciones</th><td>${notasHtml}</td></tr>
      <tr><th>Hash actual (SHA-256)</th><td class="mono">${hashActual}</td></tr>
      <tr><th>Hash bloque anterior</th><td class="mono">${hashAnterior}</td></tr>
      <tr><th>Hash recalculado</th><td class="mono">${infoIntegridad?.hashCalculado || ""}</td></tr>
    </table>

    <div class="caja-correccion">
      <strong>Registrar corrección / nota aclaratoria (mantiene registro previo y actualiza hash en cascada)</strong>
      <input type="text" id="nota-motivo" placeholder="Motivo del error humano o aclaración médica">
      <input type="text" id="nota-diagnostico" placeholder="Nuevo diagnóstico (dejar vacío para conservar el actual)">
      <input type="text" id="nota-tratamiento" placeholder="Nuevo tratamiento (dejar vacío para conservar el actual)">
      <button type="button" id="btn-guardar-nota" class="btn-primario btn-mini">Guardar corrección en bloque</button>
    </div>
  `;

  const btnNota = document.getElementById("btn-guardar-nota");
  if (btnNota) {
    btnNota.addEventListener("click", () => agregarNotaAclaratoria(indiceBloque));
  }
}

async function renderizarCadena() {
  const bloquesOperador = obtenerBloquesDelOperadorActual();
  const validaciones = await verificarIntegridadCadena(bloquesOperador);
  const visitasPorPaciente = contarVisitasPorPaciente(bloquesOperador);
  const cadenaIntegra = validaciones.every((v) => v.valido);

  const lista = document.getElementById("lista-bloques");
  const bannerEstado = document.getElementById("estado");
  const filtro = (document.getElementById("buscador")?.value || "").trim().toLowerCase();

  if (!lista) return;

  if (bannerEstado) {
    if (bloquesOperador.length === 0) {
      bannerEstado.textContent = "Cadena vacía para este operador: registre el primer bloque clínico para iniciar.";
    } else if (cadenaIntegra) {
      bannerEstado.textContent = `Cadena íntegra (${bloquesOperador.length} registro(s) verificados).`;
    } else {
      bannerEstado.textContent = "Advertencia: se detectó una inconsistencia en uno o más registros.";
    }
  }

  lista.innerHTML = "";

  bloquesOperador.forEach((bloque, i) => {
    const info = validaciones[i];
    const clave = clavePaciente(bloque);
    const totalVisitas = clave ? visitasPorPaciente[clave] || 1 : 1;
    const notasCount = Array.isArray(bloque.notas_aclaratorias) ? bloque.notas_aclaratorias.length : 0;

    const textoBusqueda = [
      bloque.historia_num ?? "",
      bloque.cedula ?? "",
      bloque.paciente ?? "",
      bloque.apellidos ?? "",
      bloque.nombres ?? "",
      bloque.servicio ?? "",
      bloque.diagnostico ?? "",
      bloque.tratamiento ?? "",
      bloque.hash ?? "",
      bloque.hash_anterior ?? ""
    ]
      .join(" ")
      .toLowerCase();

    if (filtro && !textoBusqueda.includes(filtro)) return;

    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta-bloque";
    if (!info.valido) tarjeta.classList.add("alterado");
    if (indiceSeleccionado === i) tarjeta.classList.add("seleccionado");

    const fecha = bloque.fecha ?? bloque.timestamp ?? "";
    const hora = bloque.hora ?? "";
    const cedula = bloque.cedula ?? "S/C";
    const paciente = bloque.paciente ?? (`${bloque.apellidos || ""} ${bloque.nombres || ""}`.trim() || "Sin nombre");
    const diagnostico = bloque.diagnostico ?? "";
    const tratamiento = bloque.tratamiento ?? "";
    const hashCorto = (bloque.hash || info.hashCalculado || "").slice(0, 18);
    const prevCorto = (bloque.hash_anterior ?? bloque.prev_hash ?? "0").slice(0, 18);

    const badgeRecurrencia =
      totalVisitas > 1
        ? `<span class="badge-recurrencia">${totalVisitas} visitas</span>`
        : "";

    const badgeCorreccion =
      notasCount > 0
        ? `<span class="badge-recurrencia">${notasCount} corrección(es)</span>`
        : "";

    tarjeta.innerHTML = `
      <div class="bloque-estado">${info.valido ? "VÁLIDO" : "ALTERADO"} ${badgeRecurrencia} ${badgeCorreccion}</div>
      <p><strong>Fecha / Hora:</strong> ${fecha} ${hora}</p>
      <p><strong>Cédula:</strong> ${cedula}</p>
      <p><strong>Paciente:</strong> ${paciente}</p>
      <p><strong>Diagnóstico:</strong> ${diagnostico}</p>
      <p><strong>Tratamiento:</strong> ${tratamiento}</p>
      <div class="bloque-hash">
        <div><strong>Hash:</strong> ${hashCorto}...</div>
        <div><strong>Prev:</strong> ${prevCorto}...</div>
      </div>
      <div class="bloque-acciones">
        <button type="button" class="btn-secundario btn-mini btn-ver-historia">Ver historia paciente</button>
      </div>
    `;

    tarjeta.addEventListener("click", () => {
      indiceSeleccionado = i;
      renderizarDesglose(bloque, info, i);
      renderizarCadena();
    });

    const btnVerHistoria = tarjeta.querySelector(".btn-ver-historia");
    if (btnVerHistoria) {
      btnVerHistoria.addEventListener("click", (ev) => {
        ev.stopPropagation();
        indiceSeleccionado = i;
        editandoHistoriaActual = false;
        mostrarHistoriaClinicaPaciente(bloque, i);
      });
    }

    lista.appendChild(tarjeta);
  });

  if (indiceSeleccionado !== null && bloquesOperador[indiceSeleccionado]) {
    renderizarDesglose(bloquesOperador[indiceSeleccionado], validaciones[indiceSeleccionado], indiceSeleccionado);
  } else {
    renderizarDesglose(null, null, null);
  }
}

function leerValor(id) {
  return (document.getElementById(id)?.value || "").trim();
}

function limpiarCampos(ids) {
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
}

function obtenerCedulaFormateada() {
  const tipoEl = document.getElementById("tipo-identificacion");
  const prefijoExtEl = document.getElementById("prefijo-no-venezolano");
  const cedulaEl = document.getElementById("nueva-cedula");
  const previewEl = document.getElementById("vista-previa-cedula");

  const tipo = tipoEl?.value || "V-";
  const soloNumeros = (cedulaEl?.value || "").replace(/\D+/g, "");
  if (cedulaEl && cedulaEl.value !== soloNumeros) {
    cedulaEl.value = soloNumeros;
  }

  let valorFinal = "";
  if (tipo === "V-") {
    valorFinal = soloNumeros ? `V-${soloNumeros}` : "";
    if (previewEl) previewEl.textContent = `Formato: V-${soloNumeros || "..."}`;
  } else {
    const modoExt = prefijoExtEl?.value || "E-";
    if (modoExt === "OTRO") {
      valorFinal = soloNumeros ? `ID-${soloNumeros}` : "";
      if (previewEl) previewEl.textContent = `Asignación propia: ID-${soloNumeros || "..."}`;
    } else {
      valorFinal = soloNumeros ? `${modoExt}${soloNumeros}` : "";
      if (previewEl) previewEl.textContent = `Formato: ${modoExt}${soloNumeros || "..."}`;
    }
  }

  return valorFinal;
}

function obtenerNacionalidadSeleccionada() {
  const selectNac = document.getElementById("nueva-nacionalidad");
  const inputOtra = document.getElementById("otra-nacionalidad");
  const elegida = (selectNac?.value || "").trim();
  if (elegida === "Otra") {
    return (inputOtra?.value || "").trim();
  }
  return elegida;
}

function obtenerEdadFormateada() {
  const edadEl = document.getElementById("nueva-edad");
  const raw = (edadEl?.value || "").replace(/\D+/g, "");
  if (!raw) return "";
  const numero = Math.min(130, Math.max(0, parseInt(raw, 10)));
  if (edadEl) edadEl.value = String(numero);
  return `${numero} años`;
}

function obtenerFechaAdmAnterior() {
  const estadoEl = document.getElementById("estado-adm-ant");
  const fechaEl = document.getElementById("nueva-fecha-adm-ant");
  const modo = estadoEl?.value || "FECHA";
  if (modo !== "FECHA") {
    return modo;
  }
  return (fechaEl?.value || "").trim();
}

function configurarRestriccionesFormulario() {
  const tipoId = document.getElementById("tipo-identificacion");
  const prefijoExt = document.getElementById("prefijo-no-venezolano");
  const inputCedula = document.getElementById("nueva-cedula");

  const actualizarControlesCedula = () => {
    const esVenezolano = (tipoId?.value || "V-") === "V-";
    if (prefijoExt) {
      prefijoExt.style.display = esVenezolano ? "none" : "inline-block";
    }
    if (inputCedula) {
      inputCedula.placeholder = esVenezolano
        ? "Solo números (Ej. 24567890)"
        : "Solo números de identificación / asignación";
    }
    obtenerCedulaFormateada();
  };

  tipoId?.addEventListener("change", actualizarControlesCedula);
  prefijoExt?.addEventListener("change", obtenerCedulaFormateada);
  inputCedula?.addEventListener("input", obtenerCedulaFormateada);
  actualizarControlesCedula();

  const selectNac = document.getElementById("nueva-nacionalidad");
  const inputOtraNac = document.getElementById("otra-nacionalidad");
  const actualizarOtraNac = () => {
    if (!inputOtraNac) return;
    const esOtra = selectNac?.value === "Otra";
    inputOtraNac.style.display = esOtra ? "block" : "none";
    if (!esOtra) inputOtraNac.value = "";
  };
  selectNac?.addEventListener("change", actualizarOtraNac);
  actualizarOtraNac();

  const estadoAdmAnt = document.getElementById("estado-adm-ant");
  const fechaAdmAnt = document.getElementById("nueva-fecha-adm-ant");
  const actualizarAdmAnt = () => {
    if (!fechaAdmAnt) return;
    const esFecha = (estadoAdmAnt?.value || "FECHA") === "FECHA";
    fechaAdmAnt.style.display = esFecha ? "inline-block" : "none";
    if (!esFecha) fechaAdmAnt.value = "";
  };
  estadoAdmAnt?.addEventListener("change", actualizarAdmAnt);
  actualizarAdmAnt();

  ["nuevos-apellidos", "nuevos-nombres"].forEach((id) => {
    const el = document.getElementById(id);
    el?.addEventListener("input", () => {
      el.value = el.value.replace(/[^A-Za-zÁÉÍÓÚÜáéíóúüÑñ\s'-]/g, "");
    });
  });

  const telEl = document.getElementById("nuevo-telefono");
  telEl?.addEventListener("input", () => {
    telEl.value = telEl.value.replace(/[^0-9+\-\s()]/g, "");
  });

  const edadEl = document.getElementById("nueva-edad");
  edadEl?.addEventListener("input", () => {
    obtenerEdadFormateada();
  });
}

async function agregarBloqueClinico() {
  const operadorActual = obtenerOperadorActualSeguro();
  const bloquesOperador = obtenerBloquesDelOperadorActual();
  const ultimoBloque = bloquesOperador[bloquesOperador.length - 1];
  const nuevoIndice = bloquesOperador.length;
  const hashAnterior = ultimoBloque
    ? (ultimoBloque.hash || (await calcularHashBloque(ultimoBloque)))
    : "0";

  const historiaNum = leerValor("nueva-historia-num");
  const cedula = obtenerCedulaFormateada();
  const servicio = leerValor("nuevo-servicio");
  const apellidos = leerValor("nuevos-apellidos");
  const nombres = leerValor("nuevos-nombres");
  const edad = obtenerEdadFormateada();
  const nacimiento = leerValor("nuevo-nacimiento");
  const procedencia = leerValor("nueva-procedencia");
  const nacionalidad = obtenerNacionalidadSeleccionada();
  const sso = leerValor("nuevo-sso");
  const direccion = leerValor("nueva-direccion");
  const telefono = leerValor("nuevo-telefono");
  const emergenciaContacto = leerValor("nueva-emergencia-contacto");
  const parentesco = leerValor("nuevo-parentesco");
  const emergenciaDirTel = leerValor("nueva-emergencia-dir-tel");
  const fechaAdmAnt = obtenerFechaAdmAnterior();
  const motivoAdmision = leerValor("nuevo-motivo-admision");
  const enfermedadActual = leerValor("nueva-enfermedad-actual");
  const diagnostico = leerValor("nuevo-diagnostico");
  const tratamiento = leerValor("nuevo-tratamiento");
  const firmaMedico = leerValor("nueva-firma-medico");
  const firmaJefeServicio = leerValor("nueva-firma-jefe-servicio");
  const condicionSalida = leerValor("nueva-condicion-salida");
  const diagnosticoFinal = leerValor("nuevo-diagnostico-final");
  const fechaSalida = leerValor("nueva-fecha-salida");
  const horaSalida = leerValor("nueva-hora-salida");
  const firmaJefeDepto = leerValor("nueva-firma-jefe-depto");
  const anatomoPatologico = leerValor("nuevo-anatomo-patologico");

  const paciente = `${apellidos} ${nombres}`.trim();

  if (!cedula || !paciente || !diagnostico || !tratamiento) {
    alert("Complete cédula (solo números), apellidos y nombres, diagnóstico de admisión e intervención o tratamiento.");
    return;
  }

  const selloTiempo = obtenerFechaYHoraActual();

  const nuevoBloque = {
    indice: nuevoIndice,
    fecha: selloTiempo.fecha,
    hora: selloTiempo.hora,
    fecha_admision: selloTiempo.fecha,
    hora_admision: selloTiempo.hora,
    historia_num: historiaNum,
    cedula,
    servicio,
    apellidos,
    nombres,
    paciente,
    edad,
    nacimiento,
    procedencia,
    nacionalidad,
    sso,
    direccion,
    telefono,
    emergencia_contacto: emergenciaContacto,
    parentesco,
    emergencia_dir_tel: emergenciaDirTel,
    fecha_adm_ant: fechaAdmAnt,
    motivo_admision: motivoAdmision,
    enfermedad_actual: enfermedadActual,
    diagnostico,
    tratamiento,
    firma_medico: firmaMedico,
    firma_jefe_servicio: firmaJefeServicio,
    condicion_salida: condicionSalida,
    diagnostico_final: diagnosticoFinal,
    fecha_salida: fechaSalida,
    hora_salida: horaSalida,
    firma_jefe_depto: firmaJefeDepto,
    anatomo_patologico: anatomoPatologico,
    operador: operadorActual,
    notas_aclaratorias: [],
    hash_anterior: hashAnterior
  };

  nuevoBloque.hash = await calcularHashBloque(nuevoBloque);

  bloquesActuales.push(nuevoBloque);
  guardarCadenaLocal(bloquesActuales);
  indiceSeleccionado = bloquesOperador.length;

  limpiarCampos([
    "nueva-historia-num",
    "nueva-cedula",
    "nuevo-servicio",
    "nuevos-apellidos",
    "nuevos-nombres",
    "nueva-edad",
    "nuevo-nacimiento",
    "nueva-procedencia",
    "nueva-nacionalidad",
    "otra-nacionalidad",
    "nuevo-sso",
    "nueva-direccion",
    "nuevo-telefono",
    "nueva-emergencia-contacto",
    "nuevo-parentesco",
    "nueva-emergencia-dir-tel",
    "nueva-fecha-adm-ant",
    "nuevo-motivo-admision",
    "nueva-enfermedad-actual",
    "nuevo-diagnostico",
    "nuevo-tratamiento",
    "nueva-firma-medico",
    "nueva-firma-jefe-servicio",
    "nueva-condicion-salida",
    "nuevo-diagnostico-final",
    "nueva-fecha-salida",
    "nueva-hora-salida",
    "nueva-firma-jefe-depto",
    "nuevo-anatomo-patologico"
  ]);

  const tipoId = document.getElementById("tipo-identificacion");
  if (tipoId) tipoId.value = "V-";
  const prefijoExt = document.getElementById("prefijo-no-venezolano");
  if (prefijoExt) {
    prefijoExt.value = "E-";
    prefijoExt.style.display = "none";
  }
  const otraNac = document.getElementById("otra-nacionalidad");
  if (otraNac) otraNac.style.display = "none";
  const estadoAdmAnt = document.getElementById("estado-adm-ant");
  if (estadoAdmAnt) estadoAdmAnt.value = "FECHA";
  const fechaAdmAntEl = document.getElementById("nueva-fecha-adm-ant");
  if (fechaAdmAntEl) fechaAdmAntEl.style.display = "inline-block";
  obtenerCedulaFormateada();

  await renderizarCadena();
}

function limpiarVistaHistoriaClinica() {
  indiceSeleccionado = null;
  editandoHistoriaActual = false;

  const seccion = document.getElementById("vista-historia-clinica");
  const destino = document.getElementById("contenido-historia-clinica");

  if (destino) {
    destino.innerHTML = "";
  }
  if (seccion) {
    seccion.style.display = "none";
  }
}

function iniciarAppClinica() {
  limpiarVistaHistoriaClinica();
  bloquesActuales = normalizarCadenaInicial();
  renderizarCadena();
}

document.addEventListener("DOMContentLoaded", () => {
  configurarRestriccionesFormulario();

  const btnAgregar = document.getElementById("boton-agregar");
  const inputBuscador = document.getElementById("buscador");
  const btnCerrarHistoria = document.getElementById("btn-cerrar-historia");
  const btnExportarGit = document.getElementById("btn-exportar-git");

  if (btnAgregar) {
    btnAgregar.addEventListener("click", agregarBloqueClinico);
  }

  if (inputBuscador) {
    inputBuscador.addEventListener("input", () => {
      renderizarCadena();
    });
  }

  if (btnCerrarHistoria) {
    btnCerrarHistoria.addEventListener("click", () => {
      limpiarVistaHistoriaClinica();
    });
  }

  if (btnExportarGit) {
    btnExportarGit.addEventListener("click", exportarHistoriasParaGit);
  }

  if (typeof obtenerUsuarioActivo === "function" && obtenerUsuarioActivo()) {
    iniciarAppClinica();
  }
});
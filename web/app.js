const CLAVE_CADENA_LOCAL = "hci_cadena_bloques_v1";
let bloquesActuales = [];
let indiceSeleccionado = null;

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
  const nom = (bloque.paciente || "").trim().toLowerCase();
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
    cedula: bloque.cedula ?? "",
    paciente: bloque.paciente ?? "",
    diagnostico: bloque.diagnostico ?? "",
    tratamiento: bloque.tratamiento ?? "",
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
  for (let i = indiceInicio; i < bloquesActuales.length; i++) {
    if (i > 0) {
      bloquesActuales[i].hash_anterior = bloquesActuales[i - 1].hash;
    }
    bloquesActuales[i].hash = await calcularHashBloque(bloquesActuales[i]);
  }
}

async function agregarNotaAclaratoria(indiceBloque) {
  const bloque = bloquesActuales[indiceBloque];
  if (!bloque) return;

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

  const nota = {
    fecha: new Date().toLocaleString("es-VE"),
    operador: typeof obtenerUsuarioActivo === "function" ? obtenerUsuarioActivo() : "operador",
    motivo,
    diagnostico_anterior: bloque.diagnostico ?? "",
    tratamiento_anterior: bloque.tratamiento ?? "",
    diagnostico_nuevo: nuevoDiag || bloque.diagnostico || "",
    tratamiento_nuevo: nuevoTrat || bloque.tratamiento || ""
  };

  if (nuevoDiag) bloque.diagnostico = nuevoDiag;
  if (nuevoTrat) bloque.tratamiento = nuevoTrat;
  bloque.notas_aclaratorias.push(nota);

  await recalcularHashesDesde(indiceBloque);
  guardarCadenaLocal(bloquesActuales);
  indiceSeleccionado = indiceBloque;
  await renderizarCadena();
}

function renderizarDesglose(bloque, infoIntegridad, indiceBloque) {
  const contenedor = document.getElementById("desglose-hash");
  if (!contenedor) return;

  if (!bloque) {
    contenedor.innerHTML =
      '<p class="placeholder-desglose">Seleccione un bloque de la cadena superior para visualizar el desglose completo de sus campos, timestamp, hash actual y hash anterior.</p>';
    return;
  }

  const fecha = bloque.fecha ?? bloque.timestamp ?? "Sin fecha";
  const cedula = bloque.cedula ?? "No especificada";
  const paciente = bloque.paciente ?? "Sin nombre";
  const diagnostico = bloque.diagnostico ?? "";
  const tratamiento = bloque.tratamiento ?? "";
  const hashActual = bloque.hash ?? infoIntegridad?.hashCalculado ?? "";
  const hashAnterior = bloque.hash_anterior ?? bloque.prev_hash ?? "0";
  const notas = Array.isArray(bloque.notas_aclaratorias) ? bloque.notas_aclaratorias : [];

  const historialPaciente = bloquesActuales.filter((b) => clavePaciente(b) === clavePaciente(bloque));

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
  const lista = document.getElementById("lista-bloques");
  const bannerEstado = document.getElementById("estado");
  const filtro = (document.getElementById("buscador")?.value || "").trim().toLowerCase();

  if (!lista) return;

  const validaciones = await verificarIntegridadCadena(bloquesActuales);
  const visitasPorPaciente = contarVisitasPorPaciente(bloquesActuales);
  const cadenaIntegra = validaciones.every((v) => v.valido);

  if (bannerEstado) {
    if (bloquesActuales.length === 0) {
      bannerEstado.textContent = "Cadena vacía: registre el primer bloque clínico para iniciar.";
    } else if (cadenaIntegra) {
      bannerEstado.textContent = `Cadena íntegra (${bloquesActuales.length} registro(s) verificados).`;
    } else {
      bannerEstado.textContent = "Advertencia: se detectó una inconsistencia en uno o más registros.";
    }
  }

  lista.innerHTML = "";

  bloquesActuales.forEach((bloque, i) => {
    const info = validaciones[i];
    const clave = clavePaciente(bloque);
    const totalVisitas = clave ? visitasPorPaciente[clave] || 1 : 1;
    const notasCount = Array.isArray(bloque.notas_aclaratorias) ? bloque.notas_aclaratorias.length : 0;

    const textoBusqueda = [
      bloque.cedula ?? "",
      bloque.paciente ?? "",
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
    const cedula = bloque.cedula ?? "S/C";
    const paciente = bloque.paciente ?? "Sin nombre";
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
      <p><strong>Fecha:</strong> ${fecha}</p>
      <p><strong>Cédula:</strong> ${cedula}</p>
      <p><strong>Paciente:</strong> ${paciente}</p>
      <p><strong>Diagnóstico:</strong> ${diagnostico}</p>
      <p><strong>Tratamiento:</strong> ${tratamiento}</p>
      <div class="bloque-hash">
        <div><strong>Hash:</strong> ${hashCorto}...</div>
        <div><strong>Prev:</strong> ${prevCorto}...</div>
      </div>
      <div class="bloque-acciones">
        <button type="button" class="btn-secundario btn-mini btn-filtrar-paciente">Ver historial paciente</button>
      </div>
    `;

    tarjeta.addEventListener("click", () => {
      indiceSeleccionado = i;
      renderizarDesglose(bloque, info, i);
      renderizarCadena();
    });

    const btnFiltrar = tarjeta.querySelector(".btn-filtrar-paciente");
    if (btnFiltrar) {
      btnFiltrar.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const buscador = document.getElementById("buscador");
        if (buscador) {
          const criterio = (bloque.cedula || bloque.paciente || "").trim();
          buscador.value = buscador.value.trim().toLowerCase() === criterio.toLowerCase() ? "" : criterio;
          renderizarCadena();
        }
      });
    }

    lista.appendChild(tarjeta);
  });

  if (indiceSeleccionado !== null && bloquesActuales[indiceSeleccionado]) {
    renderizarDesglose(bloquesActuales[indiceSeleccionado], validaciones[indiceSeleccionado], indiceSeleccionado);
  } else {
    renderizarDesglose(null, null, null);
  }
}

async function agregarBloqueClinico() {
  const cedulaEl = document.getElementById("nueva-cedula");
  const pacienteEl = document.getElementById("nuevo-paciente");
  const diagnosticoEl = document.getElementById("nuevo-diagnostico");
  const tratamientoEl = document.getElementById("nuevo-tratamiento");

  const cedula = (cedulaEl?.value || "").trim();
  const paciente = (pacienteEl?.value || "").trim();
  const diagnostico = (diagnosticoEl?.value || "").trim();
  const tratamiento = (tratamientoEl?.value || "").trim();

  if (!cedula || !paciente || !diagnostico || !tratamiento) {
    alert("Complete cédula, paciente, diagnóstico y tratamiento para emitir el bloque.");
    return;
  }

  const ultimoBloque = bloquesActuales[bloquesActuales.length - 1];
  const nuevoIndice = bloquesActuales.length;
  const hashAnterior = ultimoBloque ? (ultimoBloque.hash || (await calcularHashBloque(ultimoBloque))) : "0";

  const nuevoBloque = {
    indice: nuevoIndice,
    fecha: new Date().toLocaleString("es-VE"),
    cedula,
    paciente,
    diagnostico,
    tratamiento,
    operador: typeof obtenerUsuarioActivo === "function" ? obtenerUsuarioActivo() : "operador",
    notas_aclaratorias: [],
    hash_anterior: hashAnterior
  };

  nuevoBloque.hash = await calcularHashBloque(nuevoBloque);

  bloquesActuales.push(nuevoBloque);
  guardarCadenaLocal(bloquesActuales);
  indiceSeleccionado = bloquesActuales.length - 1;

  cedulaEl.value = "";
  pacienteEl.value = "";
  diagnosticoEl.value = "";
  tratamientoEl.value = "";

  await renderizarCadena();
}

function iniciarAppClinica() {
  bloquesActuales = normalizarCadenaInicial();
  renderizarCadena();
}

document.addEventListener("DOMContentLoaded", () => {
  const btnAgregar = document.getElementById("boton-agregar");
  const inputBuscador = document.getElementById("buscador");

  if (btnAgregar) {
    btnAgregar.addEventListener("click", agregarBloqueClinico);
  }

  if (inputBuscador) {
    inputBuscador.addEventListener("input", () => {
      renderizarCadena();
    });
  }

  if (typeof obtenerUsuarioActivo === "function" && obtenerUsuarioActivo()) {
    iniciarAppClinica();
  }
});
const OPCIONES_SEXO = ["Femenino", "Masculino"];
const OPCIONES_NACIONALIDAD = [
  "Venezolana", "Colombiana", "Ecuatoriana", "Peruana",
  "Brasileña", "Argentina", "Chilena", "Española",
  "Portuguesa", "Italiana", "Estadounidense", "Otra"
];

function soloDigitos(valor) {
  return String(valor || "").replace(/\D+/g, "");
}

function crearSelectAdmision(id, opciones) {
  const select = document.createElement("select");
  select.id = id;
  select.name = id;
  select.className = "adm-control";

  const vacia = document.createElement("option");
  vacia.value = "";
  vacia.textContent = "Seleccione...";
  select.appendChild(vacia);

  for (const op of opciones) {
    const opt = document.createElement("option");
    opt.value = op;
    opt.textContent = op;
    select.appendChild(opt);
  }
  return select;
}

function crearInputAdmision(id, opts) {
  const cfg = opts || {};
  const input = document.createElement("input");
  input.type = "text";
  input.id = id;
  input.name = id;
  input.className = "adm-control";
  input.value = "";
  if (cfg.maxLength) input.maxLength = cfg.maxLength;
  if (cfg.soloNumeros) {
    input.setAttribute("inputmode", "numeric");
    input.addEventListener("input", function () {
      const limpio = soloDigitos(input.value);
      if (input.value !== limpio) input.value = limpio;
    });
  }
  return input;
}

function crearTextareaAdmision(id, rows) {
  const ta = document.createElement("textarea");
  ta.id = id;
  ta.name = id;
  ta.rows = rows || 3;
  ta.className = "adm-control adm-textarea";
  ta.value = "";
  return ta;
}

function crearCampoAdmision(labelTexto, control, anchoCompleto) {
  const grupo = document.createElement("div");
  grupo.className = anchoCompleto ? "adm-campo adm-campo-completo" : "adm-campo";
  const label = document.createElement("label");
  label.htmlFor = control.id;
  label.className = "adm-etiqueta";
  label.textContent = labelTexto;
  grupo.appendChild(label);
  grupo.appendChild(control);
  return grupo;
}

function crearSeccionAdmision(tituloTexto) {
  const seccion = document.createElement("div");
  seccion.className = "adm-seccion";
  const titulo = document.createElement("h4");
  titulo.className = "adm-seccion-titulo";
  titulo.textContent = tituloTexto;
  const grilla = document.createElement("div");
  grilla.className = "adm-grilla";
  seccion.appendChild(titulo);
  seccion.appendChild(grilla);
  return { seccion: seccion, grilla: grilla };
}

function esPantallaLogin() {
  const textoCuerpo = (document.body && document.body.innerText) || "";
  return /acceso de usuarios/i.test(textoCuerpo) && /iniciar sesión/i.test(textoCuerpo);
}

function sincronizarBotonesYBarra() {
  const cabecera = document.querySelector("header.cabecera, .cabecera");
  const patrones = [
    /guardar json usuarios/i,
    /guardar json datos/i,
    /cambiar usuario/i
  ];

  if (esPantallaLogin()) {
    for (const b of document.querySelectorAll("button")) {
      const txt = (b.textContent || "").trim();
      if (patrones.some(function (p) { return p.test(txt); })) {
        b.remove();
      }
    }
    const barraLogin = document.getElementById("acciones-barra-superior");
    if (barraLogin) barraLogin.remove();
    return;
  }

  if (!cabecera) return;

  let grupoDerecha = document.getElementById("cabecera-derecha");
  if (!grupoDerecha) {
    grupoDerecha = document.createElement("div");
    grupoDerecha.id = "cabecera-derecha";
    grupoDerecha.className = "cabecera-derecha";
    cabecera.appendChild(grupoDerecha);
  }

  let contenedorAcciones = document.getElementById("acciones-barra-superior");
  if (!contenedorAcciones) {
    contenedorAcciones = document.createElement("div");
    contenedorAcciones.id = "acciones-barra-superior";
    contenedorAcciones.className = "acciones-barra-superior";
    grupoDerecha.appendChild(contenedorAcciones);
  }

  const todosBotones = Array.from(document.querySelectorAll("button"));
  const seleccionados = [];

  for (const patron of patrones) {
    const coincidencia = todosBotones.find(function (b) {
      return patron.test((b.textContent || "").trim());
    });
    if (coincidencia && seleccionados.indexOf(coincidencia) === -1) {
      seleccionados.push(coincidencia);
    }
  }

  for (const btn of seleccionados) {
    btn.classList.add("btn-barra-superior");
    if (btn.parentElement !== contenedorAcciones) {
      contenedorAcciones.appendChild(btn);
    }
  }

  for (const b of document.querySelectorAll("button")) {
    const txt = (b.textContent || "").trim();
    const esBotonAccion = patrones.some(function (p) { return p.test(txt); });
    if (esBotonAccion && !b.closest("#acciones-barra-superior")) {
      b.remove();
    }
  }

  const estadoCadena = document.getElementById("estado-cadena");
  if (estadoCadena && estadoCadena.parentElement !== grupoDerecha) {
    grupoDerecha.insertBefore(estadoCadena, contenedorAcciones);
  }
}

function programarSincronizacion() {
  sincronizarBotonesYBarra();
  requestAnimationFrame(sincronizarBotonesYBarra);
  setTimeout(sincronizarBotonesYBarra, 80);
  setTimeout(sincronizarBotonesYBarra, 300);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", programarSincronizacion);
} else {
  programarSincronizacion();
}
window.addEventListener("load", programarSincronizacion);

document.addEventListener("click", function () {
  setTimeout(sincronizarBotonesYBarra, 40);
  setTimeout(sincronizarBotonesYBarra, 180);
});

function construirFormularioAdmision(contenedor, alEnviar) {
  contenedor.innerHTML = "";

  const tarjeta = document.createElement("section");
  tarjeta.className = "tarjeta tarjeta-admision-pagina";

  const titulo = document.createElement("h2");
  titulo.textContent = "Añadir nuevo paciente (admisión en página)";
  tarjeta.appendChild(titulo);

  const subtitulo = document.createElement("p");
  subtitulo.className = "ayuda";
  const op = typeof etiquetaUsuarioActivo === "function" ? etiquetaUsuarioActivo() : "Operador Web";
  subtitulo.textContent = "Se registrará a nombre de " + op + ".";
  tarjeta.appendChild(subtitulo);

  const form = document.createElement("form");
  form.id = "form-admision";
  form.noValidate = true;

  const sec1 = crearSeccionAdmision("Datos del paciente e ingreso");
  const inpCedula = crearInputAdmision("adm-cedula", { maxLength: 20 });
  const inpApellidos = crearInputAdmision("adm-apellidos", { maxLength: 80 });
  const inpNombres = crearInputAdmision("adm-nombres", { maxLength: 80 });
  const selSexo = crearSelectAdmision("adm-sexo", OPCIONES_SEXO);
  const inpEdad = crearInputAdmision("adm-edad", { soloNumeros: true, maxLength: 3 });
  const inpFechaNac = crearInputAdmision("adm-fecha-nac", { maxLength: 10 });
  const selNac = crearSelectAdmision("adm-nacionalidad", OPCIONES_NACIONALIDAD);
  const inpLugarNac = crearInputAdmision("adm-lugar-nac", { maxLength: 80 });
  const inpCentroNac = crearInputAdmision("adm-centro-nac", { maxLength: 100 });
  const inpServicio = crearInputAdmision("adm-servicio", { maxLength: 80 });

  sec1.grilla.appendChild(crearCampoAdmision("Cédula", inpCedula));
  sec1.grilla.appendChild(crearCampoAdmision("Apellidos", inpApellidos));
  sec1.grilla.appendChild(crearCampoAdmision("Nombres", inpNombres));
  sec1.grilla.appendChild(crearCampoAdmision("Sexo", selSexo));
  sec1.grilla.appendChild(crearCampoAdmision("Edad", inpEdad));
  sec1.grilla.appendChild(crearCampoAdmision("Fecha de nacimiento (AAAA-MM-DD)", inpFechaNac));
  sec1.grilla.appendChild(crearCampoAdmision("Nacionalidad", selNac));
  sec1.grilla.appendChild(crearCampoAdmision("Lugar de nacimiento", inpLugarNac));
  sec1.grilla.appendChild(crearCampoAdmision("Clínica u hospital de nacimiento", inpCentroNac));
  sec1.grilla.appendChild(crearCampoAdmision("Servicio", inpServicio));
  form.appendChild(sec1.seccion);

  const sec2 = crearSeccionAdmision("Contacto y emergencia");
  const inpTel = crearInputAdmision("adm-telefono", { soloNumeros: true, maxLength: 15 });
  const inpDir = crearInputAdmision("adm-direccion", { maxLength: 160 });
  const inpEmerg = crearInputAdmision("adm-emergencia", { maxLength: 160 });
  const inpTelEmerg = crearInputAdmision("adm-tel-emergencia", { soloNumeros: true, maxLength: 15 });

  sec2.grilla.appendChild(crearCampoAdmision("Teléfono del paciente", inpTel));
  sec2.grilla.appendChild(crearCampoAdmision("Dirección actual", inpDir));
  sec2.grilla.appendChild(crearCampoAdmision("Contacto de emergencia (nombre / parentesco)", inpEmerg));
  sec2.grilla.appendChild(crearCampoAdmision("Teléfono de emergencia", inpTelEmerg));
  form.appendChild(sec2.seccion);

  const sec3 = crearSeccionAdmision("Seguro del paciente");
  const selSeguro = crearSelectAdmision("adm-seguro-tipo", [
    "Ninguno",
    "IVSS (Seguro Social Obligatorio)",
    "Seguro privado (póliza)",
    "Otro"
  ]);
  const inpEntidad = crearInputAdmision("adm-seguro-entidad", { maxLength: 100 });
  const inpPoliza = crearInputAdmision("adm-seguro-numero", { maxLength: 50 });

  sec3.grilla.appendChild(crearCampoAdmision("Tipo de seguro", selSeguro));
  sec3.grilla.appendChild(crearCampoAdmision("Entidad aseguradora", inpEntidad));
  sec3.grilla.appendChild(crearCampoAdmision("N° de afiliado o póliza", inpPoliza));
  form.appendChild(sec3.seccion);

  const sec4 = crearSeccionAdmision("Evaluación inicial");
  const txtMotivo = crearTextareaAdmision("adm-motivo", 3);
  const txtDiag = crearTextareaAdmision("adm-diagnostico", 3);

  sec4.grilla.appendChild(crearCampoAdmision("Motivo de admisión", txtMotivo, true));
  sec4.grilla.appendChild(crearCampoAdmision("Diagnóstico de admisión", txtDiag, true));
  form.appendChild(sec4.seccion);

  const secAntecedentes = crearSeccionAdmision("Antecedentes clínicos");
  const txtHeredofamiliares = crearTextareaAdmision("adm-antecedentes-heredofamiliares", 3);
  const txtPatologicos = crearTextareaAdmision("adm-antecedentes-patologicos", 3);
  const txtNoPatologicos = crearTextareaAdmision("adm-antecedentes-no-patologicos", 3);
  const txtGinecoObstetricos = crearTextareaAdmision("adm-antecedentes-gineco-obstetricos", 3);

  secAntecedentes.grilla.appendChild(
    crearCampoAdmision("Antecedentes heredofamiliares", txtHeredofamiliares, true)
  );
  secAntecedentes.grilla.appendChild(
    crearCampoAdmision("Antecedentes patológicos", txtPatologicos, true)
  );
  secAntecedentes.grilla.appendChild(
    crearCampoAdmision("Antecedentes no patológicos", txtNoPatologicos, true)
  );
  secAntecedentes.grilla.appendChild(
    crearCampoAdmision("Antecedentes gineco-obstétricos", txtGinecoObstetricos, true)
  );
  form.appendChild(secAntecedentes.seccion);

  const actualizarGinecoPorSexo = function () {
    const esMasculino = selSexo.value === "Masculino";
    txtGinecoObstetricos.disabled = esMasculino;
    if (esMasculino) {
      txtGinecoObstetricos.value = "";
      txtGinecoObstetricos.placeholder = "No aplica para sexo masculino";
    } else {
      txtGinecoObstetricos.placeholder = "";
    }
  };
  selSexo.addEventListener("change", actualizarGinecoPorSexo);
  actualizarGinecoPorSexo();

  const msgError = document.createElement("p");
  msgError.id = "adm-error";
  msgError.className = "adm-error";
  msgError.textContent = "";
  form.appendChild(msgError);

  const btnGuardar = document.createElement("button");
  btnGuardar.type = "submit";
  btnGuardar.className = "boton adm-btn-guardar";
  btnGuardar.textContent = "Guardar admisión";
  form.appendChild(btnGuardar);

  const resetear = function () {
    form.reset();
    selSexo.value = "";
    selNac.value = "";
    selSeguro.value = "";
    actualizarGinecoPorSexo();
  };

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    msgError.style.color = "var(--alerta, #b71c1c)";
    msgError.textContent = "";

    const datos = {
      cedula: inpCedula.value.trim(),
      apellidos: inpApellidos.value.trim(),
      nombres: inpNombres.value.trim(),
      sexo: selSexo.value.trim(),
      edad: soloDigitos(inpEdad.value),
      fecha_nacimiento: inpFechaNac.value.trim(),
      nacionalidad: selNac.value.trim(),
      lugar_nacimiento: inpLugarNac.value.trim(),
      centro_nacimiento: inpCentroNac.value.trim(),
      servicio: inpServicio.value.trim(),
      telefono: soloDigitos(inpTel.value),
      direccion: inpDir.value.trim(),
      emergencia: inpEmerg.value.trim(),
      emergencia_telefono: soloDigitos(inpTelEmerg.value),
      seguro_tipo: selSeguro.value.trim(),
      seguro_entidad: inpEntidad.value.trim(),
      seguro_numero: inpPoliza.value.trim(),
      motivo_admision: txtMotivo.value.trim(),
      diagnostico_admision: txtDiag.value.trim(),
      antecedentes_heredofamiliares: txtHeredofamiliares.value.trim(),
      antecedentes_patologicos: txtPatologicos.value.trim(),
      antecedentes_no_patologicos: txtNoPatologicos.value.trim(),
      antecedentes_gineco_obstetricos: selSexo.value === "Masculino" ? "" : txtGinecoObstetricos.value.trim()
    };

    if (!datos.cedula || !datos.apellidos || !datos.nombres) {
      msgError.textContent = "Complete cédula, apellidos y nombres.";
      return;
    }
    if (!datos.sexo) {
      msgError.textContent = "Seleccione el sexo.";
      return;
    }
    if (!datos.nacionalidad) {
      msgError.textContent = "Seleccione la nacionalidad.";
      return;
    }
    if (!datos.telefono) {
      msgError.textContent = "Ingrese un teléfono válido (solo números).";
      return;
    }

    let seInvoco = false;

    if (typeof window.onGuardarAdmisionWeb === "function") {
      seInvoco = true;
      window.onGuardarAdmisionWeb(datos, resetear);
    }

    if (typeof alEnviar === "function") {
      seInvoco = true;
      alEnviar(datos, resetear);
    }

    document.dispatchEvent(
      new CustomEvent("admision-guardar", {
        detail: { datos: datos, resetear: resetear }
      })
    );

    if (!seInvoco) {
      msgError.textContent =
        "No se encontró el manejador de guardado en app.js (revisa la consola si hay algún error).";
      return;
    }

    msgError.style.color = "var(--primario, #0f4c5c)";
    msgError.textContent = "Admisión enviada para registro.";
    resetear();
    programarSincronizacion();
  });

  tarjeta.appendChild(form);
  contenedor.appendChild(tarjeta);
}

function pintarPanelNuevoPaciente(contenedor, callbackOpcional) {
  const destino = contenedor || document.createElement("div");
  destino.className = "contenedor-admision-pagina";
  destino.style.display = "block";
  destino.hidden = false;

  construirFormularioAdmision(destino, function (datos, resetear) {
    if (typeof callbackOpcional === "function") {
      callbackOpcional(datos, resetear);
    }
  });

  programarSincronizacion();
  return destino;
}

window.construirFormularioAdmision = construirFormularioAdmision;
window.pintarPanelNuevoPaciente = pintarPanelNuevoPaciente;
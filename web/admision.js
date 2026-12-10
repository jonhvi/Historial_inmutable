const OPCIONES_SEXO = ["Femenino", "Masculino"];
const OPCIONES_NACIONALIDAD = [
  "Venezolana", "Colombiana", "Ecuatoriana", "Peruana",
  "Brasileña", "Argentina", "Chilena", "Española",
  "Portuguesa", "Italiana", "Estadounidense", "Otra"
];

const OPCIONES_PATOLOGICOS_IMAGEN = [
  "Sarampión", "F. tifoidea", "Asma", "Blenorragia", "Encefalitis",
  "Parotiditis", "Influenza", "Urticaria", "Diabetes", "Poliomielitis",
  "Varicelas", "Sinusitis", "Parasitismo", "Reumatismo A. A.",
  "Tos ferina", "Amigdalitis", "Disentería", "Hipertensión arterial",
  "Difteria", "Bronquitis", "Paludismo", "Ictericia",
  "Rubéola", "Bronconeumonía", "Tuberculosis", "Apendicitis",
  "Escarlatina", "Alergia", "Sífilis", "Psicopatías"
];

const OPCIONES_NO_PATOLOGICOS = [
  "Tabaquismo",
  "Alcoholismo",
  "Consumo de drogas / sustancias",
  "Consumo de café / estimulantes",
  "Actividad física regular",
  "Dieta balanceada",
  "Inmunización completa",
  "Buena higiene / servicios básicos",
  "Hacinamiento",
  "Exposición laboral / ambiental"
];

const OPCIONES_GINECO_OBSTETRICOS = [
  "Menarquia temprana / regular",
  "Ciclos menstruales regulares",
  "Dismenorrea",
  "Gestaciones previas",
  "Partos vaginales",
  "Cesáreas previas",
  "Abortos",
  "Embarazo actual",
  "Uso de anticonceptivos",
  "Menopausia"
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

function crearSelectorFichaAdmision(idBase, opciones, cantidadLineasLibres) {
  const envoltorio = document.createElement("div");
  envoltorio.className = "adm-bloque-ficha";

  const grilla = document.createElement("div");
  grilla.id = idBase;
  grilla.className = "adm-grilla-ficha";

  const items = [];

  for (let i = 0; i < opciones.length; i++) {
    const textoOp = opciones[i];
    const fila = document.createElement("label");
    fila.className = "adm-item-ficha";

    const span = document.createElement("span");
    span.textContent = textoOp;

    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.name = idBase + "[]";
    chk.value = textoOp;
    chk.id = idBase + "-chk-" + i;

    fila.appendChild(span);
    fila.appendChild(chk);
    grilla.appendChild(fila);
    items.push({ fila: fila, chk: chk, esLibre: false, inpLibre: null });
  }

  const totalLibres = cantidadLineasLibres || 0;
  for (let j = 0; j < totalLibres; j++) {
    const filaLibre = document.createElement("div");
    filaLibre.className = "adm-item-ficha";

    const inpLibre = document.createElement("input");
    inpLibre.type = "text";
    inpLibre.id = idBase + "-libre-" + j;
    inpLibre.placeholder = "Otro antecedente...";
    inpLibre.style.border = "0";
    inpLibre.style.borderBottom = "1px solid var(--linea, #cbd5e1)";
    inpLibre.style.borderRadius = "0";
    inpLibre.style.padding = "2px 4px";
    inpLibre.style.background = "transparent";
    inpLibre.style.flex = "1 1 auto";
    inpLibre.style.minWidth = "0";

    const chkLibre = document.createElement("input");
    chkLibre.type = "checkbox";
    chkLibre.name = idBase + "-libre-chk[]";
    chkLibre.id = idBase + "-libre-chk-" + j;

    inpLibre.addEventListener("input", function () {
      if (inpLibre.value.trim() !== "") {
        chkLibre.checked = true;
      }
    });

    filaLibre.appendChild(inpLibre);
    filaLibre.appendChild(chkLibre);
    grilla.appendChild(filaLibre);
    items.push({ fila: filaLibre, chk: chkLibre, esLibre: true, inpLibre: inpLibre });
  }

  envoltorio.appendChild(grilla);

  return {
    contenedor: envoltorio,
    items: items,
    obtenerResumen: function () {
      const seleccionados = [];
      for (const it of items) {
        if (!it.chk.checked) continue;
        if (it.esLibre) {
          const txt = it.inpLibre.value.trim();
          if (txt) seleccionados.push(txt);
        } else {
          seleccionados.push(it.chk.value);
        }
      }
      return seleccionados.join(", ");
    },
    limpiar: function () {
      for (const it of items) {
        it.chk.checked = false;
        if (it.esLibre && it.inpLibre) {
          it.inpLibre.value = "";
        }
      }
    },
    establecerBloqueado: function (bloqueado) {
      for (const it of items) {
        it.chk.disabled = bloqueado;
        if (bloqueado) {
          it.chk.checked = false;
          it.fila.classList.add("deshabilitado");
        } else {
          it.fila.classList.remove("deshabilitado");
        }
        if (it.esLibre && it.inpLibre) {
          it.inpLibre.disabled = bloqueado;
          if (bloqueado) it.inpLibre.value = "";
        }
      }
    }
  };
}

function asegurarContenedorVisible(el) {
  let actual = el;
  while (actual && actual !== document.body && actual !== document.documentElement) {
    actual.hidden = false;
    if (actual.style && actual.style.display === "none") {
      actual.style.display = "";
    }
    actual = actual.parentElement;
  }
}

function construirFormularioAdmision(contenedor, alEnviar) {
  const destino = contenedor || document.getElementById("vista-admision") || document.getElementById("panel-admision");
  if (!destino) return;

  asegurarContenedorVisible(destino);
  destino.innerHTML = "";

  try {
    const tarjeta = document.createElement("section");
    tarjeta.className = "tarjeta tarjeta-admision-pagina";
    tarjeta.style.display = "block";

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
    form.style.display = "block";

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
    secAntecedentes.grilla.appendChild(
      crearCampoAdmision("Antecedentes heredofamiliares", txtHeredofamiliares, true)
    );

    const selPatologicos = crearSelectorFichaAdmision(
      "adm-patologicos",
      OPCIONES_PATOLOGICOS_IMAGEN,
      5
    );
    const txtPatologicosNotas = crearTextareaAdmision("adm-patologicos-notas", 2);
    txtPatologicosNotas.placeholder = "Observaciones o detalles de antecedentes patológicos...";

    const selNoPatologicos = crearSelectorFichaAdmision(
      "adm-no-patologicos",
      OPCIONES_NO_PATOLOGICOS,
      2
    );
    const txtNoPatologicosNotas = crearTextareaAdmision("adm-no-patologicos-notas", 2);
    txtNoPatologicosNotas.placeholder = "Frecuencia, hábitos, vivienda o detalles...";

    const selGineco = crearSelectorFichaAdmision(
      "adm-gineco",
      OPCIONES_GINECO_OBSTETRICOS,
      2
    );
    const inpGinecoResumen = crearInputAdmision("adm-gineco-resumen", { maxLength: 160 });
    inpGinecoResumen.placeholder = "Ej. G2 P1 A0 C1 · FUM: 2026-03-10";

    secAntecedentes.grilla.appendChild(
      crearCampoAdmision("Antecedentes patológicos", selPatologicos.contenedor, true)
    );
    secAntecedentes.grilla.appendChild(
      crearCampoAdmision("Notas de antecedentes patológicos", txtPatologicosNotas, true)
    );
    secAntecedentes.grilla.appendChild(
      crearCampoAdmision("Antecedentes no patológicos", selNoPatologicos.contenedor, true)
    );
    secAntecedentes.grilla.appendChild(
      crearCampoAdmision("Notas de antecedentes no patológicos", txtNoPatologicosNotas, true)
    );
    secAntecedentes.grilla.appendChild(
      crearCampoAdmision("Antecedentes gineco-obstétricos", selGineco.contenedor, true)
    );
    secAntecedentes.grilla.appendChild(
      crearCampoAdmision("Fórmula obstétrica / FUM / Observaciones gineco-obstétricas", inpGinecoResumen, true)
    );
    form.appendChild(secAntecedentes.seccion);

    const actualizarGinecoPorSexo = function () {
      const esMasculino = selSexo.value === "Masculino";
      selGineco.establecerBloqueado(esMasculino);
      inpGinecoResumen.disabled = esMasculino;
      if (esMasculino) {
        inpGinecoResumen.value = "";
        inpGinecoResumen.placeholder = "No aplica para sexo masculino";
      } else {
        inpGinecoResumen.placeholder = "Ej. G2 P1 A0 C1 · FUM: 2026-03-10";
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
      selPatologicos.limpiar();
      selNoPatologicos.limpiar();
      selGineco.limpiar();
      actualizarGinecoPorSexo();
    };

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      msgError.style.color = "var(--alerta, #b71c1c)";
      msgError.textContent = "";

      const patologicosMarcados = selPatologicos.obtenerResumen();
      const patologicosNotas = txtPatologicosNotas.value.trim();
      const antecedentesPatologicosFinal = [
        patologicosMarcados,
        patologicosNotas ? "Observaciones: " + patologicosNotas : ""
      ].filter(Boolean).join(" — ");

      const noPatologicosMarcados = selNoPatologicos.obtenerResumen();
      const noPatologicosNotas = txtNoPatologicosNotas.value.trim();
      const antecedentesNoPatologicosFinal = [
        noPatologicosMarcados,
        noPatologicosNotas ? "Observaciones: " + noPatologicosNotas : ""
      ].filter(Boolean).join(" — ");

      const ginecoMarcados = selGineco.obtenerResumen();
      const ginecoResumen = inpGinecoResumen.value.trim();
      const antecedentesGinecoFinal = selSexo.value === "Masculino"
        ? ""
        : [ginecoMarcados, ginecoResumen].filter(Boolean).join(" — ");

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
        antecedentes_patologicos: antecedentesPatologicosFinal,
        antecedentes_no_patologicos: antecedentesNoPatologicosFinal,
        antecedentes_gineco_obstetricos: antecedentesGinecoFinal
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
          detail: { datos: datos, resetear: resetear, resultado: null }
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
    });

    tarjeta.appendChild(form);
    destino.appendChild(tarjeta);
  } catch (err) {
    console.error("Error al construir formulario de admisión:", err);
    const avisoError = document.createElement("div");
    avisoError.className = "aviso alerta";
    avisoError.textContent = "Error al cargar el formulario de admisión: " + (err && err.message ? err.message : "error inesperado");
    destino.appendChild(avisoError);
  }
}

function pintarPanelNuevoPaciente(contenedor, callbackOpcional) {
  const destino = contenedor || document.getElementById("vista-admision") || document.getElementById("panel-admision") || document.createElement("div");
  destino.className = "contenedor-admision-pagina";
  destino.style.display = "block";
  destino.hidden = false;
  asegurarContenedorVisible(destino);

  construirFormularioAdmision(destino, function (datos, resetear) {
    if (typeof callbackOpcional === "function") {
      callbackOpcional(datos, resetear);
    }
  });

  return destino;
}

window.construirFormularioAdmision = construirFormularioAdmision;
window.pintarPanelNuevoPaciente = pintarPanelNuevoPaciente;
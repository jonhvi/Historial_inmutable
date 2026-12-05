/*
 * ficha.js - Renderizado de historia clínica, firmas, egreso, correcciones, notas y trazabilidad.
 */

function agruparPorSeccion(campos) {
    const grupos = [];
    for (const campo of campos || []) {
        let grupo = grupos.find(function (g) { return g.titulo === campo.seccion; });
        if (!grupo) {
            grupo = { titulo: campo.seccion, campos: [] };
            grupos.push(grupo);
        }
        grupo.campos.push(campo);
    }
    return grupos;
}

function pintarDatos(campos, vigente, original) {
    const contenedor = crear("div", "datos");
    for (const grupo of agruparPorSeccion(campos)) {
        const rejilla = crear("div", "campos");
        for (const campo of grupo.campos) {
            const valor = vigente[campo.nombre];
            if (valor === "" || valor === undefined) { continue; }

            const corregido = valor !== original[campo.nombre];
            const clases = "campo" + (campo.tipo === "textolargo" ? " ancho" : "") + (corregido ? " corregido" : "");
            const caja = crear("div", clases);
            const etiqueta = crear("span", "etiqueta", campo.etiqueta + " ");
            if (corregido) { etiqueta.appendChild(crear("span", "chip correccion", "Corregido")); }
            agregar(caja, etiqueta, crear("div", "valor", formatear(campo.nombre, valor)));
            if (corregido) {
                const antes = crear("div", "original", "Valor original: ");
                antes.appendChild(crear("s", "", formatear(campo.nombre, original[campo.nombre]) || "(vacío)"));
                caja.appendChild(antes);
            }
            rejilla.appendChild(caja);
        }
        if (rejilla.firstChild) {
            contenedor.appendChild(crear("h3", "", grupo.titulo));
            contenedor.appendChild(rejilla);
        }
    }
    return contenedor;
}

function pintarCabeceraHoja(ficha) {
    const a = ficha.admision;
    const cabecera = crear("div", "hoja-cabecera");

    const izquierda = crear("div");
    const meta = crear("div", "hoja-meta");
    const dato = function (texto, valor) {
        const nodo = crear("span", "", texto + " ");
        nodo.appendChild(crear("strong", "", valor));
        return nodo;
    };
    agregar(meta, dato("Historia N°", ficha.historia_n), dato("Ingreso", String(ficha.ingreso_n)),
            dato("Cédula", a.cedula), dato("Edad", ficha.edad === null ? "—" : ficha.edad + " años"),
            dato("Sexo", a.sexo));
    agregar(izquierda, crear("p", "hoja-titulo", "HISTORIA CLÍNICA"),
            crear("h2", "hoja-paciente", a.apellidos + ", " + a.nombres), meta);

    const acciones = crear("div", "hoja-acciones");
    const botonJson = crear("button", "boton secundario", "Guardar JSON");
    botonJson.type = "button";
    botonJson.addEventListener("click", exportarJsonDatos);

    const botonPdf = crear("button", "boton secundario", "Descargar PDF");
    botonPdf.type = "button";
    botonPdf.addEventListener("click", function () { descargarFichaPdf(ficha); });

    const boton = crear("button", "boton secundario", "Imprimir");
    boton.type = "button";
    boton.addEventListener("click", function () { window.print(); });
    agregar(acciones, botonJson, botonPdf, crear("span", "chip " + (ficha.estado === "Ingresado" ? "primario" : "neutro"), ficha.estado), boton);

    return agregar(cabecera, izquierda, acciones);
}

function crearColumnaFirma(tituloFirma, subtexto) {
    const col = crear("div");
    col.style.display = "flex";
    col.style.flexDirection = "column";
    col.style.justifyContent = "flex-end";
    col.style.minHeight = "92px";

    const linea = crear("div");
    linea.style.borderBottom = "1.5px solid #1F2933";
    linea.style.height = "48px";
    linea.style.marginBottom = "8px";

    const titulo = crear("div", "etiqueta", tituloFirma);
    titulo.style.fontWeight = "700";

    const detalle = crear("div", "ayuda", subtexto || "Nombre, firma y sello");
    detalle.style.marginTop = "2px";

    return agregar(col, linea, titulo, detalle);
}

function pintarFirmasAdmisionHoja(ficha) {
    const admBloque = ficha.bloque_admision || {};
    const a = ficha.admision || {};
    const nombreMedico = (a.medico_admision && a.medico_admision.trim())
        ? a.medico_admision.trim()
        : (admBloque.operador || "");
    const nombreJefe = (a.jefe_servicio && a.jefe_servicio.trim())
        ? a.jefe_servicio.trim()
        : (a.servicio ? "Servicio: " + a.servicio : "");

    const bloque = crear("div", "hoja-firmas");
    bloque.style.marginTop = "24px";
    bloque.style.paddingTop = "16px";
    bloque.style.borderTop = "1px solid #D9E2EC";

    const rejilla = crear("div");
    rejilla.style.display = "grid";
    rejilla.style.gridTemplateColumns = "repeat(2, minmax(220px, 1fr))";
    rejilla.style.gap = "32px";

    const colMedico = crearColumnaFirma(
        "Firma del médico de admisión",
        nombreMedico ? nombreMedico : "Nombre, firma y sello"
    );
    const colJefe = crearColumnaFirma(
        "Firma del jefe de servicio",
        nombreJefe ? nombreJefe : "Nombre, firma y sello"
    );

    agregar(rejilla, colMedico, colJefe);
    return agregar(bloque, rejilla);
}

function pintarFirmaEgresoHoja(ficha) {
    const a = ficha.admision || {};
    const nombreJefeDepartamento = (a.jefe_departamento && a.jefe_departamento.trim())
        ? a.jefe_departamento.trim()
        : (a.servicio ? "Departamento de " + a.servicio : "");

    const bloque = crear("div", "hoja-firmas hoja-firma-egreso");
    bloque.style.marginTop = "24px";
    bloque.style.paddingTop = "16px";
    bloque.style.borderTop = "1px solid #D9E2EC";

    const rejilla = crear("div");
    rejilla.style.display = "grid";
    rejilla.style.gridTemplateColumns = "minmax(220px, 340px)";
    rejilla.style.gap = "32px";

    const colDepartamento = crearColumnaFirma(
        "Firma del jefe del departamento",
        nombreJefeDepartamento ? nombreJefeDepartamento : "Nombre, firma y sello"
    );

    rejilla.appendChild(colDepartamento);
    return agregar(bloque, rejilla);
}

function pintarFormularioEgreso(ficha) {
    const caja = crear("div");
    caja.style.marginTop = "14px";
    caja.style.padding = "14px 16px";
    caja.style.border = "1px solid #D9E2EC";
    caja.style.borderRadius = "8px";
    caja.style.background = "#FAFBFC";

    caja.appendChild(crear("h3", "", "Registrar egreso en esta ficha"));
    caja.appendChild(crear("p", "ayuda",
        "Completa los datos de alta médica para este ingreso como " + etiquetaUsuarioActivo() + "."));

    const rejilla = crear("div", "campos");
    rejilla.style.alignItems = "end";
    const cFechaEgreso = crearCampoInput("Fecha de egreso (AAAA-MM-DD)", "AAAA-MM-DD", hoyTexto());
    const cHoraEgreso = crearCampoInput("Hora de egreso", "HH:MM", horaActualTexto());
    const cCondicion = crearCampoSelect(
        "Condición de egreso",
        ["Mejorado", "Curado", "Referido", "Voluntario", "Fallecido"],
        "Mejorado"
    );
    const cDiagEgreso = crearCampoTextarea(
        "Diagnóstico de egreso / Indicaciones",
        "Escriba el diagnóstico de egreso, evolución y recomendaciones...",
        ficha.admision.diagnostico_admision || "",
        3
    );

    agregar(rejilla, cFechaEgreso.grupo, cHoraEgreso.grupo, cCondicion.grupo, cDiagEgreso.grupo);

    const boton = crear("button", "boton", "Registrar egreso");
    boton.type = "button";
    boton.style.marginTop = "10px";

    const aviso = crear("p", "ayuda");

    boton.addEventListener("click", function () {
        const fechaEgr = cFechaEgreso.entrada.value.trim();
        const horaEgr = cHoraEgreso.entrada.value.trim();
        const condicion = cCondicion.entrada.value.trim() || "Mejorado";
        const diagEgr = cDiagEgreso.entrada.value.trim();

        if (!fechaEgr || diagEgr.length < 3) {
            aviso.textContent = "Indique la fecha de egreso y un diagnóstico/observación de al menos 3 caracteres.";
            return;
        }

        const idx = DATOS.cadena.length;
        const hashPrevio = DATOS.cadena.length > 0 ? DATOS.cadena[DATOS.cadena.length - 1].hash : "0";
        const datosEgreso = {
            fecha_egreso: fechaEgr,
            hora_egreso: horaEgr || horaActualTexto(),
            condicion_egreso: condicion,
            diagnostico_egreso: diagEgr,
            servicio: ficha.admision.servicio || "",
        };

        const bloqueEgr = {
            indice: idx,
            fecha: ahoraTexto(),
            tipo: "egreso",
            operador: etiquetaUsuarioActivo(),
            hash_anterior: hashPrevio,
            referencia_bloque: ficha.bloque_admision.indice,
            historia_n: ficha.historia_n,
            ingreso_n: ficha.ingreso_n,
            datos: JSON.parse(JSON.stringify(datosEgreso)),
            hash: "web-egr-" + idx + "-" + Date.now(),
        };

        DATOS.cadena.push(bloqueEgr);
        ficha.bloque_egreso = bloqueEgr;
        ficha.egreso = JSON.parse(JSON.stringify(datosEgreso));
        ficha.estado = "Egresado";

        pintarEstadoCadena();
        pintarLateral();
        pintarPrincipal();
    });

    return agregar(caja, rejilla, boton, aviso);
}

function pintarCorrecciones(ficha) {
    const tarjeta = crear("section", "tarjeta");
    tarjeta.appendChild(crear("h2", "", "Historial de correcciones"));
    tarjeta.appendChild(crear("p", "ayuda",
        "Los datos originales se conservan. Cada corrección muestra el valor anterior, el nuevo, el motivo y el responsable."));
    for (const corr of ficha.correcciones) {
        const evento = crear("div", "evento correccion");
        agregar(evento,
            crear("div", "evento-titulo", "Bloque #" + corr["indice"] + " · Corrección"),
            crear("div", "evento-meta", fechaHora(corr.fecha) + " · " + corr.operador),
            crear("div", "", "Motivo: " + corr.motivo));
        const lista = crear("ul");
        for (const nombre of Object.keys(corr.cambios || {})) {
            const cambio = corr.cambios[nombre];
            const item = crear("li", "", (ETIQUETAS[nombre] || nombre) + ": ");
            agregar(item, crear("span", "cambio-antes", formatear(nombre, cambio.antes) || "(vacío)"),
                    document.createTextNode(" → "),
                    crear("span", "cambio-despues", formatear(nombre, cambio.despues) || "(vacío)"));
            lista.appendChild(item);
        }
        evento.appendChild(lista);
        tarjeta.appendChild(evento);
    }
    return tarjeta;
}

function pintarFormularioCorreccion(ficha) {
    const tarjeta = crear("section", "tarjeta");
    tarjeta.appendChild(crear("h2", "", "Registrar corrección en esta ficha"));
    tarjeta.appendChild(crear("p", "ayuda",
        "Cambia un campo de admisión como " + etiquetaUsuarioActivo() + " sin borrar su valor original."));

    const selector = crear("select");
    selector.style.width = "100%";
    selector.style.marginTop = "4px";
    selector.style.marginBottom = "8px";
    selector.style.padding = "8px 10px";
    selector.style.border = "1px solid #D9E2EC";
    selector.style.borderRadius = "6px";

    for (const campo of DATOS.esquema.admision || []) {
        const opt = crear("option", "", campo.etiqueta + " (" + campo.nombre + ")");
        opt.value = campo.nombre;
        selector.appendChild(opt);
    }

    const cValor = crearCampoInput("Nuevo valor", "Escriba el nuevo valor", "");
    const cMotivo = crearCampoInput("Motivo de la corrección", "Mínimo 5 caracteres", "");

    const actualizarValorActual = function () {
        cValor.entrada.value = ficha.admision[selector.value] || "";
    };
    selector.addEventListener("change", actualizarValorActual);
    actualizarValorActual();

    const boton = crear("button", "boton", "Guardar corrección");
    boton.type = "button";
    boton.style.marginTop = "10px";

    const aviso = crear("p", "ayuda");

    boton.addEventListener("click", function () {
        const nombreCampo = selector.value;
        const nuevoValor = cValor.entrada.value.trim();
        const motivo = cMotivo.entrada.value.trim();
        const op = etiquetaUsuarioActivo();
        const anterior = ficha.admision[nombreCampo] || "";

        if (motivo.length < 5) {
            aviso.textContent = "Indique un motivo de al menos 5 caracteres.";
            return;
        }
        if (nuevoValor === anterior) {
            aviso.textContent = "El nuevo valor es igual al actual.";
            return;
        }

        const idx = DATOS.cadena.length;
        const cambiosObj = {};
        cambiosObj[nombreCampo] = { antes: anterior, despues: nuevoValor };

        const bloqueCorr = {
            indice: idx,
            fecha: ahoraTexto(),
            tipo: "correccion",
            operador: op,
            hash_anterior: DATOS.cadena.length > 0 ? DATOS.cadena[DATOS.cadena.length - 1].hash : "0",
            referencia_bloque: ficha.bloque_admision.indice,
            historia_n: ficha.historia_n,
            cambios: cambiosObj,
            motivo: motivo,
            hash: "web-corr-" + idx + "-" + Date.now(),
        };

        DATOS.cadena.push(bloqueCorr);
        ficha.admision[nombreCampo] = nuevoValor;
        ficha.correcciones.push(bloqueCorr);

        if (nombreCampo === "fecha_nacimiento") {
            ficha.edad = calcularEdadSimple(nuevoValor, ficha.admision.fecha_admision);
        }

        const pac = (DATOS.pacientes || []).find(function (p) { return p.historia_n === ficha.historia_n; });
        if (pac && ["cedula", "apellidos", "nombres"].includes(nombreCampo)) {
            pac[nombreCampo] = nuevoValor;
        }

        pintarEstadoCadena();
        pintarLateral();
        pintarPrincipal();
    });

    const grupoCampo = crear("div", "campo");
    agregar(grupoCampo, crear("label", "etiqueta", "Campo a corregir"), selector);

    return agregar(tarjeta, grupoCampo, cValor.grupo, cMotivo.grupo, boton, aviso);
}

function pintarNotas(ficha) {
    const tarjeta = crear("section", "tarjeta");
    tarjeta.appendChild(crear("h2", "", "Notas"));
    for (const nota of ficha.notas) {
        const evento = crear("div", "evento nota");
        agregar(evento,
            crear("div", "evento-titulo", "Bloque #" + nota.indice + " · Nota"),
            crear("div", "evento-meta", fechaHora(nota.fecha) + " · " + nota.operador),
            crear("div", "", nota.texto));
        tarjeta.appendChild(evento);
    }
    return tarjeta;
}

function pintarFormularioNota(ficha) {
    const tarjeta = crear("section", "tarjeta");
    tarjeta.appendChild(crear("h2", "", "Agregar nota en esta ficha"));

    const cTexto = crearCampoTextarea("Texto de la nota", "Escriba una observación o nota clínica...", "", 3);

    const boton = crear("button", "boton", "Añadir nota");
    boton.type = "button";
    boton.style.marginTop = "10px";

    const aviso = crear("p", "ayuda");

    boton.addEventListener("click", function () {
        const op = etiquetaUsuarioActivo();
        const txt = cTexto.entrada.value.trim();
        if (txt.length < 3) {
            aviso.textContent = "Escribe al menos 3 caracteres en la nota.";
            return;
        }
        const nuevoIndice = DATOS.cadena.length;
        const bloqueNota = {
            indice: nuevoIndice,
            fecha: ahoraTexto(),
            tipo: "nota",
            operador: op,
            referencia_bloque: ficha.bloque_admision.indice,
            historia_n: ficha.historia_n,
            texto: txt,
            hash: "web-nota-" + nuevoIndice + "-" + Date.now(),
            hash_anterior: DATOS.cadena.length > 0 ? DATOS.cadena[DATOS.cadena.length - 1].hash : "0",
        };
        DATOS.cadena.push(bloqueNota);
        ficha.notas.push(bloqueNota);
        pintarEstadoCadena();
        pintarPrincipal();
    });

    return agregar(tarjeta, cTexto.grupo, boton, aviso);
}

function pintarTrazabilidad(ficha, bloques) {
    const tarjeta = crear("section", "tarjeta");
    tarjeta.appendChild(crear("h2", "", "Trazabilidad (bloques de este ingreso)"));
    tarjeta.appendChild(agregarTabla(bloques));
    return tarjeta;
}

function pintarFicha(ficha) {
    const principal = document.getElementById("principal");
    if (!principal) { return; }
    const bloquesFicha = [ficha.bloque_admision];
    if (ficha.bloque_egreso) { bloquesFicha.push(ficha.bloque_egreso); }
    for (const b of (ficha.correcciones || []).concat(ficha.notas || [])) { bloquesFicha.push(b); }
    bloquesFicha.sort(function (x, y) { return x.indice - y.indice; });

    if (bloquesFicha.some(function (b) { return esDanado(b.indice); })) {
        principal.appendChild(crear("div", "aviso alerta",
            "Atención: este ingreso contiene bloques alterados o comprometidos. Sus datos no son confiables."));
    }

    const hoja = crear("article", "hoja");
    hoja.appendChild(pintarCabeceraHoja(ficha));

    const adm = ficha.bloque_admision;
    const parteI = crear("section", "hoja-parte");
    agregar(parteI, crear("h2", "", "Parte I · Admisión"),
            crear("p", "registro-info", "Bloque #" + adm.indice + " · registrada el " + fechaHora(adm.fecha) + " por " + adm.operador),
            pintarDatos(DATOS.esquema.admision, ficha.admision, adm.datos),
            pintarFirmasAdmisionHoja(ficha));
    hoja.appendChild(parteI);

    const parteII = crear("section", "hoja-parte");
    parteII.appendChild(crear("h2", "", "Parte II · Egreso"));
    if (ficha.egreso) {
        const egr = ficha.bloque_egreso;
        agregar(parteII,
            crear("p", "registro-info", "Bloque #" + egr.indice + " · registrado el " + fechaHora(egr.fecha) + " por " + egr.operador),
            pintarDatos(DATOS.esquema.egreso, ficha.egreso, egr.datos));
    } else {
        parteII.appendChild(crear("div", "vacio", "Sin egreso registrado: el paciente figura como ingresado."));
        parteII.appendChild(pintarFormularioEgreso(ficha));
    }
    parteII.appendChild(pintarFirmaEgresoHoja(ficha));
    hoja.appendChild(parteII);

    principal.appendChild(hoja);

    if ((ficha.correcciones || []).length > 0) { principal.appendChild(pintarCorrecciones(ficha)); }
    if ((ficha.notas || []).length > 0) { principal.appendChild(pintarNotas(ficha)); }
    principal.appendChild(pintarFormularioCorreccion(ficha));
    principal.appendChild(pintarFormularioNota(ficha));
    principal.appendChild(pintarTrazabilidad(ficha, bloquesFicha));
}
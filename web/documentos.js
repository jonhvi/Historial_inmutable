/*
 * documentos.js - Exportación JSON y generación/descarga de historia clínica en PDF.
 */

function descargarBlob(nombreArchivo, blob) {
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombreArchivo;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function descargarObjetoJson(nombreArchivo, objeto) {
    const contenido = JSON.stringify(objeto, null, 2);
    const blob = new Blob([contenido], { type: "application/json;charset=utf-8" });
    descargarBlob(nombreArchivo, blob);
}

function textoPdfSeguro(texto) {
    const normalizado = String(texto || "")
        .normalize("NFC")
        .replace(/[^\x20-\x7E\u00A0-\u00FF]/g, " ");
    let out = "";
    for (let i = 0; i < normalizado.length; i++) {
        const code = normalizado.charCodeAt(i);
        if (code === 92 || code === 40 || code === 41) {
            out += "\\" + normalizado[i];
        } else if (code >= 32 && code <= 126) {
            out += normalizado[i];
        } else if (code >= 160 && code <= 255) {
            out += "\\" + code.toString(8).padStart(3, "0");
        } else {
            out += " ";
        }
    }
    return out;
}

function envolverLineasPdf(texto, maxChars) {
    const palabras = String(texto || "").split(/\s+/).filter(Boolean);
    if (palabras.length === 0) { return [""]; }
    const lineas = [];
    let actual = "";
    for (const pal of palabras) {
        const candidata = actual ? actual + " " + pal : pal;
        if (candidata.length <= maxChars) {
            actual = candidata;
        } else {
            if (actual) { lineas.push(actual); }
            actual = pal.length > maxChars ? pal.slice(0, maxChars) : pal;
        }
    }
    if (actual) { lineas.push(actual); }
    return lineas;
}

function construirPdfBytes(paginasLineas) {
    const objetos = [];
    const totalPaginas = paginasLineas.length;
    const catalogId = 1;
    const pagesId = 2;
    const fontRegularId = 3;
    const fontBoldId = 4;

    const pageIds = [];
    const contentIds = [];
    let nextId = 5;
    for (let i = 0; i < totalPaginas; i++) {
        pageIds.push(nextId++);
        contentIds.push(nextId++);
    }

    objetos.push({
        id: catalogId,
        body: "<< /Type /Catalog /Pages " + pagesId + " 0 R >>",
    });

    objetos.push({
        id: pagesId,
        body: "<< /Type /Pages /Kids [" + pageIds.map(function (id) { return id + " 0 R"; }).join(" ") + "] /Count " + totalPaginas + " >>",
    });

    objetos.push({
        id: fontRegularId,
        body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    });

    objetos.push({
        id: fontBoldId,
        body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    });

    for (let p = 0; p < totalPaginas; p++) {
        const items = paginasLineas[p];
        const ops = [];
        for (const item of items) {
            if (item.tipo === "linea") {
                ops.push(
                    "q 0.45 w " +
                    item.x1.toFixed(1) + " " + item.y1.toFixed(1) + " m " +
                    item.x2.toFixed(1) + " " + item.y2.toFixed(1) + " l S Q"
                );
            } else if (item.tipo === "texto") {
                const fuente = item.negrita ? "/F2" : "/F1";
                const tam = item.tam || 10;
                ops.push(
                    "BT " + fuente + " " + tam + " Tf " +
                    item.x.toFixed(1) + " " + item.y.toFixed(1) + " Td (" +
                    textoPdfSeguro(item.texto) + ") Tj ET"
                );
            }
        }
        const streamStr = ops.join("\n");
        const bytesLen = streamStr.length;

        objetos.push({
            id: contentIds[p],
            body: "<< /Length " + bytesLen + " >>\nstream\n" + streamStr + "\nendstream",
        });

        objetos.push({
            id: pageIds[p],
            body:
                "<< /Type /Page /Parent " + pagesId + " 0 R " +
                "/MediaBox [0 0 612 792] " +
                "/Resources << /Font << /F1 " + fontRegularId + " 0 R /F2 " + fontBoldId + " 0 R >> >> " +
                "/Contents " + contentIds[p] + " 0 R >>",
        });
    }

    objetos.sort(function (a, b) { return a.id - b.id; });

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    for (const obj of objetos) {
        offsets[obj.id] = pdf.length;
        pdf += obj.id + " 0 obj\n" + obj.body + "\nendobj\n";
    }

    const xrefStart = pdf.length;
    const maxObjId = objetos.reduce(function (acc, o) { return Math.max(acc, o.id); }, 0);
    pdf += "xref\n0 " + (maxObjId + 1) + "\n";
    pdf += "0000000000 65535 f \n";
    for (let id = 1; id <= maxObjId; id++) {
        const off = offsets[id] || 0;
        pdf += String(off).padStart(10, "0") + " 00000 n \n";
    }

    pdf +=
        "trailer\n<< /Size " + (maxObjId + 1) + " /Root " + catalogId + " 0 R >>\n" +
        "startxref\n" + xrefStart + "\n%%EOF\n";

    return new Blob([pdf], { type: "application/pdf" });
}

function descargarFichaPdf(ficha) {
    if (!ficha) { return; }
    const a = ficha.admision || {};
    const admBloque = ficha.bloque_admision || {};
    const egr = ficha.egreso || {};

    const historiaN = ficha.historia_n || "—";
    const ingresoN = ficha.ingreso_n || "1";
    const cedula = a.cedula || "—";
    const apellidos = a.apellidos || "";
    const nombres = a.nombres || "";
    const edad = ficha.edad !== null && ficha.edad !== undefined ? String(ficha.edad) + " años" : "—";
    const sexo = a.sexo || "—";
    const fechaNac = a.fecha_nacimiento || "";
    const lugarNac = a.lugar_nacimiento || "";
    const nacionalidad = a.nacionalidad || "—";
    const procedencia = a.procedencia || "—";
    const direccion = a.direccion || "—";
    const telefono = a.telefono || "—";
    const emergenciaNom = a.emergencia_nombre || "—";
    const emergenciaPar = a.emergencia_parentesco || "—";
    const emergenciaTel = a.emergencia_telefono || "—";
    const seguroTipo = a.seguro_tipo || a.seguro_entidad || "—";
    const fechaAdmAnt = a.fecha_admision_anterior || "—";
    const servicio = a.servicio || "—";
    const fechaAdm = a.fecha_admision || "—";
    const horaAdm = a.hora_admision || "—";
    const motivoAdm = a.motivo_admision || "—";
    const enfermedadActual = a.enfermedad_actual || "—";
    const diagnosticoAdm = a.diagnostico_admision || "—";
    const medicoAdm = a.medico_admision || admBloque.operador || "—";
    const jefeServicio = a.jefe_servicio || (a.servicio ? "Servicio: " + a.servicio : "—");

    const tipoSalida = egr.tipo_salida || egr.condicion_egreso || "";
    const diagnosticoFinal = egr.diagnostico_final || egr.diagnostico_egreso || "";
    const intervencion = egr.intervencion_tratamiento || "";
    const fechaSalida = egr.fecha_salida || egr.fecha_egreso || "";
    const horaSalida = egr.hora_salida || egr.hora_egreso || "";
    const estudioAnatomo = egr.estudio_anatomopatologico || "";
    const diagnosticoAnatomo = egr.diagnostico_anatomopatologico || "";

    const paginas = [];
    let actual = [];
    const margenX = 32;
    const margenXDerecho = 580;
    const anchoUtil = margenXDerecho - margenX;
    const topY = 760;
    const bottomY = 55;
    let y = topY;

    const agregarTexto = function (texto, x, yPos, tam, negrita) {
        actual.push({
            tipo: "texto",
            x: x,
            y: yPos,
            tam: tam || 9,
            negrita: Boolean(negrita),
            texto: String(texto ?? ""),
        });
    };

    const agregarLinea = function (x1, y1, x2, y2) {
        actual.push({ tipo: "linea", x1: x1, y1: y1, x2: x2, y2: y2 });
    };

    const agregarRectangulo = function (x, yTop, ancho, alto) {
        agregarLinea(x, yTop, x + ancho, yTop);
        agregarLinea(x + ancho, yTop, x + ancho, yTop - alto);
        agregarLinea(x + ancho, yTop - alto, x, yTop - alto);
        agregarLinea(x, yTop - alto, x, yTop);
    };

    const asegurarEspacio = function (necesario) {
        if (y - necesario < bottomY) {
            paginas.push(actual);
            actual = [];
            y = topY;
        }
    };

    const pintarTituloSeccion = function (titulo) {
        asegurarEspacio(28);
        y -= 10;
        agregarTexto(titulo, margenX, y, 10.5, true);
        y -= 4;
        agregarLinea(margenX, y, margenXDerecho, y);
        y -= 12;
    };

    const pintarBloqueLargo = function (titulo, texto, maxChars, minLineas) {
        const lineas = envolverLineasPdf(texto || "—", maxChars || 78);
        const totalLineas = Math.max(lineas.length, minLineas || 1);
        const altoNecesario = 18 + totalLineas * 12 + 8;
        asegurarEspacio(altoNecesario);

        agregarTexto(titulo, margenX, y, 9.5, true);
        y -= 13;
        for (let i = 0; i < totalLineas; i++) {
            agregarTexto(lineas[i] || "", margenX + 6, y, 9, false);
            y -= 12;
        }
        y -= 6;
    };

    const pintarFilaCeldas = function (columnas, maxCharsBase) {
        const preparadas = columnas.map(function (col) {
            const ratioAncho = col.ancho / anchoUtil;
            const chars = Math.max(12, Math.floor((maxCharsBase || 76) * ratioAncho));
            const lineasVal = envolverLineasPdf(col.valor || "—", chars);
            return {
                x: col.x,
                ancho: col.ancho,
                etiqueta: col.etiqueta,
                lineasVal: lineasVal,
            };
        });

        const maxLineas = preparadas.reduce(function (acc, c) {
            return Math.max(acc, c.lineasVal.length);
        }, 1);

        const altoFila = 15 + maxLineas * 11.5 + 4;
        asegurarEspacio(altoFila + 4);

        const yTop = y;
        agregarRectangulo(margenX, yTop, anchoUtil, altoFila);

        for (const c of preparadas) {
            if (c.x > margenX + 0.5) {
                agregarLinea(c.x, yTop, c.x, yTop - altoFila);
            }
            agregarTexto(c.etiqueta, c.x + 5, yTop - 10, 7.5, true);
            let cursorY = yTop - 21;
            for (const ln of c.lineasVal) {
                agregarTexto(ln, c.x + 5, cursorY, 9, false);
                cursorY -= 11.5;
            }
        }

        y = yTop - altoFila - 5;
    };

    agregarTexto("Gobierno Bolivariano de Venezuela", margenX, y, 8, false);
    agregarTexto("Historia N°: " + historiaN + "   |   Ingreso: " + ingresoN, margenX + 315, y, 8.5, true);
    y -= 11;
    agregarTexto("Ministerio del Poder Popular para la Salud", margenX, y, 8, false);
    agregarTexto("Cédula: " + cedula + "   |   Estado: " + (ficha.estado || "Ingresado"), margenX + 315, y, 8.5, false);
    y -= 11;
    agregarTexto('Hospital General "Dr. Israel Ranuarez Balza"', margenX, y, 9.5, true);
    agregarTexto("Fecha Admisión: " + fechaAdm + "   Hora: " + horaAdm, margenX + 315, y, 8.5, false);
    y -= 11;
    agregarTexto("San Juan de los Morros, Estado Guárico", margenX, y, 8.5, false);
    agregarTexto("Servicio: " + envolverLineasPdf(servicio, 26)[0], margenX + 315, y, 8.5, false);

    y -= 20;
    agregarTexto("HISTORIA CLÍNICA", margenX + 185, y, 16, true);
    y -= 8;
    agregarLinea(margenX, y, margenXDerecho, y);
    y -= 8;

    pintarTituloSeccion("PARTE I · DATOS DE IDENTIFICACIÓN Y ADMISIÓN");

    const mitad = anchoUtil / 2;
    pintarFilaCeldas([
        { x: margenX, ancho: mitad, etiqueta: "APELLIDOS", valor: apellidos || "—" },
        { x: margenX + mitad, ancho: mitad, etiqueta: "NOMBRES", valor: nombres || "—" },
    ], 76);

    const wEdad = 70;
    const wSexo = 75;
    const wNac = anchoUtil - wEdad - wSexo;
    const nacCompleta = [fechaNac, lugarNac].filter(Boolean).join(" · ") || "—";
    pintarFilaCeldas([
        { x: margenX, ancho: wEdad, etiqueta: "EDAD", valor: edad },
        { x: margenX + wEdad, ancho: wSexo, etiqueta: "SEXO", valor: sexo },
        { x: margenX + wEdad + wSexo, ancho: wNac, etiqueta: "FECHA Y LUGAR DE NACIMIENTO", valor: nacCompleta },
    ], 76);

    const tercio = anchoUtil / 3;
    pintarFilaCeldas([
        { x: margenX, ancho: tercio, etiqueta: "PROCEDENCIA (ESTADO)", valor: procedencia },
        { x: margenX + tercio, ancho: tercio, etiqueta: "NACIONALIDAD", valor: nacionalidad },
        { x: margenX + tercio * 2, ancho: tercio, etiqueta: "SEGURO / S.S.O.", valor: seguroTipo },
    ], 76);

    const wDir = anchoUtil * 0.72;
    const wTel = anchoUtil - wDir;
    pintarFilaCeldas([
        { x: margenX, ancho: wDir, etiqueta: "DIRECCIÓN ACTUAL COMPLETA", valor: direccion },
        { x: margenX + wDir, ancho: wTel, etiqueta: "TELÉFONO", valor: telefono },
    ], 76);

    const wEmerg = anchoUtil * 0.62;
    const wPar = anchoUtil - wEmerg;
    pintarFilaCeldas([
        { x: margenX, ancho: wEmerg, etiqueta: "AVISAR EN CASO DE EMERGENCIA A", valor: emergenciaNom },
        { x: margenX + wEmerg, ancho: wPar, etiqueta: "PARENTESCO", valor: emergenciaPar },
    ], 76);

    const wDirEmerg = anchoUtil * 0.65;
    const wAdmAnt = anchoUtil - wDirEmerg;
    const contactoEmerg = [direccion, emergenciaTel].filter(Boolean).join(" · ") || "—";
    pintarFilaCeldas([
        { x: margenX, ancho: wDirEmerg, etiqueta: "DIRECCIÓN DE REFERENCIA Y TELÉFONO DE EMERGENCIA", valor: contactoEmerg },
        { x: margenX + wDirEmerg, ancho: wAdmAnt, etiqueta: "FECHA ADMISIÓN ANT.", valor: fechaAdmAnt },
    ], 76);

    const centroNacimiento = a.centro_nacimiento || "";
    const seguroEntidad = a.seguro_entidad || "";
    const seguroNumero = a.seguro_numero || "";
    const antHeredo = (a.antecedentes_heredofamiliares || "").trim();
    const antPatologicos = (a.antecedentes_patologicos || "").trim();
    const antNoPatologicos = (a.antecedentes_no_patologicos || "").trim();
    const antGineco = (a.antecedentes_gineco_obstetricos || "").trim();

    pintarFilaCeldas([
        { x: margenX, ancho: tercio, etiqueta: "CLÍNICA / HOSPITAL NACIMIENTO", valor: centroNacimiento || "—" },
        { x: margenX + tercio, ancho: tercio, etiqueta: "ENTIDAD ASEGURADORA", valor: seguroEntidad || "—" },
        { x: margenX + tercio * 2, ancho: tercio, etiqueta: "N° AFILIADO / PÓLIZA", valor: seguroNumero || "—" },
    ], 76);

    if (antHeredo) {
        pintarFilaCeldas([
            { x: margenX, ancho: anchoUtil, etiqueta: "ANTECEDENTES HEREDOFAMILIARES", valor: antHeredo },
        ], 76);
    }
    if (antPatologicos) {
        pintarFilaCeldas([
            { x: margenX, ancho: anchoUtil, etiqueta: "ANTECEDENTES PATOLÓGICOS", valor: antPatologicos },
        ], 76);
    }
    if (antNoPatologicos) {
        pintarFilaCeldas([
            { x: margenX, ancho: anchoUtil, etiqueta: "ANTECEDENTES NO PATOLÓGICOS", valor: antNoPatologicos },
        ], 76);
    }
    if (antGineco) {
        pintarFilaCeldas([
            { x: margenX, ancho: anchoUtil, etiqueta: "ANTECEDENTES GINECO-OBSTÉTRICOS", valor: antGineco },
        ], 76);
    }

    y -= 8;
    asegurarEspacio(96);
    y -= 14;
    agregarLinea(margenX + 15, y, margenX + 245, y);
    agregarLinea(margenX + 305, y, margenXDerecho - 15, y);
    y -= 12;
    agregarTexto("Firma del Médico de Admisión", margenX + 15, y, 8.5, true);
    agregarTexto("Firma del Jefe de Servicio", margenX + 305, y, 8.5, true);
    y -= 11;
    agregarTexto(medicoAdm, margenX + 15, y, 8, false);
    agregarTexto(jefeServicio, margenX + 305, y, 8, false);

    const centroX = margenX + anchoUtil / 2;
    const anchoFirmaPac = 230;
    const xIzqPac = centroX - anchoFirmaPac / 2;
    const xDerPac = centroX + anchoFirmaPac / 2;
    const nombrePacienteFirma = [apellidos, nombres].filter(Boolean).join(", ") || "—";

    y -= 30;
    agregarLinea(xIzqPac, y, xDerPac, y);
    y -= 12;
    agregarTexto("Firma del Paciente", centroX - 42, y, 8.5, true);
    y -= 11;
    agregarTexto(nombrePacienteFirma, centroX - Math.min(95, nombrePacienteFirma.length * 2.2), y, 8, false);
    y -= 14;

    if (ficha.egreso && actual.length > 0) {
        paginas.push(actual);
        actual = [];
        y = topY;
    }

    pintarTituloSeccion("PARTE II · EGRESO");

    if (ficha.egreso) {
        const salidaResumen = [
            tipoSalida ? "Condición: " + tipoSalida : "",
            fechaSalida ? "Fecha: " + fechaSalida : "",
            horaSalida ? "Hora: " + horaSalida : "",
        ].filter(Boolean).join("   |   ") || "Egreso registrado";

        pintarBloqueLargo("CONDICIÓN Y FECHA DE SALIDA", salidaResumen, 78, 1);
        pintarBloqueLargo("DIAGNÓSTICO CLÍNICO FINAL", diagnosticoFinal || "—", 78, 2);
        pintarBloqueLargo("INTERVENCIÓN O TRATAMIENTO", intervencion || "—", 78, 2);

        if (estudioAnatomo || diagnosticoAnatomo) {
            const patoTexto = [
                estudioAnatomo && estudioAnatomo !== "Ninguno" ? "Estudio: " + estudioAnatomo : "",
                diagnosticoAnatomo || "",
            ].filter(Boolean).join(" · ");
            pintarBloqueLargo("DIAGNÓSTICO ANATOMO-PATOLÓGICO", patoTexto, 78, 1);
        }

        asegurarEspacio(42);
        y -= 12;
        agregarLinea(margenX + 305, y, margenXDerecho - 15, y);
        y -= 12;
        agregarTexto("Firma del Jefe del Departamento", margenX + 305, y, 8.5, true);
        y -= 12;
    } else {
        asegurarEspacio(22);
        agregarTexto("Sin egreso registrado: el paciente figura actualmente como ingresado.", margenX + 6, y, 9, false);
        y -= 16;
    }

    paginas.push(actual);
    for (let i = 0; i < paginas.length; i++) {
        paginas[i].push(
            { tipo: "texto", x: margenX, y: 28, tam: 8, negrita: false, texto: "H.C.I. · Historia " + historiaN },
            {
                tipo: "texto",
                x: margenXDerecho - 95,
                y: 28,
                tam: 8,
                negrita: false,
                texto: "HISTORIA I · Pág. " + (i + 1) + "/" + paginas.length,
            }
        );
    }

    const blobPdf = construirPdfBytes(paginas);
    const nombreArchivo = "historia_" + (ficha.historia_n || "paciente") + "_ingreso_" + (ficha.ingreso_n || "1") + ".pdf";
    descargarBlob(nombreArchivo, blobPdf);
}

function exportarJsonDatos() {
    descargarObjetoJson("historial_clinico_datos.json", {
        exportado_en: ahoraTexto(),
        usuario_activo: pantalla.usuarioActivo,
        usuarios: pantalla.usuarios,
        cadena: DATOS.cadena || [],
        danados: DATOS.danados || [],
        pacientes: DATOS.pacientes || [],
        fichas: DATOS.fichas || {},
        esquema: DATOS.esquema || {},
    });
}
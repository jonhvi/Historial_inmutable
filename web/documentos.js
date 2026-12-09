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
    const nombreMedico = (a.medico_admision && a.medico_admision.trim())
        ? a.medico_admision.trim()
        : (admBloque.operador || "");
    const nombreJefe = (a.jefe_servicio && a.jefe_servicio.trim())
        ? a.jefe_servicio.trim()
        : (a.servicio ? "Servicio: " + a.servicio : "");
    const nombreJefeDepartamento = (a.jefe_departamento && a.jefe_departamento.trim())
        ? a.jefe_departamento.trim()
        : (a.servicio ? "Departamento de " + a.servicio : "");

    const paginas = [];
    let actual = [];
    const margenX = 48;
    const anchoUtil = 516;
    const topY = 742;
    const bottomY = 64;
    let y = topY;

    const nuevaPagina = function () {
        paginas.push(actual);
        actual = [];
        y = topY;
    };

    const asegurarEspacio = function (necesario) {
        if (y - necesario < bottomY) {
            nuevaPagina();
        }
    };

    const agregarTitulo = function (texto) {
        asegurarEspacio(24);
        actual.push({ tipo: "texto", x: margenX, y: y, tam: 12, negrita: true, texto: texto });
        y -= 10;
        actual.push({ tipo: "linea", x1: margenX, y1: y, x2: margenX + anchoUtil, y2: y });
        y -= 14;
    };

    const agregarParClaveValor = function (etiqueta, valor) {
        const valTexto = String(valor === undefined || valor === null || valor === "" ? "—" : valor);
        const lineas = envolverLineasPdf(etiqueta + ": " + valTexto, 88);
        for (let i = 0; i < lineas.length; i++) {
            asegurarEspacio(14);
            actual.push({
                tipo: "texto",
                x: margenX,
                y: y,
                tam: 10,
                negrita: i === 0 && lineas[i].indexOf(":") !== -1,
                texto: lineas[i],
            });
            y -= 13;
        }
    };

    const agregarFirmasAdmisionPdf = function () {
        y -= 10;
        asegurarEspacio(88);
        actual.push({ tipo: "linea", x1: margenX, y1: y - 34, x2: margenX + 235, y2: y - 34 });
        actual.push({ tipo: "linea", x1: margenX + 281, y1: y - 34, x2: margenX + anchoUtil, y2: y - 34 });

        actual.push({ tipo: "texto", x: margenX, y: y - 48, tam: 10, negrita: true, texto: "Firma del medico de admision" });
        actual.push({ tipo: "texto", x: margenX + 281, y: y - 48, tam: 10, negrita: true, texto: "Firma del jefe de servicio" });

        actual.push({
            tipo: "texto",
            x: margenX,
            y: y - 61,
            tam: 9,
            negrita: false,
            texto: nombreMedico || "Nombre, firma y sello",
        });
        actual.push({
            tipo: "texto",
            x: margenX + 281,
            y: y - 61,
            tam: 9,
            negrita: false,
            texto: nombreJefe || "Nombre, firma y sello",
        });
        y -= 76;
    };

    const agregarFirmaJefeDepartamentoPdf = function () {
        y -= 10;
        asegurarEspacio(88);
        actual.push({ tipo: "linea", x1: margenX, y1: y - 34, x2: margenX + 250, y2: y - 34 });
        actual.push({ tipo: "texto", x: margenX, y: y - 48, tam: 10, negrita: true, texto: "Firma del jefe del departamento" });
        actual.push({
            tipo: "texto",
            x: margenX,
            y: y - 61,
            tam: 9,
            negrita: false,
            texto: nombreJefeDepartamento || "Nombre, firma y sello",
        });
        y -= 76;
    };

    actual.push({ tipo: "texto", x: margenX, y: y, tam: 15, negrita: true, texto: "HISTORIA CLINICA" });
    y -= 18;
    actual.push({
        tipo: "texto",
        x: margenX,
        y: y,
        tam: 12,
        negrita: true,
        texto: (a.apellidos || "") + ", " + (a.nombres || "") + "  |  " + (ficha.historia_n || "") + " · Ingreso " + ficha.ingreso_n,
    });
    y -= 15;
    actual.push({
        tipo: "texto",
        x: margenX,
        y: y,
        tam: 9.5,
        negrita: false,
        texto:
            "Cedula: " + (a.cedula || "—") +
            "  |  Edad: " + (ficha.edad === null || ficha.edad === undefined ? "—" : ficha.edad + " anos") +
            "  |  Sexo: " + (a.sexo || "—") +
            "  |  Estado: " + (ficha.estado || "—"),
    });
    y -= 20;

    agregarTitulo("Parte I · Admision");
    agregarParClaveValor("Bloque de registro", "#" + (admBloque.indice ?? "—") + " · " + fechaHora(admBloque.fecha) + " · " + (admBloque.operador || ""));

    for (const campo of DATOS.esquema.admision || []) {
        const val = ficha.admision[campo.nombre];
        if (val !== undefined && val !== "") {
            agregarParClaveValor(campo.etiqueta, formatear(campo.nombre, val));
        }
    }

    agregarFirmasAdmisionPdf();

    y -= 6;
    agregarTitulo("Parte II · Egreso");
    if (ficha.egreso) {
        const egrBloque = ficha.bloque_egreso || {};
        agregarParClaveValor("Bloque de egreso", "#" + (egrBloque.indice ?? "—") + " · " + fechaHora(egrBloque.fecha) + " · " + (egrBloque.operador || ""));
        for (const campo of DATOS.esquema.egreso || []) {
            const val = ficha.egreso[campo.nombre];
            if (val !== undefined && val !== "") {
                agregarParClaveValor(campo.etiqueta, formatear(campo.nombre, val));
            }
        }
    } else {
        agregarParClaveValor("Estado de egreso", "Sin egreso registrado: el paciente figura como ingresado.");
    }

    agregarFirmaJefeDepartamentoPdf();

    paginas.push(actual);

    const blobPdf = construirPdfBytes(paginas);
    const nombreArchivo = "historia_" + (ficha.historia_n || "paciente") + "_ingreso_" + (ficha.ingreso_n || "1") + ".pdf";
    descargarBlob(nombreArchivo, blobPdf);
}

function exportarJsonUsuarios() {
    descargarObjetoJson("usuarios_historial.json", {
        actualizado_en: ahoraTexto(),
        usuario_activo: pantalla.usuarioActivo,
        usuarios: pantalla.usuarios,
    });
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
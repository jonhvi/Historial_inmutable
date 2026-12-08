/* asegurarBotonNuevoPaciente()
 * app.js - Estado principal, utilidades base, barra lateral, inicio y auditoría.
 */

const pantalla = {
    seleccion: null,
    filtro: "",
    usuarioActivo: null,
    usuarios: USUARIOS_INICIALES.slice(),
    errorLogin: "",
    avisoLogin: "",
    nuevaAdmision: false,
};

const ETIQUETAS = {};
const TIPOS = {};

const TIPOS_BLOQUE = {
    genesis: ["Génesis", "neutro"],
    admision: ["Admisión", "primario"],
    egreso: ["Egreso", "primario"],
    correccion: ["Corrección", "correccion"],
    nota: ["Nota", "nota"],
};

let _guardandoAdmision = false;

function crear(etiqueta, clase, texto) {
    const nodo = document.createElement(etiqueta);
    if (clase) { nodo.className = clase; }
    if (texto !== undefined && texto !== null) { nodo.textContent = texto; }
    return nodo;
}

function agregar(padre, ...hijos) {
    for (const hijo of hijos) {
        if (hijo) { padre.appendChild(hijo); }
    }
    return padre;
}

function vaciar(nodo) {
    while (nodo.firstChild) { nodo.removeChild(nodo.firstChild); }
}

function fechaCorta(iso) {
    if (!iso || iso.length < 10) { return iso || ""; }
    return iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4);
}

function fechaHora(texto) {
    if (!texto) { return ""; }
    return fechaCorta(texto.slice(0, 10)) + " " + texto.slice(11, 16);
}

function sinTildes(texto) {
    return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function resumir(hash) {
    if (!hash) { return "—"; }
    return hash.slice(0, 12) + "…";
}

function esDanado(indice) {
    return Array.isArray(DATOS.danados) && DATOS.danados.includes(indice);
}

function formatear(nombre, valor) {
    return TIPOS[nombre] === "fecha" ? fechaCorta(valor) : valor;
}

function ahoraTexto() {
    return new Date().toISOString().slice(0, 19).replace("T", " ");
}

function hoyTexto() {
    return new Date().toISOString().slice(0, 10);
}

function horaActualTexto() {
    return new Date().toISOString().slice(11, 16);
}

function calcularEdadSimple(fechaNac, fechaRef) {
    if (!fechaNac || !fechaRef || fechaNac.length < 10 || fechaRef.length < 10) { return null; }
    const partesNac = fechaNac.split("-").map(Number);
    const partesRef = fechaRef.split("-").map(Number);
    const yN = partesNac[0];
    const mN = partesNac[1];
    const dN = partesNac[2];
    const yR = partesRef[0];
    const mR = partesRef[1];
    const dR = partesRef[2];
    let edad = yR - yN;
    if (mR < mN || (mR === mN && dR < dN)) { edad -= 1; }
    return edad >= 0 ? edad : null;
}

async function calcularSha256Hex(texto) {
    try {
        if (window.crypto && window.crypto.subtle && window.isSecureContext) {
            const encoder = new TextEncoder();
            const data = encoder.encode(texto);
            const digest = await window.crypto.subtle.digest("SHA-256", data);
            const bytes = new Uint8Array(digest);
            return Array.from(bytes).map(function (b) {
                return b.toString(16).padStart(2, "0");
            }).join("");
        }
    } catch (_err) {
        // Respaldo si se abre sin contexto seguro
    }
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < texto.length; i++) {
        const c = texto.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
        h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    }
    return (h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0")).repeat(4);
}

function siguienteNumeroHistoria() {
    let maxNum = 0;
    for (const p of DATOS.pacientes || []) {
        const m = /^HC-(\d+)$/i.exec(String(p.historia_n || "").trim());
        if (m) {
            const n = Number(m[1]);
            if (n > maxNum) { maxNum = n; }
        }
    }
    for (const b of DATOS.cadena || []) {
        const m = /^HC-(\d+)$/i.exec(String(b.historia_n || "").trim());
        if (m) {
            const n = Number(m[1]);
            if (n > maxNum) { maxNum = n; }
        }
    }
    return "HC-" + String(maxNum + 1).padStart(6, "0");
}

function parsearEmergencia(textoEmergencia) {
    const limpio = String(textoEmergencia || "").trim();
    if (!limpio) {
        return { nombre: "No especificado", parentesco: "No especificado" };
    }
    const separadores = [" / ", " - ", " (", ","];
    for (const sep of separadores) {
        const pos = limpio.indexOf(sep);
        if (pos > 0) {
            const nombre = limpio.slice(0, pos).trim();
            const parentesco = limpio.slice(pos + sep.length).replace(/\)+$/, "").trim();
            return {
                nombre: nombre || limpio,
                parentesco: parentesco || "Contacto",
            };
        }
    }
    return { nombre: limpio, parentesco: "Contacto" };
}

async function guardarAdmisionDesdeWeb(datosForm) {
    if (_guardandoAdmision) {
        return { ok: true, duplicadoIgnorado: true };
    }
    _guardandoAdmision = true;

    try {
        if (!pantalla.usuarioActivo) {
            return { ok: false, error: "Debe iniciar sesión antes de registrar una admisión." };
        }
        if (!Array.isArray(DATOS.cadena)) { DATOS.cadena = []; }
        if (!Array.isArray(DATOS.pacientes)) { DATOS.pacientes = []; }
        if (!DATOS.fichas || typeof DATOS.fichas !== "object") { DATOS.fichas = {}; }

        const cedulaNormalizada = String(datosForm.cedula || "").trim().toUpperCase();
        const fechaAdm = hoyTexto();
        const horaAdm = horaActualTexto();
        const emergenciaInfo = parsearEmergencia(datosForm.emergencia);

        let pacienteExistente = (DATOS.pacientes || []).find(function (p) {
            return String(p.cedula || "").trim().toUpperCase() === cedulaNormalizada;
        });

        const historiaN = pacienteExistente ? pacienteExistente.historia_n : siguienteNumeroHistoria();
        const ingresoN = pacienteExistente
            ? ((pacienteExistente.ingresos && pacienteExistente.ingresos.length) || 0) + 1
            : 1;

        let fechaAdmAnterior = "";
        if (pacienteExistente && Array.isArray(pacienteExistente.ingresos) && pacienteExistente.ingresos.length > 0) {
            const ultimoIdx = pacienteExistente.ingresos[pacienteExistente.ingresos.length - 1];
            const fichaPrevia = DATOS.fichas[String(ultimoIdx)];
            if (fichaPrevia && fichaPrevia.admision && fichaPrevia.admision.fecha_admision) {
                fechaAdmAnterior = fichaPrevia.admision.fecha_admision;
            }
        }

        const edadCalculada = calcularEdadSimple(datosForm.fecha_nacimiento, fechaAdm);
        const edadFinal = edadCalculada !== null
            ? edadCalculada
            : (datosForm.edad ? Number(datosForm.edad) : null);

        const datosBloque = {
            cedula: cedulaNormalizada,
            apellidos: datosForm.apellidos,
            nombres: datosForm.nombres,
            sexo: datosForm.sexo,
            fecha_nacimiento: datosForm.fecha_nacimiento || "",
            lugar_nacimiento: datosForm.lugar_nacimiento || "",
            centro_nacimiento: datosForm.centro_nacimiento || "",
            nacionalidad: datosForm.nacionalidad,
            procedencia: datosForm.procedencia || "Distrito Capital",
            direccion: datosForm.direccion || "",
            telefono: datosForm.telefono,
            emergencia_nombre: emergenciaInfo.nombre,
            emergencia_parentesco: emergenciaInfo.parentesco,
            emergencia_direccion: "",
            emergencia_telefono: datosForm.emergencia_telefono || datosForm.telefono,
            seguro_tipo: datosForm.seguro_tipo || "Ninguno",
            seguro_entidad: datosForm.seguro_entidad || "",
            seguro_numero: datosForm.seguro_numero || "",
            fecha_admision: fechaAdm,
            hora_admision: horaAdm,
            servicio: datosForm.servicio || "Medicina Interna",
            fecha_admision_anterior: fechaAdmAnterior,
            medico_admision: pantalla.usuarioActivo.rol === "Médico" ? pantalla.usuarioActivo.nombre : "",
            jefe_servicio: "",
            jefe_departamento: "",
            motivo_admision: datosForm.motivo_admision || "Evaluación clínica inicial.",
            enfermedad_actual: datosForm.motivo_admision || "Evaluación clínica inicial.",
            diagnostico_admision: datosForm.diagnostico_admision || "Pendiente de confirmación.",
            antecedentes_heredofamiliares: datosForm.antecedentes_heredofamiliares || "",
            antecedentes_patologicos: datosForm.antecedentes_patologicos || "",
            antecedentes_no_patologicos: datosForm.antecedentes_no_patologicos || "",
            antecedentes_gineco_obstetricos: datosForm.antecedentes_gineco_obstetricos || "",
        };

        const idx = DATOS.cadena.length;
        const hashAnterior = idx > 0 ? DATOS.cadena[idx - 1].hash : "0";
        const fechaRegistro = ahoraTexto();
        const operadorTexto = etiquetaUsuarioActivo();

        const bloqueBase = {
            indice: idx,
            fecha: fechaRegistro,
            tipo: "admision",
            operador: operadorTexto,
            hash_anterior: hashAnterior,
            historia_n: historiaN,
            ingreso_n: ingresoN,
            datos: JSON.parse(JSON.stringify(datosBloque)),
        };

        bloqueBase.hash = await calcularSha256Hex(JSON.stringify(bloqueBase));

        DATOS.cadena.push(bloqueBase);

        if (!pacienteExistente) {
            pacienteExistente = {
                historia_n: historiaN,
                cedula: cedulaNormalizada,
                apellidos: datosForm.apellidos,
                nombres: datosForm.nombres,
                ingresos: [],
            };
            DATOS.pacientes.push(pacienteExistente);
        } else {
            pacienteExistente.apellidos = datosForm.apellidos;
            pacienteExistente.nombres = datosForm.nombres;
        }
        pacienteExistente.ingresos.push(idx);

        DATOS.fichas[String(idx)] = {
            indice: idx,
            historia_n: historiaN,
            ingreso_n: ingresoN,
            bloque_admision: JSON.parse(JSON.stringify(bloqueBase)),
            admision: JSON.parse(JSON.stringify(datosBloque)),
            edad: edadFinal,
            bloque_egreso: null,
            egreso: null,
            estado: "Ingresado",
            correcciones: [],
            notas: [],
        };

        pantalla.seleccion = idx;
        pintarEstadoCadena();
        pintarLateral();
        pintarPrincipal();
        window.scrollTo(0, 0);

        return { ok: true, indice: idx, historia_n: historiaN };
    } finally {
        _guardandoAdmision = false;
    }
}

window.onGuardarAdmisionWeb = guardarAdmisionDesdeWeb;
document.addEventListener("admision-guardar", function (ev) {
    const detalle = ev && ev.detail;
    if (!detalle || detalle.resultado !== null) { return; }
    detalle.resultado = guardarAdmisionDesdeWeb(detalle.datos);
});

function crearCampoInput(etiquetaTexto, placeholder, valorInicial, claseExtra) {
    const grupo = crear("div", "campo" + (claseExtra ? " " + claseExtra : ""));
    grupo.style.display = "flex";
    grupo.style.flexDirection = "column";
    grupo.style.justifyContent = "flex-end";

    const etiqueta = crear("label", "etiqueta", etiquetaTexto);
    etiqueta.style.lineHeight = "1.2";
    etiqueta.style.marginBottom = "5px";

    const entrada = crear("input");
    entrada.type = "text";
    entrada.placeholder = placeholder || "";
    entrada.value = valorInicial || "";
    entrada.style.width = "100%";
    entrada.style.padding = "8px 10px";
    entrada.style.border = "1px solid #D9E2EC";
    entrada.style.borderRadius = "6px";
    entrada.style.background = "#FFFFFF";
    entrada.style.boxSizing = "border-box";

    agregar(grupo, etiqueta, entrada);
    return { grupo, entrada };
}

function crearCampoSelect(etiquetaTexto, opciones, valorInicial) {
    const grupo = crear("div", "campo");
    grupo.style.display = "flex";
    grupo.style.flexDirection = "column";
    grupo.style.justifyContent = "flex-end";

    const etiqueta = crear("label", "etiqueta", etiquetaTexto);
    etiqueta.style.lineHeight = "1.2";
    etiqueta.style.marginBottom = "5px";

    const selector = crear("select");
    selector.style.width = "100%";
    selector.style.padding = "8px 10px";
    selector.style.border = "1px solid #D9E2EC";
    selector.style.borderRadius = "6px";
    selector.style.background = "#FFFFFF";
    selector.style.boxSizing = "border-box";

    for (const op of opciones || []) {
        const opt = crear("option", "", op);
        opt.value = op;
        selector.appendChild(opt);
    }
    if (valorInicial !== undefined && valorInicial !== null) {
        selector.value = valorInicial;
    }
    agregar(grupo, etiqueta, selector);
    return { grupo, entrada: selector };
}

function crearCampoTextarea(etiquetaTexto, placeholder, valorInicial, filas) {
    const grupo = crear("div", "campo ancho");
    const etiqueta = crear("label", "etiqueta", etiquetaTexto);
    const entrada = crear("textarea", "campo-amplio");
    entrada.rows = filas || 4;
    entrada.placeholder = placeholder || "";
    entrada.value = valorInicial || "";
    agregar(grupo, etiqueta, entrada);
    return { grupo, entrada };
}

function pintarEstadoCadena() {
    const caja = document.getElementById("estado-cadena");
    if (!caja) { return; }
    if (!pantalla.usuarioActivo) {
        caja.className = "estado-cadena";
        caja.textContent = "Acceso previo · Seleccione o cree un usuario";
        return;
    }
    const danados = DATOS.danados || [];
    if (danados.length === 0) {
        caja.className = "estado-cadena ok";
        caja.textContent = "Cadena íntegra · " + DATOS.cadena.length + " bloques · " + pantalla.usuarioActivo.nombre;
    } else {
        caja.className = "estado-cadena mal";
        caja.textContent = "Integridad comprometida · bloques " + danados[0] + " a " + danados[danados.length - 1];
    }
}

function coincide(ficha, clave) {
    if (clave === "") { return true; }
    const a = ficha.admision || {};
    const campos = [
        ficha.historia_n,
        a.cedula,
        a.apellidos,
        a.nombres,
        a.lugar_nacimiento,
        a.centro_nacimiento,
        a.servicio,
        a.diagnostico_admision,
        a.telefono,
    ];
    return campos.some(function (campo) {
        return campo && sinTildes(campo).includes(clave);
    });
}

function asegurarBotonNuevoPaciente() {
    const buscador = document.getElementById("buscador");
    const conteo = document.getElementById("conteo");
    if (!buscador || !conteo) { return; }
    const tarjeta = buscador.closest(".tarjeta");
    if (!tarjeta || document.getElementById("btn-nuevo-paciente")) { return; }

    const boton = crear("button", "boton", "+ Nuevo paciente");
    boton.id = "btn-nuevo-paciente";
    boton.type = "button";
    boton.style.width = "100%";
    boton.style.marginTop = "8px";
    boton.addEventListener("click", function () {
        pantalla.seleccion = null;
        pantalla.nuevaAdmision = true;
        pintarLateral();
        pintarPrincipal();
        window.scrollTo(0, 0);
    });

    conteo.insertAdjacentElement("afterend", boton);
}

function pintarLateral() {
    const cuerpo = document.querySelector(".cuerpo");
    const lateral = document.querySelector(".lateral");
    if (!pantalla.usuarioActivo) {
        if (lateral) { lateral.style.display = "none"; }
        if (cuerpo) { cuerpo.style.gridTemplateColumns = "1fr"; }
        return;
    }
    if (lateral) { lateral.style.display = ""; }
    if (cuerpo) { cuerpo.style.gridTemplateColumns = ""; }

    asegurarBotonNuevoPaciente();
    const lista = document.getElementById("lista-pacientes");
    const conteo = document.getElementById("conteo");
    if (!lista || !conteo) { return; }
    const clave = sinTildes(pantalla.filtro.trim());
    vaciar(lista);

    let ingresosMostrados = 0;
    for (const paciente of DATOS.pacientes || []) {
        const ingresos = (paciente.ingresos || []).filter(function (indice) {
            const ficha = DATOS.fichas[String(indice)];
            return ficha && perteneceAUsuarioActivo(ficha) && coincide(ficha, clave);
        });
        if (ingresos.length === 0) { continue; }

        const tarjeta = crear("div", "paciente");
        const cabecera = crear("div", "paciente-cabecera");
        agregar(cabecera,
            crear("div", "paciente-nombre", paciente.apellidos + ", " + paciente.nombres),
            crear("div", "paciente-meta", paciente.historia_n + " · " + paciente.cedula));
        tarjeta.appendChild(cabecera);

        for (const indice of ingresos) {
            const ficha = DATOS.fichas[String(indice)];
            const boton = crear("button", "ingreso" + (indice === pantalla.seleccion ? " activo" : ""));
            boton.type = "button";
            const linea = crear("div", "ingreso-linea");
            agregar(linea,
                crear("strong", "", "Ingreso " + ficha.ingreso_n),
                crear("span", "chip " + (ficha.estado === "Ingresado" ? "primario" : "neutro"), ficha.estado));
            agregar(boton, linea,
                crear("div", "ingreso-detalle",
                      fechaCorta(ficha.admision.fecha_admision) + " · " + ficha.admision.servicio));
            boton.addEventListener("click", function () { seleccionar(indice); });
            tarjeta.appendChild(boton);
            ingresosMostrados++;
        }
        lista.appendChild(tarjeta);
    }

    if (ingresosMostrados === 0) {
        conteo.textContent = clave
            ? "Ningún ingreso de su equipo coincide con la búsqueda."
            : "Este usuario aún no tiene fichas registradas.";
    } else {
        conteo.textContent = ingresosMostrados + " ingreso(s) visible(s) para su usuario.";
    }
}

function contarResumen() {
    const fichas = Object.values(DATOS.fichas || {}).filter(perteneceAUsuarioActivo);
    const porTipo = function (tipo) {
        return (DATOS.cadena || []).filter(function (b) { return b.tipo === tipo; }).length;
    };
    const historiasVisibles = new Set(fichas.map(function (f) { return f.historia_n; }));
    return {
        pacientes: historiasVisibles.size,
        ingresos: fichas.length,
        ingresados: fichas.filter(function (f) { return f.estado === "Ingresado"; }).length,
        correcciones: porTipo("correccion"),
        notas: porTipo("nota"),
        bloques: (DATOS.cadena || []).length,
    };
}

function pintarInicio() {
    const r = contarResumen();
    const tarjeta = crear("section", "tarjeta");
    const filaSuperior = crear("div");
    filaSuperior.style.display = "flex";
    filaSuperior.style.justifyContent = "space-between";
    filaSuperior.style.alignItems = "center";
    filaSuperior.style.gap = "8px";
    filaSuperior.style.flexWrap = "wrap";

    filaSuperior.appendChild(crear("h2", "", "Resumen del registro"));

    const botonesSesion = crear("div");
    botonesSesion.style.display = "flex";
    botonesSesion.style.gap = "8px";
    botonesSesion.style.flexWrap = "wrap";

    const botonJsonDatos = crear("button", "boton secundario", "Guardar JSON datos");
    botonJsonDatos.type = "button";
    botonJsonDatos.addEventListener("click", exportarJsonDatos);

    const botonJsonUsuarios = crear("button", "boton secundario", "Guardar JSON usuarios");
    botonJsonUsuarios.type = "button";
    botonJsonUsuarios.addEventListener("click", exportarJsonUsuarios);

    const botonCambiarPerfil = crear("button", "boton secundario", "Cambiar usuario");
    botonCambiarPerfil.type = "button";
    botonCambiarPerfil.addEventListener("click", function () {
        pantalla.usuarioActivo = null;
        pantalla.seleccion = null;
        pantalla.nuevaAdmision = false;
        pintarEstadoCadena();
        pintarLateral();
        pintarPrincipal();
    });

    agregar(botonesSesion, botonJsonDatos, botonJsonUsuarios, botonCambiarPerfil);
    filaSuperior.appendChild(botonesSesion);
    tarjeta.appendChild(filaSuperior);

    tarjeta.appendChild(crear("p", "ayuda",
        "Usuario activo: " + etiquetaUsuarioActivo() + " · Ve sus registros y los de su equipo enlazado."));

    if (r.ingresos === 0) {
        tarjeta.appendChild(crear("div", "vacio",
            "Este usuario aún no tiene historias clínicas registradas. Pulse «+ Nuevo paciente» para añadir una."));
    } else {
        tarjeta.appendChild(crear("p", "", "Seleccione un ingreso en la lista de la izquierda para ver su historia clínica, o pulse «+ Nuevo paciente» para añadir uno."));
    }

    const indicadores = crear("div", "indicadores");
    const datos = [
        ["Pacientes visibles", r.pacientes],
        ["Ingresos visibles", r.ingresos],
        ["Ingresados ahora", r.ingresados],
        ["Correcciones", r.correcciones],
        ["Notas", r.notas],
        ["Bloques en la cadena", r.bloques],
    ];
    for (const par of datos) {
        agregar(indicadores, agregar(crear("div", "indicador"), crear("strong", "", String(par[1])), crear("span", "", par[0])));
    }
    tarjeta.appendChild(indicadores);

    return tarjeta;
}

function agregarTabla(bloques) {
    const envoltura = crear("div", "tabla-scroll");
    const tabla = crear("table");
    const cabeza = crear("tr");
    for (const titulo of ["Bloque", "Fecha", "Tipo", "Operador", "Hash", "Hash anterior", "Estado"]) {
        cabeza.appendChild(crear("th", "", titulo));
    }
    agregar(tabla, agregar(crear("thead"), cabeza));

    const cuerpo = crear("tbody");
    for (const b of bloques || []) {
        const danado = esDanado(b.indice);
        const fila = crear("tr", danado ? "fila-alterada" : "");
        const infoTipo = TIPOS_BLOQUE[b.tipo] || [b.tipo, "neutro"];
        const textoTipo = infoTipo[0];
        const colorTipo = infoTipo[1];
        const celdaHash = crear("td", "hash", resumir(b.hash));
        celdaHash.title = b.hash || "";
        const celdaPrevio = crear("td", "hash", b.hash_anterior === "0" ? "—" : resumir(b.hash_anterior));
        celdaPrevio.title = b.hash_anterior || "";
        agregar(fila,
            crear("td", "", "#" + b.indice),
            crear("td", "", fechaHora(b.fecha)),
            agregar(crear("td"), crear("span", "chip " + colorTipo, textoTipo)),
            crear("td", "", b.operador),
            celdaHash, celdaPrevio,
            agregar(crear("td"), crear("span", "chip " + (danado ? "alerta" : "ok"), danado ? "Alterado" : "Íntegro")));
        cuerpo.appendChild(fila);
    }
    tabla.appendChild(cuerpo);
    return agregar(envoltura, tabla);
}

function pintarAuditoria() {
    const tarjeta = crear("section", "tarjeta");
    const detalles = crear("details", "auditoria");
    agregar(detalles, crear("summary", "", "Auditoría: cadena completa (" + DATOS.cadena.length + " bloques)"),
            agregarTabla(DATOS.cadena));
    return agregar(tarjeta, detalles);
}

function pintarLogoCentro() {
    const caja = crear("div");
    caja.style.display = "flex";
    caja.style.flexDirection = "column";
    caja.style.justifyContent = "center";
    caja.style.alignItems = "center";
    caja.style.margin = "24px auto 12px";

    const img = document.createElement("img");
    img.src = "../assets/logito(2).png";
    img.alt = "Logo central";
    img.style.maxWidth = "260px";
    img.style.width = "100%";
    img.style.height = "auto";

    const aviso = crear("p", "ayuda");
    aviso.style.display = "none";

    img.addEventListener("error", function () {
        aviso.style.display = "block";
        aviso.textContent = "No cargó la imagen: " + img.src;
    });

    caja.appendChild(img);
    caja.appendChild(aviso);
    return caja;
}

function pintarPrincipal() {
    const principal = document.getElementById("principal");
    if (!principal) { return; }
    vaciar(principal);

    if (!pantalla.usuarioActivo) {
        principal.appendChild(pintarLoginPrevio());
        return;
    }

    const fichaCandidata = pantalla.seleccion === null ? null : DATOS.fichas[String(pantalla.seleccion)];
    const ficha = fichaCandidata && perteneceAUsuarioActivo(fichaCandidata) ? fichaCandidata : null;
    if (pantalla.seleccion !== null && !ficha) {
        pantalla.seleccion = null;
    }

    if (ficha) {
        pantalla.nuevaAdmision = false;
        pintarFicha(ficha);
    } else if (pantalla.nuevaAdmision) {
        const cajaAdmision = crear("div");
        const barraVolver = crear("div", "tarjeta");
        const btnVolver = crear("button", "boton secundario", "Volver al resumen");
        btnVolver.type = "button";
        btnVolver.addEventListener("click", function () {
            pantalla.nuevaAdmision = false;
            pintarLateral();
            pintarPrincipal();
        });
        barraVolver.appendChild(btnVolver);
        principal.appendChild(barraVolver);
        principal.appendChild(cajaAdmision);
        pintarPanelNuevoPaciente(cajaAdmision, function (_datos, _resetear) {
            pantalla.nuevaAdmision = false;
        });
    } else {
        principal.appendChild(pintarInicio());
    }
    principal.appendChild(pintarAuditoria());
    principal.appendChild(pintarLogoCentro());
}

function seleccionar(indice) {
    const fichaCandidata = DATOS.fichas && DATOS.fichas[String(indice)];
    if (!fichaCandidata || !perteneceAUsuarioActivo(fichaCandidata)) {
        pantalla.seleccion = null;
        pantalla.nuevaAdmision = false;
        pintarLateral();
        pintarPrincipal();
        return;
    }
    pantalla.seleccion = indice;
    pintarLateral();
    pintarPrincipal();
    window.scrollTo(0, 0);
}

function iniciar() {
    const principal = document.getElementById("principal");
    if (typeof DATOS === "undefined") {
        if (principal) {
            principal.appendChild(crear("div", "aviso alerta",
                "No se encontró datos.js. Ejecute primero «python3 main.py» para generarlo y recargue esta página."));
        }
        return;
    }
    for (const tipo of ["admision", "egreso"]) {
        for (const campo of (DATOS.esquema && DATOS.esquema[tipo]) || []) {
            ETIQUETAS[campo.nombre] = campo.etiqueta;
            TIPOS[campo.nombre] = campo.tipo;
        }
    }
    const generadoEl = document.getElementById("generado");
    if (generadoEl) {
        generadoEl.textContent = "Datos generados el " + fechaHora(DATOS.generado) + ".";
    }
    const buscadorEl = document.getElementById("buscador");
    if (buscadorEl) {
        buscadorEl.addEventListener("input", function (evento) {
            pantalla.filtro = evento.target.value;
            pintarLateral();
        });
    }
    pintarEstadoCadena();
    pintarLateral();
    pintarPrincipal();
}

iniciar();
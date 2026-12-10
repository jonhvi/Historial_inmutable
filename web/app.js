/* asegurarBotonNuevoPaciente()
 * app.js - Estado principal, utilidades base, barra lateral, inicio y auditoría.
 */

const pantalla = {
    vistaHistorialCedula: null,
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
        guardarDatosEnStorage();
        pintarEstadoCadena();
        guardarEstadoVistaEnStorage();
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
function cerrarSesion() {
    pantalla.usuarioActivo = null;
    pantalla.seleccion = null;
    pantalla.nuevaAdmision = false;
    pantalla.vistaHistorialCedula = null;
    pantalla.errorLogin = "";
    pantalla.avisoLogin = "";
    try {
        localStorage.removeItem("hc_estado_vista");
    } catch (_e) {
        // Ignorar errores de almacenamiento
    }
    pintarEstadoCadena();
    pintarLateral();
    pintarPrincipal();
    window.scrollTo(0, 0);
}

function asegurarBotonCerrarSesionCabecera() {
    const cabecera = document.querySelector("header.cabecera, .cabecera");
    const estadoCadena = document.getElementById("estado-cadena");
    if (!cabecera) { return; }

    let grupoDerecha = document.getElementById("cabecera-derecha");
    if (!grupoDerecha) {
        grupoDerecha = crear("div", "cabecera-derecha");
        grupoDerecha.id = "cabecera-derecha";
        cabecera.appendChild(grupoDerecha);
    }

    if (estadoCadena && estadoCadena.parentElement !== grupoDerecha) {
        grupoDerecha.appendChild(estadoCadena);
    }

    let acciones = document.getElementById("acciones-barra-superior");
    if (!acciones) {
        acciones = crear("div", "acciones-barra-superior");
        acciones.id = "acciones-barra-superior";
        grupoDerecha.appendChild(acciones);
    }

    let btnCerrar = document.getElementById("btn-cerrar-sesion-top");
    if (!btnCerrar) {
        btnCerrar = crear("button", "btn-barra-superior", "Cerrar sesión");
        btnCerrar.id = "btn-cerrar-sesion-top";
        btnCerrar.type = "button";
        btnCerrar.addEventListener("click", cerrarSesion);
        acciones.appendChild(btnCerrar);
    }

    const sesionActiva = Boolean(pantalla.usuarioActivo);
    acciones.style.display = sesionActiva ? "flex" : "none";
    btnCerrar.hidden = !sesionActiva;
    btnCerrar.style.display = sesionActiva ? "inline-flex" : "none";
}

function pintarEstadoCadena() {
    const caja = document.getElementById("estado-cadena");
    if (!caja) {
        asegurarBotonCerrarSesionCabecera();
        return;
    }
    if (!pantalla.usuarioActivo) {
        caja.className = "estado-cadena";
        caja.textContent = "Acceso previo · Seleccione o cree un usuario";
    } else {
        const danados = DATOS.danados || [];
        if (danados.length === 0) {
            caja.className = "estado-cadena ok";
            caja.textContent = "Cadena íntegra · " + DATOS.cadena.length + " bloques · " + pantalla.usuarioActivo.nombre;
        } else {
            caja.className = "estado-cadena mal";
            caja.textContent = "Integridad comprometida · bloques " + danados[0] + " a " + danados[danados.length - 1];
        }
    }
    asegurarBotonCerrarSesionCabecera();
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
        guardarEstadoVistaEnStorage();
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
    const gruposPorCedula = [];
    const indiceGrupo = new Map();

    for (const paciente of DATOS.pacientes || []) {
        const ingresosFiltrados = (paciente.ingresos || []).filter(function (indice) {
            const ficha = DATOS.fichas[String(indice)];
            return ficha && perteneceAUsuarioActivo(ficha) && coincide(ficha, clave);
        });
        if (ingresosFiltrados.length === 0) { continue; }

        const fichaRef = DATOS.fichas[String(ingresosFiltrados[0])];
        const cedulaLimpia = String(
            (fichaRef && fichaRef.admision && fichaRef.admision.cedula) || paciente.cedula || ""
        ).trim().toUpperCase().replace(/\s+/g, "");
        const claveGrupo = cedulaLimpia
            ? "CED:" + cedulaLimpia
            : "PAC:" + String(paciente.historia_n || paciente.cedula || Math.random());

        let grupo = indiceGrupo.get(claveGrupo);
        if (!grupo) {
            grupo = {
                apellidos: paciente.apellidos,
                nombres: paciente.nombres,
                historia_n: paciente.historia_n,
                cedula: (fichaRef && fichaRef.admision && fichaRef.admision.cedula) || paciente.cedula,
                indices: [],
            };
            indiceGrupo.set(claveGrupo, grupo);
            gruposPorCedula.push(grupo);
        }

        for (const idx of ingresosFiltrados) {
            if (!grupo.indices.includes(idx)) {
                grupo.indices.push(idx);
            }
        }
    }

    const desplegableTodosPacientes = crear("details", "paciente auditoria");
    desplegableTodosPacientes.open = true;

    const resumenTodos = crear("summary", "paciente-cabecera");
    resumenTodos.style.cursor = "pointer";
    const flechaTodos = crear("span", "", "▾ ");
    const textoTodos = crear("strong", "", "Todos los pacientes (" + gruposPorCedula.length + ")");
    agregar(resumenTodos, flechaTodos, textoTodos);
    desplegableTodosPacientes.appendChild(resumenTodos);

    desplegableTodosPacientes.addEventListener("toggle", function () {
        flechaTodos.textContent = desplegableTodosPacientes.open ? "▾ " : "▸ ";
    });

    const contenedorPacientes = crear("div");
    contenedorPacientes.style.display = "flex";
    contenedorPacientes.style.flexDirection = "column";
    contenedorPacientes.style.gap = "8px";
    contenedorPacientes.style.marginTop = "8px";

    for (const grupo of gruposPorCedula) {
        const ingresos = grupo.indices.slice().sort(function (a, b) {
            const fa = DATOS.fichas[String(a)] || {};
            const fb = DATOS.fichas[String(b)] || {};
            const ia = Number(fa.ingreso_n || a || 0);
            const ib = Number(fb.ingreso_n || b || 0);
            if (ia !== ib) { return ia - ib; }
            return Number(a) - Number(b);
        });

        const tarjetaPaciente = crear("details", "paciente auditoria");
        tarjetaPaciente.style.margin = "0";

        const tieneSeleccionActual = ingresos.includes(pantalla.seleccion);
        if (tieneSeleccionActual || clave !== "") {
            tarjetaPaciente.open = true;
        }

        const resumenPaciente = crear("summary", "paciente-cabecera");
        resumenPaciente.style.cursor = "pointer";

        const bloqueDatos = crear("div");
        bloqueDatos.style.display = "inline-block";

        const flechaPaciente = crear("span", "", tarjetaPaciente.open ? "▾ " : "▸ ");
        const nombreNodo = crear("div", "paciente-nombre");
        agregar(nombreNodo, flechaPaciente, document.createTextNode(grupo.apellidos + ", " + grupo.nombres));

        const metaNodo = crear(
            "div",
            "paciente-meta",
            grupo.historia_n + " · " + grupo.cedula + " · " + ingresos.length + " ingreso(s)"
        );

        agregar(bloqueDatos, nombreNodo, metaNodo);
        resumenPaciente.appendChild(bloqueDatos);
        tarjetaPaciente.appendChild(resumenPaciente);

        tarjetaPaciente.addEventListener("toggle", function () {
            flechaPaciente.textContent = tarjetaPaciente.open ? "▾ " : "▸ ";
        });

        const listaIngresosPaciente = crear("div");
        listaIngresosPaciente.style.marginTop = "8px";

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
            listaIngresosPaciente.appendChild(boton);
            ingresosMostrados++;
        }

        tarjetaPaciente.appendChild(listaIngresosPaciente);
        contenedorPacientes.appendChild(tarjetaPaciente);
    }

    if (gruposPorCedula.length > 0) {
        desplegableTodosPacientes.appendChild(contenedorPacientes);
        lista.appendChild(desplegableTodosPacientes);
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
    filaSuperior.style.gap = "12px";
    filaSuperior.style.flexWrap = "wrap";

    filaSuperior.appendChild(crear("h2", "", "Resumen general"));

    const botonesSesion = crear("div");
    botonesSesion.style.display = "flex";
    botonesSesion.style.gap = "8px";
    botonesSesion.style.flexWrap = "wrap";

    const botonCambiarPerfil = crear("button", "boton secundario", "Cambiar usuario");
    botonCambiarPerfil.type = "button";
    botonCambiarPerfil.addEventListener("click", function () {
        pantalla.usuarioActivo = null;
        pantalla.seleccion = null;
        pantalla.nuevaAdmision = false;
        pintarEstadoCadena();
        guardarEstadoVistaEnStorage();
        pintarLateral();
        pintarPrincipal();
    });

    agregar(botonesSesion, botonCambiarPerfil);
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
        if (pantalla.vistaHistorialCedula) {
            principal.appendChild(pintarHistorialCompletoPaciente(ficha));
        } else {
            pintarFicha(ficha);
        }
    } else if (pantalla.nuevaAdmision) {
        const cajaAdmision = crear("div");
        const barraVolver = crear("div", "tarjeta");
        const btnVolver = crear("button", "boton secundario", "Volver al resumen");
        btnVolver.type = "button";
        btnVolver.addEventListener("click", function () {
            pantalla.nuevaAdmision = false;
            guardarEstadoVistaEnStorage();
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
        guardarEstadoVistaEnStorage();
        pintarLateral();
        pintarPrincipal();
        return;
    }
    pantalla.seleccion = indice;
    guardarEstadoVistaEnStorage();
    pintarLateral();
    pintarPrincipal();
    window.scrollTo(0, 0);
}

function cargarUsuariosDesdeStorage() {
    try {
        const usuariosGuardados = localStorage.getItem("hc_usuarios");
        if (usuariosGuardados) {
            const parsed = JSON.parse(usuariosGuardados);
            if (Array.isArray(parsed) && parsed.length > 0) {
                pantalla.usuarios = parsed;
                return;
            }
        }
    } catch (e) {
        console.warn("No se pudieron cargar los usuarios guardados:", e);
    }
    pantalla.usuarios = USUARIOS_INICIALES.slice();
}

function guardarUsuariosEnStorage() {
    try {
        localStorage.setItem("hc_usuarios", JSON.stringify(pantalla.usuarios || []));
    } catch (e) {
        console.warn("No se pudieron guardar los usuarios:", e);
    }
}

function cargarDatosDesdeStorage() {
    try {
        const guardado = localStorage.getItem("hc_datos");
        if (!guardado) { return; }
        const parsed = JSON.parse(guardado);
        if (!parsed || typeof parsed !== "object") { return; }

        if (Array.isArray(parsed.cadena)) {
            DATOS.cadena = parsed.cadena;
        }
        if (Array.isArray(parsed.pacientes)) {
            DATOS.pacientes = parsed.pacientes;
        }
        if (parsed.fichas && typeof parsed.fichas === "object") {
            DATOS.fichas = parsed.fichas;
        }
        if (Array.isArray(parsed.danados)) {
            DATOS.danados = parsed.danados;
        }
    } catch (e) {
        console.warn("No se pudieron cargar los datos guardados:", e);
    }
}

function guardarDatosEnStorage() {
    try {
        const snapshot = {
            generado: DATOS.generado,
            cadena: DATOS.cadena || [],
            pacientes: DATOS.pacientes || [],
            fichas: DATOS.fichas || {},
            danados: DATOS.danados || [],
        };
        localStorage.setItem("hc_datos", JSON.stringify(snapshot));
    } catch (e) {
        console.warn("No se pudieron guardar los datos de la cadena:", e);
    }
}

function iniciar() {
    const principal = document.getElementById("principal");
    if (typeof DATOS === "undefined") {
        if (principal) {
            principal.appendChild(crear("div", "aviso alerta",
                "No se encontró datos.js. Ejecute primero «python3 main.py» para generarlo y recargue esta página."));
        }
        asegurarBotonCerrarSesionCabecera();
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

    // Al refrescar la página, siempre se exige iniciar sesión nuevamente
    try {
        localStorage.removeItem("hc_estado_vista");
    } catch (_e) {
        // Ignorar errores de almacenamiento
    }
    pantalla.usuarioActivo = null;
    pantalla.seleccion = null;
    pantalla.nuevaAdmision = false;
    pantalla.vistaHistorialCedula = null;

    cargarUsuariosDesdeStorage();
    cargarDatosDesdeStorage();
    pintarEstadoCadena();
    pintarLateral();
    pintarPrincipal();
}

function claveIdentidadPaciente(ficha) {
    if (!ficha) { return ""; }
    const a = ficha.admision || {};
    const ced = String(a.cedula || "").trim().toUpperCase().replace(/\s+/g, "");
    if (ced) { return "CED:" + ced; }
    if (ficha.historia_n) { return "HC:" + String(ficha.historia_n).trim().toUpperCase(); }
    const nom = sinTildes([a.apellidos || "", a.nombres || ""].join(" ").trim());
    return nom ? "NOM:" + nom : "";
}

function obtenerIngresosDePaciente(fichaBase) {
    const claveObjetivo = claveIdentidadPaciente(fichaBase);
    if (!claveObjetivo) { return fichaBase ? [fichaBase] : []; }

    const todas = Object.values(DATOS.fichas || {}).filter(function (f) {
        return f && perteneceAUsuarioActivo(f) && claveIdentidadPaciente(f) === claveObjetivo;
    });

    todas.sort(function (x, y) {
        const ix = Number(x.ingreso_n || x.indice || 0);
        const iy = Number(y.ingreso_n || y.indice || 0);
        if (ix !== iy) { return ix - iy; }
        return Number(x.indice || 0) - Number(y.indice || 0);
    });

    return todas;
}

function abrirHistorialCompletoPaciente(ficha) {
    if (!ficha) { return; }
    const clave = claveIdentidadPaciente(ficha);
    pantalla.vistaHistorialCedula = clave || null;
    pantalla.nuevaAdmision = false;
    guardarEstadoVistaEnStorage();
    pintarLateral();
    pintarPrincipal();
    window.scrollTo(0, 0);
}

function pintarHistorialCompletoPaciente(fichaReferencia) {
    const ingresos = obtenerIngresosDePaciente(fichaReferencia);
    const base = ingresos[0] || fichaReferencia;
    const a = (base && base.admision) || {};
    const nombreCompleto = [a.apellidos, a.nombres].filter(Boolean).join(", ") || "Paciente";
    const cedulaTexto = a.cedula || "Sin cédula";
    const historiaTexto = (base && base.historia_n) || "—";

    const contenedor = crear("section", "tarjeta");

    const cabecera = crear("div");
    cabecera.style.display = "flex";
    cabecera.style.justifyContent = "space-between";
    cabecera.style.alignItems = "flex-start";
    cabecera.style.gap = "12px";
    cabecera.style.flexWrap = "wrap";

    const infoTitulos = crear("div");
    infoTitulos.appendChild(crear("div", "etiqueta", "HISTORIAL COMPLETO DEL PACIENTE"));
    infoTitulos.appendChild(crear("h2", "", nombreCompleto));
    infoTitulos.appendChild(crear("p", "ayuda",
        "Historia N° " + historiaTexto + " · Cédula: " + cedulaTexto + " · Agrupado por cédula"));

    const btnVolver = crear("button", "boton secundario", "← Volver a la ficha");
    btnVolver.type = "button";
    btnVolver.addEventListener("click", function () {
        pantalla.vistaHistorialCedula = null;
        guardarEstadoVistaEnStorage();
        pintarLateral();
        pintarPrincipal();
        window.scrollTo(0, 0);
    });

    agregar(cabecera, infoTitulos, btnVolver);
    contenedor.appendChild(cabecera);

    contenedor.appendChild(crear("h3", "", "Ingresos del paciente (" + ingresos.length + ")"));

    if (ingresos.length === 0) {
        contenedor.appendChild(crear("div", "vacio", "No hay ingresos registrados para este paciente."));
        return contenedor;
    }

    const listaIngresos = crear("div");
    listaIngresos.style.display = "flex";
    listaIngresos.style.flexDirection = "column";
    listaIngresos.style.gap = "12px";
    listaIngresos.style.marginTop = "12px";

    for (const item of ingresos) {
        const adm = item.admision || {};
        const egr = item.egreso || null;
        const tarjetaIngreso = crear("div", "tarjeta");
        tarjetaIngreso.style.margin = "0";

        const filaTop = crear("div");
        filaTop.style.display = "flex";
        filaTop.style.justifyContent = "space-between";
        filaTop.style.alignItems = "center";
        filaTop.style.gap = "8px";
        filaTop.style.flexWrap = "wrap";

        const tituloIngreso = crear("strong", "",
            "Ingreso " + (item.ingreso_n || "—") + " · " + (adm.servicio || "Servicio no indicado"));
        const chipEstado = crear("span", "chip " + (item.estado === "Ingresado" ? "primario" : "neutro"),
            item.estado || "Registrado");

        agregar(filaTop, tituloIngreso, chipEstado);
        tarjetaIngreso.appendChild(filaTop);

        const meta = [
            "Bloque #" + item.indice,
            adm.fecha_admision ? "Admisión: " + fechaCorta(adm.fecha_admision) + (adm.hora_admision ? " " + adm.hora_admision : "") : "",
            egr && (egr.fecha_salida || egr.fecha_egreso) ? "Egreso: " + fechaCorta(egr.fecha_salida || egr.fecha_egreso) : "",
        ].filter(Boolean).join(" · ");

        tarjetaIngreso.appendChild(crear("p", "ayuda", meta));

        if (adm.motivo_admision) {
            tarjetaIngreso.appendChild(crear("p", "", "Motivo: " + adm.motivo_admision));
        }
        if (adm.diagnostico_admision) {
            tarjetaIngreso.appendChild(crear("p", "", "Diagnóstico de ingreso: " + adm.diagnostico_admision));
        }
        if (egr && (egr.diagnostico_final || egr.diagnostico_egreso || egr.tipo_salida || egr.condicion_egreso)) {
            const cond = egr.tipo_salida || egr.condicion_egreso || "";
            const diagFin = egr.diagnostico_final || egr.diagnostico_egreso || "";
            tarjetaIngreso.appendChild(crear("p", "",
                "Egreso: " + [cond, diagFin].filter(Boolean).join(" — ")));
        }

        const btnAbrirIngreso = crear("button", "boton secundario", "Abrir este ingreso");
        btnAbrirIngreso.type = "button";
        btnAbrirIngreso.style.marginTop = "8px";
        btnAbrirIngreso.addEventListener("click", function () {
            pantalla.vistaHistorialCedula = null;
            seleccionar(item.indice);
        });
        tarjetaIngreso.appendChild(btnAbrirIngreso);

        listaIngresos.appendChild(tarjetaIngreso);
    }

    contenedor.appendChild(listaIngresos);
    return contenedor;
}

function guardarEstadoVistaEnStorage() {
    try {
        const u = pantalla.usuarioActivo;
        const estado = {
            usuarioId: u ? (u.id || u.usuario || u.nombre || null) : null,
            usuarioNombre: u ? (u.nombre || null) : null,
            seleccion: pantalla.seleccion,
            nuevaAdmision: Boolean(pantalla.nuevaAdmision),
            vistaHistorialCedula: pantalla.vistaHistorialCedula || null,
        };
        localStorage.setItem("hc_estado_vista", JSON.stringify(estado));
    } catch (e) {
        console.warn("No se pudo guardar el estado de la vista:", e);
    }
}

function cargarEstadoVistaDesdeStorage() {
    try {
        const guardado = localStorage.getItem("hc_estado_vista");
        if (!guardado) { return; }
        const parsed = JSON.parse(guardado);
        if (!parsed || typeof parsed !== "object") { return; }

        const claveUsuario = parsed.usuarioId || parsed.usuarioNombre;
        if (claveUsuario) {
            const encontrado = (pantalla.usuarios || []).find(function (u) {
                return (
                    (u.id && u.id === claveUsuario) ||
                    (u.usuario && u.usuario === claveUsuario) ||
                    (u.nombre && u.nombre === claveUsuario)
                );
            });
            if (encontrado) {
                pantalla.usuarioActivo = encontrado;
            }
        }

        if (pantalla.usuarioActivo) {
            if (typeof parsed.seleccion === "number" && parsed.seleccion >= 0) {
                pantalla.seleccion = parsed.seleccion;
            } else {
                pantalla.seleccion = null;
            }
            pantalla.nuevaAdmision = Boolean(parsed.nuevaAdmision) && pantalla.seleccion === null;
            pantalla.vistaHistorialCedula = pantalla.seleccion !== null && parsed.vistaHistorialCedula
                ? String(parsed.vistaHistorialCedula)
                : null;
        } else {
            pantalla.seleccion = null;
            pantalla.nuevaAdmision = false;
            pantalla.vistaHistorialCedula = null;
        }
    } catch (e) {
        console.warn("No se pudo restaurar el estado de la vista:", e);
    }
}

iniciar();
 
/*
 * usuarios.js - Usuarios, permisos por doctor responsable y vista de acceso.
 */

const USUARIOS_INICIALES = [
    {
        id: "usr-1",
        nombre: "Jonh",
        usuario: "jonh",
        rol: "Médico",
        servicio: "Medicina Interna",
        doctor_responsable: "",
        // Hash SHA-256 de "1234"
        passwordHash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4",
    },
    {
        id: "usr-2",
        nombre: "Dra. Ana Pérez",
        usuario: "aperez",
        rol: "Médico",
        servicio: "Emergencia",
        doctor_responsable: "",
        // Hash SHA-256 de "1234"
        passwordHash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4",
    },
    {
        id: "usr-3",
        nombre: "Enf. Carlos Ruiz",
        usuario: "cruiz",
        rol: "Enfermería",
        servicio: "Medicina Interna",
        doctor_responsable: "Jonh",
        // Hash SHA-256 de "1234"
        passwordHash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4",
    },
];

const CLAVES_DEBILES = new Set([
    "1234",
    "123456",
    "12345678",
    "123456789",
    "password",
    "admin",
    "qwerty",
    "abc123",
    "usuario",
]);

function validarPasswordSegura(clave, usuario, nombre) {
    const faltantes = [];
    if (!clave || clave.length < 8) {
        faltantes.push("al menos 8 caracteres");
    }
    if (!/[A-Z]/.test(clave || "")) {
        faltantes.push("una mayúscula");
    }
    if (!/[a-z]/.test(clave || "")) {
        faltantes.push("una minúscula");
    }
    if (!/[0-9]/.test(clave || "")) {
        faltantes.push("un número");
    }
    if (!/[^A-Za-z0-9]/.test(clave || "")) {
        faltantes.push("un carácter especial");
    }

    if (faltantes.length > 0) {
        return "La contraseña debe incluir: " + faltantes.join(", ") + ".";
    }

    const minuscula = clave.toLowerCase();
    if (CLAVES_DEBILES.has(minuscula)) {
        return "Elija una contraseña menos común; esa es demasiado predecible.";
    }
    if (usuario && minuscula === String(usuario).toLowerCase()) {
        return "La contraseña no puede ser igual al usuario.";
    }
    if (nombre && String(nombre).trim().length >= 3 && minuscula === String(nombre).trim().toLowerCase()) {
        return "La contraseña no puede ser igual al nombre.";
    }

    return "";
}

function etiquetaUsuarioActivo() {
    if (!pantalla.usuarioActivo) { return "Operador Web"; }
    return pantalla.usuarioActivo.nombre + " (" + pantalla.usuarioActivo.rol + ")";
}

function operadoresPermitidosParaUsuario(usuario) {
    if (!usuario) { return []; }
    const permitidos = new Set([
        sinTildes(usuario.nombre),
        sinTildes(usuario.usuario),
        sinTildes(usuario.nombre + " (" + usuario.rol + ")"),
    ]);

    const responsables = [];
    if (usuario.rol === "Médico") {
        responsables.push(sinTildes(usuario.nombre), sinTildes(usuario.usuario));
    } else if (usuario.doctor_responsable) {
        responsables.push(sinTildes(usuario.doctor_responsable));
    }

    for (const resp of responsables) {
        if (!resp) { continue; }
        permitidos.add(resp);
        for (const u of pantalla.usuarios || []) {
            const esElResponsable =
                sinTildes(u.nombre) === resp || sinTildes(u.usuario) === resp;
            const esAsistenteDelResponsable =
                u.doctor_responsable && sinTildes(u.doctor_responsable) === resp;

            if (esElResponsable || esAsistenteDelResponsable) {
                permitidos.add(sinTildes(u.nombre));
                permitidos.add(sinTildes(u.usuario));
                permitidos.add(sinTildes(u.nombre + " (" + u.rol + ")"));
            }
        }
    }

    return Array.from(permitidos).filter(Boolean);
}

function perteneceAUsuarioActivo(ficha) {
    if (!pantalla.usuarioActivo || !ficha) { return false; }
    const nombresPosibles = operadoresPermitidosParaUsuario(pantalla.usuarioActivo);

    const coincideOperador = function (opTexto) {
        const limpio = sinTildes(opTexto || "");
        return limpio && nombresPosibles.some(function (n) {
            return limpio.includes(n) || n.includes(limpio);
        });
    };

    const admBloque = ficha.bloque_admision || {};
    if (coincideOperador(admBloque.operador)) { return true; }

    const egrBloque = ficha.bloque_egreso || {};
    if (coincideOperador(egrBloque.operador)) { return true; }

    const eventos = (ficha.correcciones || []).concat(ficha.notas || []);
    return eventos.some(function (ev) { return coincideOperador(ev.operador); });
}

function entrarConUsuario(usuarioObj) {
    pantalla.usuarioActivo = usuarioObj;
    pantalla.seleccion = null;
    pantalla.errorLogin = "";
    pantalla.avisoLogin = "";
    pintarEstadoCadena();
    pintarLateral();
    pintarPrincipal();
}

function crearCampoPassword(etiquetaTexto, placeholder) {
    const grupo = crear("div", "campo");
    grupo.style.display = "flex";
    grupo.style.flexDirection = "column";
    grupo.style.justifyContent = "flex-end";

    const etiqueta = crear("label", "etiqueta", etiquetaTexto);
    etiqueta.style.lineHeight = "1.2";
    etiqueta.style.marginBottom = "5px";

    const fila = crear("div");
    fila.style.display = "flex";
    fila.style.gap = "6px";
    fila.style.alignItems = "stretch";

    const entrada = crear("input");
    entrada.type = "password";
    entrada.placeholder = placeholder || "••••••••";
    entrada.autocomplete = "current-password";
    entrada.style.flex = "1 1 auto";
    entrada.style.minWidth = "0";
    entrada.style.padding = "8px 10px";
    entrada.style.border = "1px solid #D9E2EC";
    entrada.style.borderRadius = "6px";
    entrada.style.background = "#FFFFFF";
    entrada.style.boxSizing = "border-box";

    const botonToggle = crear("button", "boton secundario", "Ver");
    botonToggle.type = "button";
    botonToggle.style.padding = "8px 10px";
    botonToggle.style.fontSize = "12px";
    botonToggle.style.whiteSpace = "nowrap";

    botonToggle.addEventListener("click", function () {
        const esOculta = entrada.type === "password";
        entrada.type = esOculta ? "text" : "password";
        botonToggle.textContent = esOculta ? "Ocultar" : "Ver";
    });

    agregar(fila, entrada, botonToggle);
    agregar(grupo, etiqueta, fila);
    return { grupo, entrada, botonToggle };
}

function pintarLoginPrevio() {
    const tarjeta = crear("section", "tarjeta");
    tarjeta.style.maxWidth = "640px";
    tarjeta.style.margin = "20px auto";

    tarjeta.appendChild(crear("h2", "", "Acceso de usuarios"));
    tarjeta.appendChild(crear("p", "ayuda",
        "Inicie sesión con un usuario existente y su contraseña, o cree uno nuevo. Si es Enfermería, puede elegir el doctor responsable desde la lista."));

    const seccionExistente = crear("div");
    seccionExistente.style.marginBottom = "18px";
    seccionExistente.appendChild(crear("h3", "", "1. Ingresar con usuario existente"));

    const selectorUsuario = crear("select");
    selectorUsuario.style.width = "100%";
    selectorUsuario.style.marginTop = "6px";
    selectorUsuario.style.marginBottom = "10px";
    selectorUsuario.style.padding = "8px 10px";
    selectorUsuario.style.border = "1px solid #D9E2EC";
    selectorUsuario.style.borderRadius = "6px";

    pantalla.usuarios.forEach(function (u, idx) {
        const extraDoc = u.doctor_responsable ? " · Asiste a: " + u.doctor_responsable : "";
        const opt = crear("option", "", u.nombre + " (@" + u.usuario + ") · " + u.rol + " · " + u.servicio + extraDoc);
        opt.value = String(idx);
        selectorUsuario.appendChild(opt);
    });

    const cClaveLogin = crearCampoPassword("Contraseña", "Ingrese su contraseña");
    cClaveLogin.grupo.style.marginBottom = "10px";

    const aviso = crear("p", "ayuda");
    if (pantalla.errorLogin) { aviso.textContent = pantalla.errorLogin; }
    else if (pantalla.avisoLogin) { aviso.textContent = pantalla.avisoLogin; }

    const filaBotonesExistente = crear("div");
    filaBotonesExistente.style.display = "flex";
    filaBotonesExistente.style.gap = "8px";
    filaBotonesExistente.style.flexWrap = "wrap";

    const btnIngresar = crear("button", "boton", "Iniciar sesión");
    btnIngresar.type = "button";
    btnIngresar.addEventListener("click", async function () {
        const elegido = pantalla.usuarios[Number(selectorUsuario.value)];
        const claveIngresada = cClaveLogin.entrada.value;
        if (!elegido) { return; }

        if (!claveIngresada) {
            pantalla.errorLogin = "Debe ingresar la contraseña del usuario.";
            aviso.textContent = pantalla.errorLogin;
            cClaveLogin.entrada.focus();
            return;
        }

        const hashIngresado = await calcularSha256Hex(claveIngresada);
        if (!elegido.passwordHash || hashIngresado !== elegido.passwordHash) {
            pantalla.errorLogin = "Contraseña incorrecta para " + elegido.nombre + ".";
            aviso.textContent = pantalla.errorLogin;
            cClaveLogin.entrada.value = "";
            cClaveLogin.entrada.focus();
            return;
        }

        entrarConUsuario(elegido);
    });

    cClaveLogin.entrada.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
            ev.preventDefault();
            btnIngresar.click();
        }
    });

    const btnDescargarUsuarios = crear("button", "boton secundario", "Guardar JSON usuarios");
    btnDescargarUsuarios.type = "button";
    btnDescargarUsuarios.addEventListener("click", exportarJsonUsuarios);

    agregar(filaBotonesExistente, btnIngresar, btnDescargarUsuarios);
    agregar(seccionExistente, selectorUsuario, cClaveLogin.grupo, filaBotonesExistente);

    const seccionNuevo = crear("div");
    seccionNuevo.style.borderTop = "1px solid #E4E7EB";
    seccionNuevo.style.paddingTop = "14px";
    seccionNuevo.appendChild(crear("h3", "", "2. Crear un nuevo usuario"));
    seccionNuevo.appendChild(crear("p", "ayuda",
        "Requisitos de contraseña: mínimo 8 caracteres, una mayúscula, una minúscula y un número."));

    const rejilla = crear("div", "campos");
    rejilla.style.alignItems = "end";
    const cNombre = crearCampoInput("Nombre completo", "Ej. Enf. Marta López", "");
    const cUsuario = crearCampoInput("Usuario / código", "Ej. mlopez", "");
    const cClaveNueva = crearCampoPassword("Contraseña segura", "Ej. Salud2026");
    cClaveNueva.entrada.autocomplete = "new-password";
    const cServicio = crearCampoInput("Servicio asignado", "Ej. Medicina Interna", "Medicina Interna");

    const grupoRol = crear("div", "campo");
    grupoRol.style.display = "flex";
    grupoRol.style.flexDirection = "column";
    grupoRol.style.justifyContent = "flex-end";
    const etiquetaRol = crear("label", "etiqueta", "Perfil / Rol");
    etiquetaRol.style.lineHeight = "1.2";
    etiquetaRol.style.marginBottom = "5px";
    const selectorRol = crear("select");
    selectorRol.style.width = "100%";
    selectorRol.style.padding = "8px 10px";
    selectorRol.style.border = "1px solid #D9E2EC";
    selectorRol.style.borderRadius = "6px";
    selectorRol.style.background = "#FFFFFF";
    selectorRol.style.boxSizing = "border-box";
    for (const rol of ["Médico", "Enfermería", "Admisión", "Auditoría"]) {
        const opt = crear("option", "", rol);
        opt.value = rol;
        selectorRol.appendChild(opt);
    }
    agregar(grupoRol, etiquetaRol, selectorRol);

    const grupoDoctorResp = crear("div", "campo");
    grupoDoctorResp.style.display = "flex";
    grupoDoctorResp.style.flexDirection = "column";
    grupoDoctorResp.style.justifyContent = "flex-end";
    const etiquetaDoctorResp = crear("label", "etiqueta", "Doctor responsable");
    etiquetaDoctorResp.style.lineHeight = "1.2";
    etiquetaDoctorResp.style.marginBottom = "5px";
    const selectorDoctorResp = crear("select");
    selectorDoctorResp.style.width = "100%";
    selectorDoctorResp.style.padding = "8px 10px";
    selectorDoctorResp.style.border = "1px solid #D9E2EC";
    selectorDoctorResp.style.borderRadius = "6px";
    selectorDoctorResp.style.background = "#FFFFFF";
    selectorDoctorResp.style.boxSizing = "border-box";

    const optSinAsignar = crear("option", "", "— Sin asignar —");
    optSinAsignar.value = "";
    selectorDoctorResp.appendChild(optSinAsignar);

    for (const u of pantalla.usuarios || []) {
        if (u.rol === "Médico") {
            const optDoc = crear("option", "", u.nombre + " (" + u.servicio + ")");
            optDoc.value = u.nombre;
            selectorDoctorResp.appendChild(optDoc);
        }
    }
    if (pantalla.usuarios.some(function (u) { return u.rol === "Médico" && u.nombre === "Jonh"; })) {
        selectorDoctorResp.value = "Jonh";
    }

    const actualizarEstadoDoctorResp = function () {
        const esEnfermeria = selectorRol.value === "Enfermería";
        selectorDoctorResp.disabled = !esEnfermeria;
        if (!esEnfermeria) {
            selectorDoctorResp.value = "";
        } else if (!selectorDoctorResp.value && pantalla.usuarios.some(function (u) { return u.rol === "Médico"; })) {
            const primerDoc = pantalla.usuarios.find(function (u) { return u.rol === "Médico"; });
            if (primerDoc) { selectorDoctorResp.value = primerDoc.nombre; }
        }
    };
    selectorRol.addEventListener("change", actualizarEstadoDoctorResp);
    actualizarEstadoDoctorResp();

    agregar(grupoDoctorResp, etiquetaDoctorResp, selectorDoctorResp);

    agregar(rejilla, cNombre.grupo, cUsuario.grupo, cClaveNueva.grupo, grupoRol, cServicio.grupo, grupoDoctorResp);

    const btnCrearEntrar = crear("button", "boton", "Crear usuario y entrar");
    btnCrearEntrar.type = "button";
    btnCrearEntrar.style.marginTop = "10px";

    btnCrearEntrar.addEventListener("click", async function () {
        const nombre = cNombre.entrada.value.trim().replace(/\s+/g, " ");
        const baseUsuario = cUsuario.entrada.value.trim().toLowerCase().replace(/\s+/g, "");
        const claveNueva = cClaveNueva.entrada.value;
        const servicio = cServicio.entrada.value.trim() || "Medicina Interna";
        const rolElegido = selectorRol.value;
        const docResp = rolElegido === "Enfermería" ? selectorDoctorResp.value : "";

        if (nombre.length < 3) {
            pantalla.errorLogin = "Escriba al menos 3 caracteres para el nombre del usuario.";
            aviso.textContent = pantalla.errorLogin;
            return;
        }

        const usuarioFinal = baseUsuario || sinTildes(nombre).replace(/[^a-z0-9]/g, "").slice(0, 12) || "usuario";
        const errorClave = validarPasswordSegura(claveNueva, usuarioFinal, nombre);
        if (errorClave) {
            pantalla.errorLogin = errorClave;
            aviso.textContent = pantalla.errorLogin;
            cClaveNueva.entrada.focus();
            return;
        }

        const passwordHash = await calcularSha256Hex(claveNueva);
        const nuevoUsuario = {
            id: "usr-" + (pantalla.usuarios.length + 1) + "-" + Date.now(),
            nombre: nombre,
            usuario: usuarioFinal,
            rol: rolElegido,
            servicio: servicio,
            doctor_responsable: docResp,
            passwordHash: passwordHash,
            creado_en: ahoraTexto(),
        };
        pantalla.usuarios.push(nuevoUsuario);
        pantalla.avisoLogin = "Usuario creado: " + nombre + ". Puede guardar usuarios_historial.json cuando desee.";
        entrarConUsuario(nuevoUsuario);
    });

    agregar(seccionNuevo, rejilla, btnCrearEntrar, aviso);
    return agregar(tarjeta, seccionExistente, seccionNuevo);
}
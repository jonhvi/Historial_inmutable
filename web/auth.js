const CLAVE_USUARIOS = "hci_usuarios_locales_v1";
const CLAVE_SESION = "hci_sesion_activa_v1";
const CLAVE_ROL_SESION = "hci_rol_sesion_v1";

function obtenerUsuarios() {
  try {
    const raw = localStorage.getItem(CLAVE_USUARIOS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function guardarUsuarios(lista) {
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(lista));
}

function obtenerUsuarioActivo() {
  return localStorage.getItem(CLAVE_SESION) || "";
}

function obtenerRolUsuarioActivo() {
  const rolGuardado = (localStorage.getItem(CLAVE_ROL_SESION) || "").trim();
  if (rolGuardado) return rolGuardado;

  const usuarioActivo = obtenerUsuarioActivo().trim().toLowerCase();
  if (!usuarioActivo) return "Doctor/a";

  const encontrado = obtenerUsuarios().find(
    (u) => (u.usuario || "").trim().toLowerCase() === usuarioActivo
  );
  return (encontrado?.rol || "").trim() || "Doctor/a";
}

function establecerUsuarioActivo(usuario, rol = "") {
  if (usuario) {
    localStorage.setItem(CLAVE_SESION, usuario);
    if (rol) {
      localStorage.setItem(CLAVE_ROL_SESION, rol);
    }
  } else {
    localStorage.removeItem(CLAVE_SESION);
    localStorage.removeItem(CLAVE_ROL_SESION);
  }
}

async function hashTextoSHA256(texto) {
  const datos = new TextEncoder().encode(texto);
  const buffer = await crypto.subtle.digest("SHA-256", datos);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function mostrarMensajeAcceso(texto, esError = false) {
  const el = document.getElementById("mensaje-acceso");
  if (!el) return;
  el.textContent = texto;
  el.style.color = esError ? "#842029" : "#0f5132";
}

function actualizarVistaSesion() {
  const pantallaAcceso = document.getElementById("pantalla-acceso");
  const appPrivada = document.getElementById("app-privada");
  const grupoSesionHeader = document.getElementById("grupo-sesion-header");
  const etiquetaUsuario = document.getElementById("usuario-activo");
  const usuario = obtenerUsuarioActivo();
  const rol = obtenerRolUsuarioActivo();

  if (usuario) {
    if (pantallaAcceso) pantallaAcceso.style.display = "none";
    if (appPrivada) appPrivada.style.display = "flex";
    if (grupoSesionHeader) grupoSesionHeader.style.display = "flex";
    if (etiquetaUsuario) etiquetaUsuario.textContent = `${rol}: ${usuario}`;
    if (typeof iniciarAppClinica === "function") {
      iniciarAppClinica();
    }
  } else {
    if (pantallaAcceso) pantallaAcceso.style.display = "block";
    if (appPrivada) appPrivada.style.display = "none";
    if (grupoSesionHeader) grupoSesionHeader.style.display = "none";
    if (etiquetaUsuario) etiquetaUsuario.textContent = "";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const btnRegistrar = document.getElementById("boton-registrar");
  const btnLogin = document.getElementById("boton-login");
  const btnLogout = document.getElementById("boton-logout");

  if (btnRegistrar) {
    btnRegistrar.addEventListener("click", async () => {
      const usuario = (document.getElementById("reg-usuario")?.value || "").trim();
      const rol = (document.getElementById("reg-rol")?.value || "Doctor/a").trim();
      const clave = document.getElementById("reg-clave")?.value || "";

      if (!usuario || !clave) {
        mostrarMensajeAcceso("Complete usuario y clave para registrarse.", true);
        return;
      }

      const usuarios = obtenerUsuarios();
      const existe = usuarios.some((u) => u.usuario.toLowerCase() === usuario.toLowerCase());
      if (existe) {
        mostrarMensajeAcceso("Ese nombre de usuario ya existe en este navegador.", true);
        return;
      }

      const claveHash = await hashTextoSHA256(clave);
      usuarios.push({
        usuario,
        rol,
        claveHash,
        creadoEn: new Date().toISOString()
      });
      guardarUsuarios(usuarios);

      document.getElementById("reg-usuario").value = "";
      document.getElementById("reg-clave").value = "";
      mostrarMensajeAcceso(`Usuario "${usuario}" (${rol}) registrado localmente.`);
    });
  }

  if (btnLogin) {
    btnLogin.addEventListener("click", async () => {
      const usuario = (document.getElementById("login-usuario")?.value || "").trim();
      const clave = document.getElementById("login-clave")?.value || "";

      if (!usuario || !clave) {
        mostrarMensajeAcceso("Ingrese usuario y clave.", true);
        return;
      }

      const usuarios = obtenerUsuarios();
      const claveHash = await hashTextoSHA256(clave);
      const encontrado = usuarios.find(
        (u) => u.usuario.toLowerCase() === usuario.toLowerCase() && u.claveHash === claveHash
      );

      if (!encontrado) {
        mostrarMensajeAcceso("Credenciales inválidas.", true);
        return;
      }

      if (typeof limpiarVistaHistoriaClinica === "function") {
        limpiarVistaHistoriaClinica();
      }
      const rolEncontrado = (encontrado.rol || "").trim() || "Doctor/a";
      establecerUsuarioActivo(encontrado.usuario, rolEncontrado);
      document.getElementById("login-usuario").value = "";
      document.getElementById("login-clave").value = "";
      mostrarMensajeAcceso("");
      actualizarVistaSesion();
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener("click", () => {
      if (typeof limpiarVistaHistoriaClinica === "function") {
        limpiarVistaHistoriaClinica();
      }
      establecerUsuarioActivo("");
      actualizarVistaSesion();
    });
  }

  actualizarVistaSesion();
});
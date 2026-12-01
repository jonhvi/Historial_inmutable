const seccionAcceso = document.getElementById("pantalla-acceso");
const appPrivada = document.getElementById("app-privada");
const mensajeAcceso = document.getElementById("mensaje-acceso");
const usuarioActivo = document.getElementById("usuario-activo");

function mostrarSistema(nombreUsuario) {
    seccionAcceso.style.display = "none";
    appPrivada.style.display = "block";
    usuarioActivo.textContent = "Sesión iniciada como: " + nombreUsuario;
}

function mostrarAcceso(textoAviso = "") {
    appPrivada.style.display = "none";
    seccionAcceso.style.display = "block";
    mensajeAcceso.textContent = textoAviso;
}

document.getElementById("boton-registrar").addEventListener("click", () => {
    const usuario = document.getElementById("reg-usuario").value.trim();
    const clave = document.getElementById("reg-clave").value;

    if (!usuario || !clave) {
        mensajeAcceso.textContent = "Escribe un usuario y una contraseña para registrarte.";
        return;
    }

    localStorage.setItem("hcm_usuario", usuario);
    localStorage.setItem("hcm_clave", clave);
    mensajeAcceso.textContent = "Usuario registrado. Ahora puedes iniciar sesión.";
});

document.getElementById("boton-login").addEventListener("click", () => {
    const usuario = document.getElementById("login-usuario").value.trim();
    const clave = document.getElementById("login-clave").value;
    const usuarioGuardado = localStorage.getItem("hcm_usuario");
    const claveGuardada = localStorage.getItem("hcm_clave");

    if (!usuarioGuardado) {
        mensajeAcceso.textContent = "No hay ningún usuario registrado todavía.";
        return;
    }

    if (usuario === usuarioGuardado && clave === claveGuardada) {
        localStorage.setItem("hcm_sesion_activa", usuario);
        mensajeAcceso.textContent = "";
        mostrarSistema(usuario);
    } else {
        mensajeAcceso.textContent = "Usuario o contraseña incorrectos.";
    }
});

document.getElementById("boton-logout").addEventListener("click", () => {
    localStorage.removeItem("hcm_sesion_activa");
    mostrarAcceso("Sesión cerrada.");
});

const sesionPrevia = localStorage.getItem("hcm_sesion_activa");
if (sesionPrevia) {
    mostrarSistema(sesionPrevia);
}
// js/main.js (Versión "Inteligente" y a prueba de errores)

// --- 1. IMPORTACIÓN DE DATOS ---
import { productos } from "./data.js";

// --- 2. SELECTORES GLOBALES Y ESTADO DEL CARRITO ---
const contadorElemento = document.getElementById("carrito-contador");

// --- NUEVA LÓGICA DEL CARRITO (A prueba de "undefined") ---
// Esto detecta y limpia el localStorage si está "envenenado".
let carrito;
const carritoGuardado = localStorage.getItem("carrito");

if (carritoGuardado) {
    try {
        const parsedCarrito = JSON.parse(carritoGuardado);
        // Verificamos si el dato guardado es realmente un array
        if (Array.isArray(parsedCarrito)) {
            carrito = parsedCarrito;
        } else {
            // El dato no es un array, así que lo borramos y empezamos de cero
            carrito = [];
            localStorage.setItem("carrito", JSON.stringify(carrito));
        }
    } catch (e) {
        // El JSON estaba corrupto, empezamos de cero
        carrito = [];
        localStorage.setItem("carrito", JSON.stringify(carrito));
    }
} else {
    // No había nada guardado, empezamos de cero
    carrito = [];
}
// --- FIN DE LA NUEVA LÓGICA DEL CARRITO ---

// --- 3. FUNCIONES PRINCIPALES (Reutilizables) ---

function simularFetchDeProductos() {
    return new Promise((resolve) => {
        setTimeout(() => {
            // --- NUEVA LÓGICA DE IMÁGENES (A prueba de 404) ---
            // "Limpiamos" los datos antes de usarlos.
            const productosCorregidos = productos.map((producto) => {
                // Verificamos si la ruta ya tiene "images/". Si no, la agregamos.
                if (producto.imagen && !producto.imagen.startsWith("images/")) {
                    return {
                        ...producto,
                        imagen: `images/${producto.imagen}`, // Agrega el prefijo que falta
                    };
                }
                // Si ya lo tiene, o no tiene imagen, lo devuelve como está
                return producto;
            });
            // --- FIN DE LA NUEVA LÓGICA DE IMÁGENES ---

            resolve(productosCorregidos);
        }, 500);
    });
}

function actualizarContadorCarrito() {
    if (contadorElemento) {
        contadorElemento.innerText = carrito.length;
    }
}

function renderizarProductos(lista, contenedor) {
    contenedor.innerHTML = '';
    if (lista.length === 0) {
        contenedor.innerHTML = '<p>No se encontraron productos.</p>';
        return;
    }
    lista.forEach(producto => {

        // --- INICIO DE LA CORRECCIÓN ---
        // Esta lógica comprueba si la ruta ya tiene "images/"
        // Si no lo tiene, se lo agrega. Esto fuerza la ruta correcta.
        let rutaImagenCorrecta = producto.imagen;
        if (producto.imagen && !producto.imagen.startsWith('images/')) {
            rutaImagenCorrecta = `images/${producto.imagen}`;
        }
        // --- FIN DE LA CORRECCIÓN ---

        const tarjetaProducto = `
        <div class="producto-tarjeta">
            <a href="producto.html?id=${producto.id}">
            <img src="${rutaImagenCorrecta}" alt="${producto.nombre}">
            <h3>${producto.nombre}</h3>
            <p class="precio-tarjeta">$${producto.precio}</p> 
            </a>
            <button class="btn-agregar" data-id="${producto.id}">
            Añadir al Carrito
            </button>
        </div>
        `;
        contenedor.innerHTML += tarjetaProducto;
    });
    activarBotonesCarrito();
}

function activarBotonesCarrito() {
    const botones = document.querySelectorAll(".btn-agregar");
    botones.forEach((boton) => {
        boton.addEventListener("click", handleAgregarCarrito);
    });
}

function handleAgregarCarrito(evento) {
    const productoId = evento.target.dataset.id;
    carrito.push(productoId);
    localStorage.setItem("carrito", JSON.stringify(carrito));
    actualizarContadorCarrito();
}

// --- 4. LÓGICA ESPECÍFICA POR PÁGINA ---

async function initIndexPage() {
    const contenedor = document.getElementById("destacados-container");
    if (!contenedor) return;

    contenedor.innerHTML = "<p>Cargando destacados...</p>";
    const todosLosProductos = await simularFetchDeProductos();
    const destacados = todosLosProductos.slice(0, 3);
    renderizarProductos(destacados, contenedor);
}

async function initCatalogoPage() {
    const contenedor = document.getElementById("todos-los-productos-container");
    if (!contenedor) return;

    contenedor.innerHTML = "<p>Cargando catálogo completo...</p>";
    const todosLosProductos = await simularFetchDeProductos();
    renderizarProductos(todosLosProductos, contenedor);

    const searchForm = document.querySelector(".search-bar");
    searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const termino = searchForm.querySelector("input").value.toLowerCase();
        const filtrados = todosLosProductos.filter((p) =>
            p.nombre.toLowerCase().includes(termino)
        );
        renderizarProductos(filtrados, contenedor);
    });
}

async function initDetailPage() {
    const contenedor = document.getElementById("product-detail-container");
    if (!contenedor) return;

    contenedor.innerHTML = "<p>Cargando producto...</p>";
    const urlParams = new URLSearchParams(window.location.search);
    const productoId = urlParams.get("id");

    if (!productoId) {
        contenedor.innerHTML = "<p>Error: Producto no encontrado.</p>";
        return;
    }

    const todosLosProductos = await simularFetchDeProductos();
    const producto = todosLosProductos.find((p) => p.id == productoId);

    if (!producto) {
        contenedor.innerHTML = "<p>Error: Producto no encontrado.</p>";
        return;
    }

    document.title = `${producto.nombre} - Mueblería Jota`;
    contenedor.innerHTML = `
    <div class="detalle-layout">
        <img src="${producto.imagen}" alt="${producto.nombre}" class="detalle-imagen">
        <div class="detalle-info">
        <h1>${producto.nombre}</h1>
        <p class="precio">$${producto.precio}</p>
        <p class="descripcion">
        Esta es una descripción detallada de ${producto.nombre}. 
        Hecho con las mejores maderas y un diseño artesanal 
        que combina tradición y modernidad.
        </p>
        <button class="hero-btn btn-agregar" data-id="${producto.id}">
        Añadir al Carrito
        </button>
        </div>
    </div>
    `;
    activarBotonesCarrito();
}

function initContactoPage() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const mensajeExito = document.getElementById("mensaje-exito");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nombre = document.getElementById("nombre").value;
        const email = document.getElementById("email").value;
        const mensaje = document.getElementById("mensaje").value;

        if (nombre.trim() === "" || email.trim() === "" || mensaje.trim() === "") {
            mensajeExito.innerText = "Por favor, completa todos los campos.";
            mensajeExito.style.color = "red";
            return;
        }

        mensajeExito.innerText =
            "¡Gracias por tu mensaje! Te responderemos pronto.";
        mensajeExito.style.color = "green";
        form.reset();
    });
}

// --- 5. INICIALIZADOR DE LA APLICACIÓN ---
function initApp() {
    actualizarContadorCarrito();
    initIndexPage();
    initCatalogoPage();
    initDetailPage();
    initContactoPage();
}

// Arrancamos la aplicación
initApp();

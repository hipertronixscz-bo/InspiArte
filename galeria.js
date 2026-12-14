document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMERO = "59162699386";
  const RAW_BASE_URL = "https://raw.githubusercontent.com/hipertronixscz-bo/InspiArte/main/";
  const URL_JSON = "./galeria.json";

  const galleryGrid = document.querySelector(".gallery-grid");
  const filterButtons = document.querySelectorAll(".filter-btn");

  if (!galleryGrid) return;

  let filtroActivo = "all";

  function normalizarTexto(texto = "") {
    return texto
      .toString()
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function obtenerCategorias(item) {
    const origen = item.categorias ?? item.categoria ?? ["montajes"];

    if (Array.isArray(origen)) {
      return origen
        .map((c) => normalizarTexto(c).replace(/\s+/g, "-"))
        .filter(Boolean);
    }

    const limpio = normalizarTexto(origen).replace(/baby\s+shower/g, "baby-shower");
    return limpio
      .split(/[\s,]+/)
      .map((c) => c.trim())
      .filter(Boolean);
  }

  function construirUrlImagenPublica(rutaImagen = "") {
    if (/^https?:\/\//i.test(rutaImagen)) {
      return rutaImagen;
    }
    return RAW_BASE_URL + rutaImagen.replace(/^\.?\//, "");
  }

  function crearTarjeta(item) {
    const categorias = obtenerCategorias(item);

    const figure = document.createElement("figure");
    figure.className = "gallery-item";
    figure.dataset.category = categorias.join(" ");

    const img = document.createElement("img");
    img.src = item.imagen;
    img.alt = item.alt || item.titulo || "Decoración de InSPiArte";
    img.loading = "lazy";

    const figcaption = document.createElement("figcaption");
    figcaption.appendChild(document.createTextNode(item.titulo || "Propuesta personalizada"));

    const imagenUrl = construirUrlImagenPublica(item.imagen);
    const mensaje =
      item.mensaje_whatsapp ||
      `Hola InSPiArte, me interesa esta decoración: ${item.titulo}. Imagen: ${imagenUrl}`;

    const link = document.createElement("a");
    link.className = "gallery-consult";
    link.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Consultar";

    figcaption.appendChild(link);
    figure.appendChild(img);
    figure.appendChild(figcaption);

    return figure;
  }

  function aplicarFiltro(filtro) {
    filtroActivo = filtro;
    const items = galleryGrid.querySelectorAll(".gallery-item");
    items.forEach((item) => {
      const categorias = (item.dataset.category || "").split(" ");
      item.hidden = !(filtro === "all" || categorias.includes(filtro));
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      button.classList.add("active");
      aplicarFiltro(button.dataset.filter || "all");
    });
  });

  async function cargarGaleria() {
    try {
      const respuesta = await fetch(`${URL_JSON}?v=${Date.now()}`, {
        cache: "no-store",
      });

      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }

      const propuestas = await respuesta.json();
      galleryGrid.innerHTML = "";

      const fragmento = document.createDocumentFragment();
      propuestas.forEach((item) => {
        fragmento.appendChild(crearTarjeta(item));
      });

      galleryGrid.appendChild(fragmento);
      aplicarFiltro(filtroActivo);
    } catch (error) {
      console.error("No se pudo cargar galeria.json:", error);
      galleryGrid.innerHTML =
        "<p>No se pudieron cargar las propuestas en este momento.</p>";
    }
  }

  cargarGaleria();
});

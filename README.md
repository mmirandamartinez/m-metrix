# M-METRIX — Auditoría SEO Avanzada en Tiempo Real

<div align="center">

![M-METRIX Extension](icons/icon128.png)

**Extensión de navegador que audita cualquier página web y genera un informe técnico SEO estructurado, directo y sin rodeos.**

[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-blue.svg)](LICENSE)
[![Manifest](https://img.shields.io/badge/Manifest-V3-green.svg)](manifest.json)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-yellow.svg)](#tecnologías-utilizadas)

[Repositorio en GitHub](https://github.com/mmirandamartinez/m-metrix) · [Reportar un error](https://github.com/mmirandamartinez/m-metrix/issues)

</div>

---

## Índice

- [Qué hace](#qué-hace)
- [Instalación manual](#instalación-manual)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Reportar un error](#reportar-un-error)
- [Contribuir](#contribuir)
- [Autor](#autor)
- [Licencia](#licencia)

---

## Qué hace

M-METRIX analiza el DOM y los recursos de la página activa en tiempo real, evaluando los factores que realmente impactan en el posicionamiento:

| Módulo | Descripción |
|---|---|
| **Rendimiento** | Mide el tiempo de carga real utilizando la API `performance.getEntriesByType`. |
| **Estructura semántica** | Mapea la jerarquía de encabezados (H1–H6) y permite hacer scroll directo a cada elemento con un clic. |
| **Auditoría de imágenes** | Detecta imágenes sin atributo `alt`, identifica archivos sin optimizar (redimensionados forzosamente mediante CSS) y permite descargarlas individualmente. |
| **Datos estructurados y social** | Analiza la presencia de esquemas JSON-LD, Open Graph y Twitter Cards. |
| **Rastreo de enlaces** | Clasifica y cuantifica enlaces internos y externos, mostrando un listado completo. |
| **Puntuación inteligente** | Calcula una nota sobre 100 aplicando penalizaciones precisas según la gravedad de los errores detectados (p. ej. falta de etiqueta canonical, ausencia de H1, tiempos de carga elevados). |

---

## Instalación manual

Actualmente disponible para instalación en modo desarrollador:

```bash
git clone https://github.com/mmirandamartinez/m-metrix.git
```

1. Abre Chrome o derivados (Brave, Edge) y navega a `chrome://extensions/`.
2. Activa el **Modo desarrollador** (esquina superior derecha).
3. Haz clic en **Cargar descomprimida**.
4. Selecciona la carpeta donde has clonado el proyecto.

> 💡 Una vez cargada, fija la extensión en la barra de herramientas para acceder al panel con un solo clic desde cualquier pestaña.

---

## Estructura del proyecto

```
m-metrix/
├── manifest.json       # Configuración de la extensión (MV3)
├── panel.html          # Interfaz de usuario (Popup)
├── panel.js            # Lógica de la extensión y script de inyección
├── README.md           # Documentación del proyecto
└── icons/              # Iconografía de la extensión
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```

---

## Tecnologías utilizadas

- **JavaScript (Vanilla):** lógica de auditoría y manipulación del DOM sin dependencias externas.
- **Chrome Extensions API (Manifest V3):** uso de `chrome.scripting.executeScript` y `chrome.tabs`.
- **HTML5 & CSS3:** interfaz modular separada por pestañas, con diseño oscuro y responsivo.

---

## Reportar un error

Si encuentras un fallo o una página donde la auditoría no se extrae correctamente:

1. Abre un [issue en GitHub](https://github.com/mmirandamartinez/m-metrix/issues).
2. Proporciona la URL exacta donde ocurre el fallo.
3. Adjunta una captura de pantalla del error si es posible.
4. Indica el navegador y la versión que estás usando.

---

## Contribuir

Las contribuciones son bienvenidas. Si quieres proponer una mejora:

1. Haz un *fork* del repositorio.
2. Crea una rama descriptiva (`git checkout -b feature/nueva-metrica`).
3. Realiza tus cambios y haz *commit* (`git commit -m 'Añade nueva métrica X'`).
4. Sube la rama (`git push origin feature/nueva-metrica`).
5. Abre un *Pull Request* describiendo el cambio.

---

## Autor

**Manuel Miranda Martínez**

- 🌐 Sitio web: [mmirandamartinez.com](https://mmirandamartinez.com)
- 🐙 GitHub: [@mmirandamartinez](https://github.com/mmirandamartinez)

---

## Licencia

Este proyecto es de código abierto y está disponible bajo la [licencia MIT](LICENSE).
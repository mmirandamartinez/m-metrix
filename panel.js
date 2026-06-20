const svgCheck = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4caf50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
const svgCross = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff4444" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
const svgDescargar = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>';

document.addEventListener("DOMContentLoaded", async () => {
  const [pestana] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.scripting.executeScript({
    target: { tabId: pestana.id },
    function: auditarDocumento
  }, (respuestas) => {
    document.getElementById("cargando").style.display = "none";
    document.getElementById("vistas").style.display = "block";
    document.getElementById("botones-pestanas").style.display = "flex";
    document.getElementById("footer").style.display = "flex";
    
    if (!respuestas || !respuestas[0]) return;
    renderizarInterfaz(respuestas[0].result, pestana.id);
  });
});

document.querySelectorAll('.tab').forEach(boton => {
  boton.addEventListener('click', (evento) => {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    evento.target.classList.add('active');
    document.getElementById(evento.target.dataset.target).classList.add('active');
  });
});

function renderizarInterfaz(datos, tabId) {
  document.getElementById("top-url").innerText = datos.url;
  
  let circulo = document.getElementById("score-circle");
  circulo.innerText = datos.nota;
  if(datos.nota >= 80) circulo.style.borderColor = "#4caf50"; 
  else if(datos.nota >= 50) circulo.style.borderColor = "#ff9800"; 
  else circulo.style.borderColor = "#f44336"; 

  const iconMissing = `<span class="svg-icon">${svgCross}</span>`;

  document.getElementById("meta-content").innerHTML = `
    <div class="meta-row"><div style="width:100%"><span class="meta-label">Título (${datos.title.length} caracteres)</span><div class="meta-value">${datos.title || iconMissing}</div></div></div>
    <div class="meta-row"><div style="width:100%"><span class="meta-label">Descripción (${datos.desc.length} caracteres)</span><div class="meta-value">${datos.desc || iconMissing}</div></div></div>
    <div class="grid-2">
      <div class="meta-row"><div style="width:100%"><span class="meta-label">Principal</span><div class="meta-value">${datos.canonical || 'Ausente'}</div></div></div>
      <div class="meta-row"><div style="width:100%"><span class="meta-label">Palabras (Top: ${datos.topWords.join(', ')})</span><div class="meta-value">${datos.words}</div></div></div>
      <div class="meta-row"><div style="width:100%"><span class="meta-label">Idioma</span><div class="meta-value">${datos.lang}</div></div></div>
      <div class="meta-row"><div style="width:100%"><span class="meta-label">Carga</span><div class="meta-value" style="color:${datos.loadTime > 2000 ? '#ff4444' : '#4caf50'}">${datos.loadTime} ms</div></div></div>
      <div class="meta-row"><div style="width:100%"><span class="meta-label">Robots</span><div class="meta-value" style="color:${/noindex|nofollow/i.test(datos.robots) ? '#ff4444' : '#4caf50'}">${datos.robots}</div></div></div>
    </div>
  `;

  let hGrid = `<div class="heading-grid">`;
  for(let i = 1; i <= 6; i++) {
    hGrid += `<div class="h-box"><div class="h-title">H${i}</div><div class="h-count">${datos.headings[`h${i}`]}</div></div>`;
  }
  hGrid += `</div><div class="h-list">`;
  datos.headings.lista.forEach((h, index) => {
    hGrid += `<div class="h-item saltar-titulo" data-index="${index}" title="Ir al elemento">
                <span class="h-tag">${h.tag}</span> <span>${h.texto}</span>
              </div>`;
  });
  hGrid += `</div>`;
  document.getElementById("heading-content").innerHTML = hGrid;

  document.querySelectorAll('.saltar-titulo').forEach(btn => {
    btn.addEventListener('click', (e) => {
      let index = e.currentTarget.dataset.index;
      chrome.scripting.executeScript({
        target: { tabId: tabId },
        func: (i) => {
          let titulos = document.querySelectorAll("h1, h2, h3, h4, h5, h6");
          if(titulos[i]) {
            titulos[i].scrollIntoView({behavior: "smooth", block: "center"});
            let fondoOriginal = titulos[i].style.backgroundColor;
            let colorOriginal = titulos[i].style.color;
            titulos[i].style.transition = "background-color 0.3s, color 0.3s";
            titulos[i].style.backgroundColor = "#ef4444";
            titulos[i].style.color = "#ffffff";
            setTimeout(() => {
              titulos[i].style.backgroundColor = fondoOriginal;
              titulos[i].style.color = colorOriginal;
            }, 1500);
          }
        },
        args: [parseInt(index)]
      });
    });
  });

  let iHtml = `<div class="img-stats"><span class="stat-badge">Total: ${datos.imgs.total}</span><span class="stat-badge bad">Sin Alt: ${datos.imgs.sinAlt}</span></div><div class="img-grid">`;
  datos.imgs.lista.forEach(src => {
    iHtml += `
      <div class="img-wrapper">
        <img src="${src}" class="img-thumb">
        <button class="btn-descargar" data-url="${src}" title="Descargar">${svgDescargar}</button>
      </div>`;
  });
  iHtml += `</div>`;
  document.getElementById("images-content").innerHTML = iHtml;

  document.querySelectorAll('.img-thumb').forEach(img => {
    img.addEventListener('error', (e) => {
      e.target.closest('.img-wrapper').style.display = 'none';
    });
  });

  document.querySelectorAll('.btn-descargar').forEach(btn => {
    btn.addEventListener('click', (e) => {
      let urlFoto = e.currentTarget.dataset.url;
      let nombreArchivo = urlFoto.split('/').pop().split('?')[0] || 'imagen';
      if (!nombreArchivo.includes('.')) nombreArchivo += '.jpg';
      chrome.downloads.download({ url: urlFoto, filename: nombreArchivo, saveAs: false });
    });
  });

  let schemaHtml = datos.schemas.length === 0 ? '<div class="meta-row">No se detectaron datos estructurados.</div>' : '';
  datos.schemas.forEach(sc => {
    schemaHtml += `<div class="meta-row"><pre style="font-size: 11px; color: #7ee1ff; overflow-x: auto;">${JSON.stringify(sc, null, 2)}</pre></div>`;
  });
  document.getElementById("schema-content").innerHTML = schemaHtml;

  document.getElementById("social-content").innerHTML = `
    <div class="meta-row"><div style="width:100%"><span class="meta-label">OG:Image (Imagen)</span><div class="meta-value">${datos.social.ogImage || 'Ausente'}</div></div></div>
    <div class="meta-row"><div style="width:100%"><span class="meta-label">OG:Title (Título)</span><div class="meta-value">${datos.social.ogTitle || 'Ausente'}</div></div></div>
    <div class="meta-row"><div style="width:100%"><span class="meta-label">Twitter Card</span><div class="meta-value">${datos.social.twCard || 'Ausente'}</div></div></div>
  `;

  let htmlEnlaces = `
    <div class="grid-2">
      <div class="meta-row"><div style="width:100%"><span class="meta-label">Internos</span><div class="meta-value" style="font-size: 24px; color: #4caf50;">${datos.links.internos}</div></div></div>
      <div class="meta-row"><div style="width:100%"><span class="meta-label">Externos</span><div class="meta-value" style="font-size: 24px; color: #00bcd4;">${datos.links.externos}</div></div></div>
    </div>
    <details style="margin-top: 15px; background: rgba(0,0,0,0.15); border-radius: 8px; border: 1px solid rgba(255,255,255,0.05);">
      <summary style="padding: 12px; cursor: pointer; font-weight: bold; color: #ef4444; outline: none;">Ver listado de enlaces (${datos.links.lista.length})</summary>
      <div style="padding: 0 12px 12px; max-height: 250px; overflow-y: auto;">
        <ul style="list-style: none; padding: 0; margin: 0;">
  `;
  
  datos.links.lista.forEach(l => {
    let color = l.tipo === 'Interno' ? '#4caf50' : '#00bcd4';
    htmlEnlaces += `
      <li style="margin-bottom: 8px; font-size: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 6px;">
        <span style="color: ${color}; font-weight: bold; font-size: 10px; text-transform: uppercase;">[${l.tipo}]</span>
        <span style="color: #a1a1aa;">${l.texto}</span><br>
        <a href="${l.url}" target="_blank" style="color: #d3d9eb; text-decoration: none; word-break: break-all;">${l.url}</a>
      </li>`;
  });
  htmlEnlaces += `</ul></div></details>`;
  document.getElementById("links-content").innerHTML = htmlEnlaces;

  // Títulos formales aquí
  let advanceHtml = `<div class="grid-2"><div><h3 style="color:#4caf50; margin-bottom:10px; font-size:14px;">Criterios Superados</h3>`;
  datos.advance.pass.forEach(p => advanceHtml += `<div class="adv-item"><span style="color:#4caf50; min-width:16px;">${svgCheck}</span> <span>${p}</span></div>`);
  advanceHtml += `</div><div><h3 style="color:#ff4444; margin-bottom:10px; font-size:14px;">Advertencias y Errores</h3>`;
  datos.advance.fail.forEach(f => advanceHtml += `<div class="adv-item"><span style="color:#ff4444; min-width:16px;">${svgCross}</span> <span>${f}</span></div>`);
  advanceHtml += `</div></div>`;
  document.getElementById("advance-content").innerHTML = advanceHtml;
}

function auditarDocumento() {
  let nota = 100;
  let pass = [];
  let fail = [];
  
  const url = window.location.href;
  const title = document.title;
  const descElement = document.querySelector('meta[name="description"]');
  const desc = descElement ? descElement.getAttribute("content") : "";
  const canonicalElement = document.querySelector('link[rel="canonical"]');
  const canonical = canonicalElement ? canonicalElement.getAttribute("href") : "";
  const lang = document.documentElement.lang || "No definido";
  const robotsElement = document.querySelector('meta[name="robots"]');
  const robots = robotsElement ? robotsElement.getAttribute("content") : "No definido";

  let loadTime = 0;
  let perf = performance.getEntriesByType("navigation")[0];
  if (perf) {
    loadTime = Math.round(perf.loadEventEnd - perf.startTime);
    if (loadTime > 2000 && loadTime < 10000) {
      nota -= 5;
      fail.push(`Tiempo de carga elevado (${loadTime}ms). Se recomienda inferior a 2000ms.`);
    } else if (loadTime <= 2000) {
      pass.push(`Tiempo de carga óptimo (${loadTime}ms).`);
    }
  }

  const stopWords = new Set(['para','como','desde','sobre','todo','este','esta','pero','porque','cuando','donde','quien','solo','tiene','hacer','puede','sido','esto','somos','nuestro','contacto','inicio','también','más','los','las','del','que','con','una','por','sus','muy','hay','ser','han','sin','nos','entre','fue','son','está','están']);
  const textoLimpio = document.body.innerText.toLowerCase().replace(/[^a-záéíóúñü\s]/g, " ");
  const palabrasLimpio = textoLimpio.split(/\s+/).filter(p => p.length > 3 && !stopWords.has(p));
  const words = palabrasLimpio.length;
  
  let frec = {};
  palabrasLimpio.forEach(p => frec[p] = (frec[p] || 0) + 1);
  let topWords = Object.keys(frec).sort((a,b) => frec[b] - frec[a]).slice(0, 3);

  if (words >= 150) {
    pass.push(`Volumen de contenido adecuado (${words} palabras filtradas).`);
  } else { 
    nota -= 5; 
    fail.push(`Contenido escaso (${words} palabras). Se recomienda ampliar el texto.`); 
  }

  if (!title) { 
    nota -= 15; 
    fail.push("Etiqueta de título ausente."); 
  } else {
    if (title.length > 70 || title.length < 10) { 
      nota -= 5; 
      fail.push(`La longitud del título (${title.length} caracteres) no es óptima.`); 
    } else { 
      pass.push("Longitud del título óptima."); 
    }
    
    let titleLower = title.toLowerCase();
    let usaKeyword = topWords.some(kw => titleLower.includes(kw));
    if (!usaKeyword && topWords.length > 0) {
      nota -= 5;
      fail.push(`El título no contiene las palabras clave principales (${topWords.join(', ')}).`);
    } else if (usaKeyword) {
      pass.push("El título incluye las palabras clave detectadas.");
    }
  }

  if (!desc) { 
    nota -= 10; 
    fail.push("Meta descripción ausente."); 
  } else if (desc.length > 170 || desc.length < 30) { 
    nota -= 5; 
    fail.push(`La longitud de la descripción (${desc.length} caracteres) no es recomendada.`); 
  } else { 
    pass.push("Longitud de la meta descripción óptima."); 
  }

  if (!canonical) { 
    nota -= 5; 
    fail.push("Etiqueta Canonical no detectada."); 
  } else { 
    pass.push("Etiqueta Canonical configurada correctamente."); 
  }

  if (/noindex/i.test(robots)) {
    nota -= 20;
    fail.push(`La directiva Robots bloquea la indexación (${robots}).`);
  } else {
    pass.push("La página es indexable según la directiva Robots.");
  }

  const headElements = document.querySelectorAll("h1, h2, h3, h4, h5, h6");
  let headings = { h1: 0, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0, lista: [] };
  headElements.forEach(el => {
    let tag = el.tagName.toLowerCase();
    headings[tag]++;
    headings.lista.push({ tag: tag.toUpperCase(), texto: el.innerText.trim().substring(0, 70) || "[Vacío]" });
  });

  if (headings.h1 === 0) { 
    nota -= 10; 
    fail.push("Ausencia de etiqueta H1."); 
  } else if (headings.h1 > 1) { 
    nota -= 5; 
    fail.push("Se han detectado múltiples etiquetas H1. Se recomienda usar solo una."); 
  } else { 
    pass.push("Etiqueta H1 única y presente."); 
  }

  const imgElements = document.querySelectorAll("img");
  let imgs = { total: imgElements.length, sinAlt: 0, lista: [] };
  let fotosObesas = 0;

  imgElements.forEach(img => {
    if (!img.getAttribute("alt")) { imgs.sinAlt++; }
    if (img.naturalWidth > (img.width * 1.5) && img.width > 0) { fotosObesas++; }

    let src = img.src || "";
    if (src && !src.startsWith("data:")) {
      try { src = new URL(src, document.baseURI).href; } catch(e){}
    }
    if(src) imgs.lista.push(src);
  });

  if (imgs.sinAlt > 0) {
    let castigo = Math.min(10, imgs.sinAlt * 1);
    nota -= castigo;
    fail.push(`${imgs.sinAlt} imágenes carecen de atributo Alt.`);
  } else if (imgs.total > 0) {
    pass.push("Todas las imágenes cuentan con atributo Alt.");
  }
  
  if (fotosObesas > 0) {
    let castigoObesas = Math.min(5, fotosObesas * 1);
    nota -= castigoObesas;
    fail.push(`${fotosObesas} imágenes sufren redimensionamiento por CSS.`);
  }

  let schemas = [];
  document.querySelectorAll('script[type="application/ld+json"]').forEach(script => {
    try { schemas.push(JSON.parse(script.innerText)); } catch(e) {}
  });
  if (schemas.length > 0) {
    pass.push(`Se han detectado ${schemas.length} estructuras de datos (Schema).`);
  } else { 
    nota -= 5; 
    fail.push("No se han detectado datos estructurados (Schema)."); 
  }

  let social = {
    ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute("content") || "",
    ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute("content") || "",
    twCard: document.querySelector('meta[name="twitter:card"]')?.getAttribute("content") || ""
  };

  const aElements = document.querySelectorAll("a[href]");
  let links = { internos: 0, externos: 0, lista: [] };
  aElements.forEach(a => {
    let href = a.getAttribute("href");
    let texto = a.innerText.trim() || "[Imagen / Sin texto]";
    
    if (href && href.startsWith("http") && !href.includes(window.location.hostname)) {
      links.externos++;
      links.lista.push({ tipo: "Externo", url: href, texto: texto });
    } else if (href && !href.startsWith("#") && !href.startsWith("javascript") && href !== "") {
      links.internos++;
      try { href = new URL(href, document.baseURI).href; } catch(e){} 
      links.lista.push({ tipo: "Interno", url: href, texto: texto });
    }
  });

  if (nota < 0) nota = 0;

  return { url, title, desc, canonical, words, lang, robots, loadTime, topWords, headings, imgs, social, links, schemas, advance: {pass, fail}, nota };
}
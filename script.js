(() => {
  "use strict";

  const PANTALLAS_VALIDAS = ["prevencion", "cronicos", "cuidadores"];
  const liveRegion = document.getElementById("live-region");

  function anunciar(mensaje) {
    if (!liveRegion) return;
    liveRegion.textContent = "";
    window.setTimeout(() => {
      liveRegion.textContent = mensaje;
    }, 40);
  }

  function marcarCampoInvalido(elemento, invalido) {
    if (!elemento) return;
    if (invalido) {
      elemento.setAttribute("aria-invalid", "true");
    } else {
      elemento.removeAttribute("aria-invalid");
    }
  }

  function limpiarEstadoAlEscribir(elementos, elementoError) {
    elementos.forEach((el) => {
      if (!el) return;
      const limpiar = () => {
        if (el.getAttribute("aria-invalid") === "true") {
          marcarCampoInvalido(el, false);
        }
        if (elementoError && !elementoError.hidden) {
          const quedanInvalidos = elementos.some((item) => item && item.getAttribute("aria-invalid") === "true");
          if (!quedanInvalidos) {
            elementoError.hidden = true;
          }
        }
      };
      el.addEventListener("input", limpiar);
      el.addEventListener("change", limpiar);
    });
  }

  /* ==========================================================================
     1. NAVEGACIÓN ENTRE LAS 3 PANTALLAS (CLIC + TECLADO + LOGO + HASH)
     ========================================================================== */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  const linkInicio = document.getElementById("link-inicio");

  let detenerVozSiActiva = () => {};

  function activarPantalla(panelId, opciones = {}) {
    const { enfocarTab = false, actualizarHash = true, anunciarCambio = true } = opciones;
    const idSeguro = PANTALLAS_VALIDAS.includes(panelId) ? panelId : "prevencion";
    const tabObjetivo = tabs.find((tab) => tab.dataset.panel === idSeguro) || tabs[0];
    const idFinal = tabObjetivo.dataset.panel;

    if (idFinal !== "cronicos") {
      detenerVozSiActiva();
    }

    tabs.forEach((tab) => {
      const activo = tab === tabObjetivo;
      tab.setAttribute("aria-selected", String(activo));
      tab.tabIndex = activo ? 0 : -1;
    });

    panels.forEach((panel) => {
      panel.hidden = panel.id !== `panel-${idFinal}`;
    });

    if (enfocarTab) {
      tabObjetivo.focus();
    }

    if (actualizarHash && window.location.hash !== `#${idFinal}`) {
      try {
        history.replaceState(null, "", `#${idFinal}`);
      } catch (_err) {
        window.location.hash = idFinal;
      }
    }

    if (anunciarCambio) {
      anunciar(`Sección abierta: ${tabObjetivo.textContent.trim()}`);
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      activarPantalla(tab.dataset.panel);
    });

    tab.addEventListener("keydown", (event) => {
      let nuevoIndice = null;

      if (event.key === "ArrowRight") {
        nuevoIndice = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        nuevoIndice = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nuevoIndice = 0;
      } else if (event.key === "End") {
        nuevoIndice = tabs.length - 1;
      }

      if (nuevoIndice !== null) {
        event.preventDefault();
        activarPantalla(tabs[nuevoIndice].dataset.panel, { enfocarTab: true });
      }
    });
  });

  if (linkInicio) {
    linkInicio.addEventListener("click", (event) => {
      event.preventDefault();
      activarPantalla("prevencion");
      window.scrollTo({ top: 0, behavior: "auto" });
    });
  }

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace("#", "");
    if (PANTALLAS_VALIDAS.includes(hash)) {
      activarPantalla(hash, { actualizarHash: false });
    }
  });

  const hashInicial = window.location.hash.replace("#", "");
  if (PANTALLAS_VALIDAS.includes(hashInicial)) {
    activarPantalla(hashInicial, { actualizarHash: false, anunciarCambio: false });
  }

  /* ==========================================================================
     2. BOTÓN DE TEXTO MÁS GRANDE (ACCESIBILIDAD)
     ========================================================================== */
  const btnTextoGrande = document.getElementById("btn-texto-grande");
  btnTextoGrande.addEventListener("click", () => {
    const activo = btnTextoGrande.getAttribute("aria-pressed") === "true";
    const nuevoEstado = !activo;
    btnTextoGrande.setAttribute("aria-pressed", String(nuevoEstado));
    btnTextoGrande.textContent = nuevoEstado ? "Texto tamaño normal" : "Texto más grande";

    if (nuevoEstado) {
      document.documentElement.setAttribute("data-text-size", "large");
      anunciar("Tamaño de texto aumentado");
    } else {
      document.documentElement.removeAttribute("data-text-size");
      anunciar("Tamaño de texto restablecido a normal");
    }
  });

  /* ==========================================================================
     3. PANTALLA PREVENCIÓN: HÁBITOS + IA SIMULADA (RECOMENDACIÓN DE CHEQUEOS)
     ========================================================================== */
  const habitCheckboxes = Array.from(document.querySelectorAll("input[data-habit]"));
  const habitosTexto = document.getElementById("habitos-progreso-texto");
  const habitosBarra = document.getElementById("habitos-progreso-barra");
  const habitosRol = document.getElementById("habitos-progreso-rol");

  function actualizarProgresoHabitos() {
    const total = habitCheckboxes.length;
    const hechos = habitCheckboxes.filter((cb) => cb.checked).length;
    const porcentaje = Math.round((hechos / total) * 100);

    habitosTexto.textContent = `${hechos} de ${total}`;
    habitosBarra.style.width = `${porcentaje}%`;
    habitosRol.setAttribute("aria-valuenow", String(hechos));
  }

  habitCheckboxes.forEach((cb) => {
    cb.addEventListener("change", () => {
      actualizarProgresoHabitos();
      const hechos = habitCheckboxes.filter((item) => item.checked).length;
      anunciar(`Hábitos completados hoy: ${hechos} de ${habitCheckboxes.length}`);
    });
  });

  // IA simulada: recomendación de chequeos con ¿Por qué?, Fuente, Editar y Descartar
  const chequeosIniciales = [
    {
      id: "chk-presion",
      titulo: "Control de presión arterial",
      fecha: "Enero 2027",
      frecuencia: "Cada 6 meses",
      porQue: "No registras un control en consulta desde hace 6 meses y revisar la presión ayuda a detectar subidas sin síntomas.",
      fuente: "Guía Preventiva de Salud Cardiovascular (referencia ficticia, 2026).",
      descartado: false
    },
    {
      id: "chk-glucosa",
      titulo: "Examen de glucosa y colesterol",
      fecha: "Marzo 2027",
      frecuencia: "Revisión anual en ayunas",
      porQue: "Conviene hacerlo una vez al año para confirmar que el azúcar y las grasas en sangre sigan en valores seguros.",
      fuente: "Norma Técnica de Chequeos del Adulto — Red Salud Preventiva (ficticia, 2025).",
      descartado: false
    },
    {
      id: "chk-influenza",
      titulo: "Vacuna anual contra la influenza",
      fecha: "Abril 2027",
      frecuencia: "1 dosis cada campaña de otoño",
      porQue: "Reduce el riesgo de gripe fuerte y hospitalizaciones durante los meses de cambio de clima.",
      fuente: "Calendario de Inmunizaciones del Adulto (referencia ficticia, 2026).",
      descartado: false
    }
  ];

  const chequeosIA = chequeosIniciales.map((item) => ({ ...item }));
  const listaChequeosIA = document.getElementById("lista-chequeos-ia");
  const chequeosVacios = document.getElementById("chequeos-vacios");
  const btnRestaurarChequeos = document.getElementById("btn-restaurar-chequeos");

  function renderizarChequeosIA() {
    listaChequeosIA.innerHTML = "";
    const activos = chequeosIA.filter((item) => !item.descartado);
    const hayDescartados = chequeosIA.some((item) => item.descartado);

    btnRestaurarChequeos.hidden = !hayDescartados;
    chequeosVacios.hidden = activos.length > 0;

    activos.forEach((item) => {
      const li = document.createElement("li");
      li.className = "ai-checkup-item";

      const head = document.createElement("div");
      const h3 = document.createElement("h3");
      h3.textContent = item.titulo;
      const meta = document.createElement("p");
      meta.textContent = `${item.frecuencia} · Próximo sugerido: ${item.fecha}`;
      head.append(h3, meta);

      const acciones = document.createElement("div");
      acciones.className = "action-row";

      const idPorQue = `porque-${item.id}`;
      const idFuente = `fuente-${item.id}`;
      const idEditar = `editar-${item.id}`;

      const btnPorQue = document.createElement("button");
      btnPorQue.type = "button";
      btnPorQue.className = "btn btn-outline-teal btn-sm";
      btnPorQue.textContent = "¿Por qué?";
      btnPorQue.setAttribute("aria-expanded", "false");
      btnPorQue.setAttribute("aria-controls", idPorQue);

      const btnFuente = document.createElement("button");
      btnFuente.type = "button";
      btnFuente.className = "btn btn-outline-teal btn-sm";
      btnFuente.textContent = "Fuente";
      btnFuente.setAttribute("aria-expanded", "false");
      btnFuente.setAttribute("aria-controls", idFuente);

      const btnEditar = document.createElement("button");
      btnEditar.type = "button";
      btnEditar.className = "btn btn-teal btn-sm";
      btnEditar.textContent = "Editar";
      btnEditar.setAttribute("aria-expanded", "false");
      btnEditar.setAttribute("aria-controls", idEditar);

      const btnDescartar = document.createElement("button");
      btnDescartar.type = "button";
      btnDescartar.className = "btn btn-ghost-danger btn-sm";
      btnDescartar.textContent = "Descartar";

      acciones.append(btnPorQue, btnFuente, btnEditar, btnDescartar);

      // Panel ¿Por qué?
      const panelPorQue = document.createElement("div");
      panelPorQue.id = idPorQue;
      panelPorQue.className = "detail-panel";
      panelPorQue.hidden = true;
      const pPorQue = document.createElement("p");
      const strongPQ = document.createElement("strong");
      strongPQ.textContent = "¿Por qué se recomienda? (IA simulada): ";
      pPorQue.append(strongPQ, document.createTextNode(item.porQue));
      panelPorQue.append(pPorQue);

      // Panel Fuente
      const panelFuente = document.createElement("div");
      panelFuente.id = idFuente;
      panelFuente.className = "detail-panel";
      panelFuente.hidden = true;
      const pFuente = document.createElement("p");
      const strongF = document.createElement("strong");
      strongF.textContent = "Fuente consultada: ";
      pFuente.append(strongF, document.createTextNode(item.fuente));
      panelFuente.append(pFuente);

      // Formulario Editar (conserva datos si hay error)
      const formEditar = document.createElement("form");
      formEditar.id = idEditar;
      formEditar.className = "simple-form ai-edit-form";
      formEditar.noValidate = true;
      formEditar.hidden = true;

      const errId = `err-edit-${item.id}`;

      const grupoTitulo = document.createElement("div");
      grupoTitulo.className = "field-group";
      const lblTitulo = document.createElement("label");
      lblTitulo.setAttribute("for", `in-titulo-${item.id}`);
      lblTitulo.textContent = "Nombre del chequeo *";
      const inTitulo = document.createElement("input");
      inTitulo.type = "text";
      inTitulo.id = `in-titulo-${item.id}`;
      inTitulo.value = item.titulo;
      inTitulo.setAttribute("aria-describedby", errId);
      inTitulo.required = true;
      grupoTitulo.append(lblTitulo, inTitulo);

      const grupoFecha = document.createElement("div");
      grupoFecha.className = "field-group";
      const lblFecha = document.createElement("label");
      lblFecha.setAttribute("for", `in-fecha-${item.id}`);
      lblFecha.textContent = "Fecha o mes sugerido *";
      const inFecha = document.createElement("input");
      inFecha.type = "text";
      inFecha.id = `in-fecha-${item.id}`;
      inFecha.value = item.fecha;
      inFecha.setAttribute("aria-describedby", errId);
      inFecha.required = true;
      grupoFecha.append(lblFecha, inFecha);

      const grupoFrec = document.createElement("div");
      grupoFrec.className = "field-group";
      const lblFrec = document.createElement("label");
      lblFrec.setAttribute("for", `in-frec-${item.id}`);
      lblFrec.textContent = "Frecuencia o nota";
      const inFrec = document.createElement("input");
      inFrec.type = "text";
      inFrec.id = `in-frec-${item.id}`;
      inFrec.value = item.frecuencia;
      grupoFrec.append(lblFrec, inFrec);

      const errEdit = document.createElement("p");
      errEdit.id = errId;
      errEdit.className = "form-error";
      errEdit.setAttribute("role", "alert");
      errEdit.hidden = true;

      limpiarEstadoAlEscribir([inTitulo, inFecha], errEdit);

      const accionesEdit = document.createElement("div");
      accionesEdit.className = "action-row";
      const btnGuardarEdit = document.createElement("button");
      btnGuardarEdit.type = "submit";
      btnGuardarEdit.className = "btn btn-coral btn-sm";
      btnGuardarEdit.textContent = "Guardar cambios";
      const btnCancelarEdit = document.createElement("button");
      btnCancelarEdit.type = "button";
      btnCancelarEdit.className = "btn btn-outline-teal btn-sm";
      btnCancelarEdit.textContent = "Cancelar";
      accionesEdit.append(btnGuardarEdit, btnCancelarEdit);

      formEditar.append(grupoTitulo, grupoFecha, grupoFrec, errEdit, accionesEdit);

      btnPorQue.addEventListener("click", () => {
        const abrir = panelPorQue.hidden;
        panelPorQue.hidden = !abrir;
        btnPorQue.setAttribute("aria-expanded", String(abrir));
      });

      btnFuente.addEventListener("click", () => {
        const abrir = panelFuente.hidden;
        panelFuente.hidden = !abrir;
        btnFuente.setAttribute("aria-expanded", String(abrir));
      });

      btnEditar.addEventListener("click", () => {
        const abrir = formEditar.hidden;
        formEditar.hidden = !abrir;
        btnEditar.setAttribute("aria-expanded", String(abrir));
        if (abrir) {
          errEdit.hidden = true;
          marcarCampoInvalido(inTitulo, false);
          marcarCampoInvalido(inFecha, false);
          inTitulo.focus();
        }
      });

      btnCancelarEdit.addEventListener("click", () => {
        inTitulo.value = item.titulo;
        inFecha.value = item.fecha;
        inFrec.value = item.frecuencia;
        errEdit.hidden = true;
        marcarCampoInvalido(inTitulo, false);
        marcarCampoInvalido(inFecha, false);
        formEditar.hidden = true;
        btnEditar.setAttribute("aria-expanded", "false");
        btnEditar.focus();
      });

      formEditar.addEventListener("submit", (event) => {
        event.preventDefault();
        const nuevoTitulo = inTitulo.value.trim();
        const nuevaFecha = inFecha.value.trim();
        const nuevaFrec = inFrec.value.trim();

        const tituloInvalido = !nuevoTitulo;
        const fechaInvalida = !nuevaFecha;

        marcarCampoInvalido(inTitulo, tituloInvalido);
        marcarCampoInvalido(inFecha, fechaInvalida);

        if (tituloInvalido || fechaInvalida) {
          errEdit.textContent = "Completa el nombre y la fecha sugerida. Tus demás datos se conservan.";
          errEdit.hidden = false;
          (tituloInvalido ? inTitulo : inFecha).focus();
          return;
        }

        item.titulo = nuevoTitulo;
        item.fecha = nuevaFecha;
        item.frecuencia = nuevaFrec || "Según indicación médica";
        renderizarChequeosIA();
        anunciar(`Recomendación actualizada: ${item.titulo}`);
      });

      btnDescartar.addEventListener("click", () => {
        item.descartado = true;
        renderizarChequeosIA();
        anunciar(`Recomendación descartada: ${item.titulo}`);
      });

      li.append(head, acciones, panelPorQue, panelFuente, formEditar);
      listaChequeosIA.append(li);
    });
  }

  btnRestaurarChequeos.addEventListener("click", () => {
    chequeosIA.forEach((item) => {
      item.descartado = false;
    });
    renderizarChequeosIA();
    anunciar("Recomendaciones descartadas restauradas");
  });

  /* ==========================================================================
     4. PANTALLA CRÓNICOS: MEDICINAS, CONTROLES, IA VOZ Y CONFIRMAR CITA
     ========================================================================== */
  const botonesToma = Array.from(document.querySelectorAll(".btn-toma"));
  const resumenTomasCronicos = document.getElementById("resumen-tomas-cronicos");
  const proximaTomaCronicos = document.getElementById("proxima-toma-cronicos");

  function actualizarResumenCronicos() {
    const total = botonesToma.length;
    const tomadas = botonesToma.filter((btn) => btn.getAttribute("aria-pressed") === "true").length;
    const siguiente = botonesToma.find((btn) => btn.getAttribute("aria-pressed") !== "true");

    resumenTomasCronicos.textContent = `${tomadas} de ${total} tomadas`;
    proximaTomaCronicos.textContent = siguiente
      ? `Próxima: ${siguiente.dataset.hora} · ${siguiente.dataset.med}`
      : "Todas las tomas de hoy completadas";
  }

  botonesToma.forEach((btn) => {
    btn.addEventListener("click", () => {
      const yaTomada = btn.getAttribute("aria-pressed") === "true";
      const nuevoEstado = !yaTomada;
      const item = btn.closest(".med-item");

      btn.setAttribute("aria-pressed", String(nuevoEstado));
      btn.textContent = nuevoEstado ? "Tomada" : "Marcar toma";
      btn.classList.toggle("btn-teal", nuevoEstado);
      btn.classList.toggle("btn-coral", !nuevoEstado);
      item.classList.toggle("is-done", nuevoEstado);

      actualizarResumenCronicos();
      anunciar(
        nuevoEstado
          ? `${btn.dataset.med} marcada como tomada`
          : `${btn.dataset.med} marcada como pendiente`
      );
    });
  });

  // Formulario de control de casa (conserva datos si hay error)
  const formControl = document.getElementById("form-control");
  const inputTipo = document.getElementById("control-tipo");
  const inputValor = document.getElementById("control-valor");
  const inputNotaControl = document.getElementById("control-nota");
  const errorControl = document.getElementById("error-control");
  const listaControles = document.getElementById("lista-controles");

  limpiarEstadoAlEscribir([inputValor], errorControl);

  formControl.addEventListener("submit", (event) => {
    event.preventDefault();
    const valor = inputValor.value.trim();

    if (!valor) {
      marcarCampoInvalido(inputValor, true);
      errorControl.textContent = "Escribe el resultado que mediste antes de guardar. Tus demás campos se conservan.";
      errorControl.hidden = false;
      inputValor.focus();
      return;
    }

    marcarCampoInvalido(inputValor, false);
    errorControl.hidden = true;
    const tipo = inputTipo.value;
    const nota = inputNotaControl.value.trim() || "Registro en casa";
    const hora = obtenerHoraActual();

    const li = document.createElement("li");
    li.className = "record-item";

    const info = document.createElement("div");
    info.className = "item-copy";
    const titulo = document.createElement("strong");
    titulo.textContent = `${tipo}: ${valor}`;
    const detalle = document.createElement("p");
    detalle.textContent = `Hoy, ${hora} · ${nota}`;
    info.append(titulo, detalle);

    const badge = document.createElement("span");
    badge.className = "tag tag-teal";
    badge.textContent = "Guardado";

    li.append(info, badge);
    listaControles.prepend(li);

    formControl.reset();
    anunciar(`Control guardado: ${tipo} ${valor}`);
  });

  // IA simulada: lectura en voz de resultados (Activar, Detener, Ver fuente)
  const btnVozActivar = document.getElementById("btn-voz-activar");
  const btnVozDetener = document.getElementById("btn-voz-detener");
  const btnVozFuente = document.getElementById("btn-voz-fuente");
  const panelVozFuente = document.getElementById("panel-voz-fuente");
  const vozGuion = document.getElementById("voz-guion");
  const vozEstadoBadge = document.getElementById("voz-estado-badge");
  const vozEstadoTexto = document.getElementById("voz-estado-texto");
  const vozCaja = btnVozActivar.closest(".voice-summary-box");

  let lecturaActiva = false;
  let temporizadorLecturaSimulada = null;

  function finalizarLectura(mensajeEstado = "Lectura finalizada") {
    lecturaActiva = false;
    if (temporizadorLecturaSimulada) {
      window.clearTimeout(temporizadorLecturaSimulada);
      temporizadorLecturaSimulada = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    vozCaja.classList.remove("is-speaking");
    vozEstadoBadge.textContent = mensajeEstado;
    vozEstadoBadge.className = "tag tag-teal";
    vozEstadoTexto.textContent = "Resumen del 11 de diciembre de 2026";
    btnVozActivar.disabled = false;
    btnVozDetener.disabled = true;
  }

  detenerVozSiActiva = () => {
    if (lecturaActiva) {
      finalizarLectura("Lectura detenida");
    }
  };

  window.addEventListener("beforeunload", detenerVozSiActiva);

  btnVozActivar.addEventListener("click", () => {
    if (lecturaActiva) return;
    lecturaActiva = true;

    const texto = vozGuion.textContent.trim();
    vozCaja.classList.add("is-speaking");
    vozEstadoBadge.textContent = "Leyendo (IA simulada)";
    vozEstadoBadge.className = "tag tag-coral";
    vozEstadoTexto.textContent = "Reproduciendo resumen en voz alta…";
    btnVozActivar.disabled = true;
    btnVozDetener.disabled = false;
    anunciar("Lectura en voz de resultados activada");

    if ("speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function") {
      window.speechSynthesis.cancel();
      const mensajeVoz = new SpeechSynthesisUtterance(texto);
      mensajeVoz.lang = "es-ES";
      mensajeVoz.rate = 0.95;

      mensajeVoz.onend = () => {
        if (lecturaActiva) {
          finalizarLectura("Lectura completada");
          anunciar("Lectura en voz completada");
        }
      };

      mensajeVoz.onerror = () => {
        if (lecturaActiva) {
          finalizarLectura("Lectura detenida");
        }
      };

      window.speechSynthesis.speak(mensajeVoz);
    } else {
      vozEstadoTexto.textContent = "Tu navegador no tiene voz instalada; simulando lectura en pantalla…";
      temporizadorLecturaSimulada = window.setTimeout(() => {
        finalizarLectura("Lectura completada");
        anunciar("Lectura simulada completada");
      }, 6500);
    }
  });

  btnVozDetener.addEventListener("click", () => {
    finalizarLectura("Lectura detenida");
    anunciar("Lectura en voz detenida");
    btnVozActivar.focus();
  });

  btnVozFuente.addEventListener("click", () => {
    const abrir = panelVozFuente.hidden;
    panelVozFuente.hidden = !abrir;
    btnVozFuente.setAttribute("aria-expanded", String(abrir));
    btnVozFuente.textContent = abrir ? "Ocultar fuente" : "Ver fuente";
  });

  // Confirmar cita: muestra comprobante, bloquea doble clic y conserva datos en error
  const formCita = document.getElementById("form-cita");
  const citaEspecialidad = document.getElementById("cita-especialidad");
  const citaModalidad = document.getElementById("cita-modalidad");
  const citaFecha = document.getElementById("cita-fecha");
  const citaHora = document.getElementById("cita-hora");
  const citaPaciente = document.getElementById("cita-paciente");
  const citaTelefono = document.getElementById("cita-telefono");
  const citaNotas = document.getElementById("cita-notas");
  const errorCita = document.getElementById("error-cita");
  const btnConfirmarCita = document.getElementById("btn-confirmar-cita");
  const estadoBloqueoCita = document.getElementById("estado-bloqueo-cita");
  const comprobanteCita = document.getElementById("comprobante-cita");
  const btnNuevaCita = document.getElementById("btn-nueva-cita");

  const compCodigo = document.getElementById("comp-codigo");
  const compPaciente = document.getElementById("comp-paciente");
  const compEspecialidad = document.getElementById("comp-especialidad");
  const compFechaHora = document.getElementById("comp-fecha-hora");
  const compModalidad = document.getElementById("comp-modalidad");
  const compTelefono = document.getElementById("comp-telefono");
  const compNotas = document.getElementById("comp-notas");

  limpiarEstadoAlEscribir(
    [citaEspecialidad, citaFecha, citaHora, citaPaciente, citaTelefono],
    errorCita
  );

  let citaBloqueada = false;

  formCita.addEventListener("submit", (event) => {
    event.preventDefault();

    if (citaBloqueada) {
      return;
    }

    const errores = [];
    let primerCampoInvalido = null;

    const camposObligatorios = [
      { el: citaEspecialidad, msg: "elige una cita o especialidad" },
      { el: citaFecha, msg: "selecciona una fecha" },
      { el: citaHora, msg: "elige una hora" },
      { el: citaPaciente, msg: "escribe el nombre del paciente" }
    ];

    camposObligatorios.forEach(({ el, msg }) => {
      const vacio = !el.value.trim();
      marcarCampoInvalido(el, vacio);
      if (vacio) {
        errores.push(msg);
        if (!primerCampoInvalido) primerCampoInvalido = el;
      }
    });

    const telefonoLimpio = citaTelefono.value.replace(/\D/g, "");
    const telInvalido = telefonoLimpio.length !== 9;
    marcarCampoInvalido(citaTelefono, telInvalido);
    if (telInvalido) {
      errores.push("ingresa un teléfono de 9 dígitos");
      if (!primerCampoInvalido) primerCampoInvalido = citaTelefono;
    }

    // Si hay error, conserva todos los datos ingresados
    if (errores.length > 0) {
      errorCita.textContent = `Revisa el formulario: ${errores.join(", ")}. Tus datos ingresados se conservan.`;
      errorCita.hidden = false;
      primerCampoInvalido.focus();
      return;
    }

    errorCita.hidden = true;
    citaBloqueada = true;
    btnConfirmarCita.disabled = true;
    btnConfirmarCita.textContent = "Confirmando cita…";
    estadoBloqueoCita.textContent = "Procesando solicitud (doble clic bloqueado).";

    window.setTimeout(() => {
      const codigo = `CM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      compCodigo.textContent = codigo;
      compPaciente.textContent = citaPaciente.value.trim();
      compEspecialidad.textContent = citaEspecialidad.value;
      compFechaHora.textContent = `${formatearFechaLegible(citaFecha.value)} · ${citaHora.value}`;
      compModalidad.textContent = citaModalidad.value;
      compTelefono.textContent = telefonoLimpio;
      compNotas.textContent = citaNotas.value.trim() || "Sin indicaciones adicionales";

      btnConfirmarCita.textContent = "Cita confirmada";
      estadoBloqueoCita.textContent = "Botón bloqueado para evitar duplicados.";
      comprobanteCita.hidden = false;
      comprobanteCita.focus();
      anunciar(`Cita confirmada con comprobante número ${codigo}`);
    }, 450);
  });

  btnNuevaCita.addEventListener("click", () => {
    citaBloqueada = false;
    btnConfirmarCita.disabled = false;
    btnConfirmarCita.textContent = "Confirmar cita";
    estadoBloqueoCita.textContent = "";
    comprobanteCita.hidden = true;
    citaEspecialidad.focus();
    anunciar("Formulario listo para programar otra cita");
  });

  /* ==========================================================================
     5. PANTALLA CUIDADORES: DATOS POR PACIENTE + IA SIMULADA (LECTURA RECETA)
     ========================================================================== */
  const datosPacientes = {
    elena: {
      nombre: "Elena Morales",
      tomas: "3 de 4",
      proxima: "20:00 · Enalapril",
      estado: "Al día y tranquila",
      receta: {
        folio: "Receta ficticia #RX-204",
        medico: "Dra. Valeria Paredes · 12 dic 2026",
        textoOriginal: "«Rp/ Enalapril 10 mg — tomar 1 comprimido por la noche (20:00 h) durante 30 días. Control de presión en 2 semanas.»",
        medicamento: "Enalapril 10 mg",
        dosis: "1 pastilla",
        horario: "20:00 (todos los días)",
        duracion: "30 días",
        indicacion: "Tomar con agua por la noche y vigilar si hay mareos.",
        confirmada: false,
        corregida: false
      },
      tareas: [
        { texto: "Dar Enalapril 10 mg a las 20:00", hecha: false },
        { texto: "Medir presión arterial a las 18:00", hecha: false },
        { texto: "Recoger receta en farmacia del barrio", hecha: true }
      ],
      botiquin: [
        { nombre: "Enalapril 10 mg", detalle: "Quedan 4 pastillas", alerta: true, pedido: false },
        { nombre: "Vitamina D 1000 UI", detalle: "Quedan 22 cápsulas", alerta: false, pedido: false }
      ],
      notas: [
        { texto: "Amaneció con buen ánimo y desayunó completo.", hora: "Hoy, 08:30 · Ana" },
        { texto: "Caminó 15 minutos sin cansarse.", hora: "Ayer, 17:15 · Carlos" }
      ]
    },
    ernesto: {
      nombre: "Ernesto Morales",
      tomas: "1 de 3",
      proxima: "13:00 · Metformina",
      estado: "Pendiente medicina de tarde",
      receta: {
        folio: "Receta ficticia #RX-318",
        medico: "Dra. Valeria Paredes · 11 dic 2026",
        textoOriginal: "«Rp/ Metformina 850 mg — tomar 1 comprimido junto con el almuerzo (13:00 h) durante 60 días. No suspender sin consulta.»",
        medicamento: "Metformina 850 mg",
        dosis: "1 pastilla",
        horario: "13:00 (con el almuerzo)",
        duracion: "60 días",
        indicacion: "Tomar junto con la comida para cuidar el estómago.",
        confirmada: false,
        corregida: false
      },
      tareas: [
        { texto: "Acompañar al almuerzo con Metformina", hecha: false },
        { texto: "Preparar carpeta para cita del jueves", hecha: false },
        { texto: "Control de glucosa en ayunas", hecha: true }
      ],
      botiquin: [
        { nombre: "Losartán 50 mg", detalle: "Quedan 3 pastillas", alerta: true, pedido: false },
        { nombre: "Metformina 850 mg", detalle: "Quedan 18 pastillas", alerta: false, pedido: false },
        { nombre: "Atorvastatina 20 mg", detalle: "Quedan 14 pastillas", alerta: false, pedido: false }
      ],
      notas: [
        { texto: "Tomó el Losartán a las 08:05 sin molestias.", hora: "Hoy, 08:15 · Ana" }
      ]
    }
  };

  const selectorPaciente = document.getElementById("selector-paciente");
  const cuidTomas = document.getElementById("cuid-tomas");
  const cuidProxima = document.getElementById("cuid-proxima");
  const cuidEstado = document.getElementById("cuid-estado");
  const listaTareas = document.getElementById("lista-tareas");
  const listaBotiquin = document.getElementById("lista-botiquin");
  const listaNotas = document.getElementById("lista-notas");

  // Elementos de IA simulada: lectura de receta
  const recetaEstadoBadge = document.getElementById("receta-estado-badge");
  const rxFolio = document.getElementById("rx-folio");
  const rxMedico = document.getElementById("rx-medico");
  const rxTextoOriginal = document.getElementById("rx-texto-original");
  const rxVistaResumen = document.getElementById("rx-vista-resumen");
  const btnRxRevisar = document.getElementById("btn-rx-revisar");
  const btnRxCorregir = document.getElementById("btn-rx-corregir");
  const btnRxConfirmar = document.getElementById("btn-rx-confirmar");
  const panelRxRevision = document.getElementById("panel-rx-revision");
  const rxListaRevision = document.getElementById("rx-lista-revision");
  const formRxCorregir = document.getElementById("form-rx-corregir");
  const rxInputMed = document.getElementById("rx-input-med");
  const rxInputDosis = document.getElementById("rx-input-dosis");
  const rxInputHorario = document.getElementById("rx-input-horario");
  const rxInputDuracion = document.getElementById("rx-input-duracion");
  const rxInputIndicacion = document.getElementById("rx-input-indicacion");
  const errorRx = document.getElementById("error-rx");
  const btnRxCancelarEdicion = document.getElementById("btn-rx-cancelar-edicion");
  const rxConfirmacionMsg = document.getElementById("rx-confirmacion-msg");

  limpiarEstadoAlEscribir(
    [rxInputMed, rxInputDosis, rxInputHorario, rxInputDuracion],
    errorRx
  );

  let pacienteActual = selectorPaciente.value;

  function renderizarRecetaIA(cerrarPaneles = false) {
    const data = datosPacientes[pacienteActual];
    const rx = data.receta;

    rxFolio.textContent = rx.folio;
    rxMedico.textContent = rx.medico;
    rxTextoOriginal.textContent = rx.textoOriginal;

    rxVistaResumen.innerHTML = "";
    const campos = [
      ["Medicamento", rx.medicamento],
      ["Dosis", rx.dosis],
      ["Horario", rx.horario],
      ["Duración", rx.duracion],
      ["Indicación", rx.indicacion]
    ];

    campos.forEach(([etiqueta, valor]) => {
      const div = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = etiqueta;
      const dd = document.createElement("dd");
      dd.textContent = valor;
      div.append(dt, dd);
      rxVistaResumen.append(div);
    });

    rxListaRevision.innerHTML = "";
    const puntosRevision = [
      `Paciente correcto: ${data.nombre}.`,
      `Nombre y concentración coinciden con la receta original: ${rx.medicamento}.`,
      `Dosis y horario verificados: ${rx.dosis} · ${rx.horario}.`,
      `Duración del tratamiento: ${rx.duracion}.`
    ];
    puntosRevision.forEach((texto) => {
      const li = document.createElement("li");
      li.textContent = texto;
      rxListaRevision.append(li);
    });

    if (rx.confirmada) {
      recetaEstadoBadge.textContent = "Receta confirmada";
      recetaEstadoBadge.className = "tag tag-teal";
      btnRxConfirmar.disabled = true;
      btnRxConfirmar.textContent = "Confirmada";
      rxConfirmacionMsg.textContent = `Receta confirmada para ${data.nombre}: ${rx.medicamento} (${rx.horario}) agregada a tareas pendientes.`;
      rxConfirmacionMsg.hidden = false;
    } else {
      recetaEstadoBadge.textContent = rx.corregida ? "Corregida · Lista para confirmar" : "Pendiente de revisión";
      recetaEstadoBadge.className = rx.corregida ? "tag tag-teal" : "tag tag-coral";
      btnRxConfirmar.disabled = false;
      btnRxConfirmar.textContent = "Confirmar";
      rxConfirmacionMsg.hidden = true;
    }

    if (cerrarPaneles) {
      panelRxRevision.hidden = true;
      btnRxRevisar.setAttribute("aria-expanded", "false");
      formRxCorregir.hidden = true;
      btnRxCorregir.setAttribute("aria-expanded", "false");
      errorRx.hidden = true;
    }
  }

  function renderizarTareas() {
    const data = datosPacientes[pacienteActual];
    listaTareas.innerHTML = "";

    data.tareas.forEach((tarea, idx) => {
      const li = document.createElement("li");
      li.className = "check-item";

      const label = document.createElement("label");
      label.className = "checkbox-row";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = tarea.hecha;
      checkbox.addEventListener("change", () => {
        data.tareas[idx].hecha = checkbox.checked;
        anunciar(
          checkbox.checked
            ? `Tarea completada: ${tarea.texto}`
            : `Tarea marcada pendiente: ${tarea.texto}`
        );
      });

      const texto = document.createElement("span");
      texto.textContent = tarea.texto;

      label.append(checkbox, texto);
      li.append(label);
      listaTareas.append(li);
    });
  }

  function renderizarBotiquin() {
    const data = datosPacientes[pacienteActual];
    listaBotiquin.innerHTML = "";

    data.botiquin.forEach((med, idx) => {
      const li = document.createElement("li");
      li.className = "info-row";

      const info = document.createElement("div");
      info.className = "item-copy";
      const titulo = document.createElement("h3");
      titulo.textContent = med.nombre;

      const detalle = document.createElement("p");
      detalle.textContent = med.detalle;

      info.append(titulo, detalle);

      if (med.alerta) {
        const aviso = document.createElement("span");
        aviso.className = "tag tag-coral";
        aviso.textContent = "Pocas unidades";
        info.append(aviso);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = med.pedido ? "btn btn-teal" : "btn btn-coral";
      btn.setAttribute("aria-pressed", String(med.pedido));
      btn.textContent = med.pedido ? "Reposición pedida" : "Pedir reposición";
      btn.addEventListener("click", () => {
        data.botiquin[idx].pedido = !data.botiquin[idx].pedido;
        renderizarBotiquin();
        anunciar(
          data.botiquin[idx].pedido
            ? `Reposición solicitada para ${med.nombre}`
            : `Solicitud cancelada para ${med.nombre}`
        );
      });

      li.append(info, btn);
      listaBotiquin.append(li);
    });
  }

  function renderizarNotas() {
    const data = datosPacientes[pacienteActual];
    listaNotas.innerHTML = "";

    data.notas.forEach((nota) => {
      const li = document.createElement("li");
      li.className = "note-item";

      const p = document.createElement("p");
      p.textContent = nota.texto;

      const meta = document.createElement("span");
      meta.className = "note-meta";
      meta.textContent = nota.hora;

      li.append(p, meta);
      listaNotas.append(li);
    });
  }

  function renderizarPacienteCompleto() {
    const data = datosPacientes[pacienteActual];
    cuidTomas.textContent = data.tomas;
    cuidProxima.textContent = data.proxima;
    cuidEstado.textContent = data.estado;

    renderizarRecetaIA(true);
    renderizarTareas();
    renderizarBotiquin();
    renderizarNotas();
  }

  btnRxRevisar.addEventListener("click", () => {
    const abrir = panelRxRevision.hidden;
    panelRxRevision.hidden = !abrir;
    btnRxRevisar.setAttribute("aria-expanded", String(abrir));
    if (abrir) {
      anunciar("Panel de revisión de receta abierto");
    }
  });

  btnRxCorregir.addEventListener("click", () => {
    const rx = datosPacientes[pacienteActual].receta;
    const abrir = formRxCorregir.hidden;
    formRxCorregir.hidden = !abrir;
    btnRxCorregir.setAttribute("aria-expanded", String(abrir));

    if (abrir) {
      rxInputMed.value = rx.medicamento;
      rxInputDosis.value = rx.dosis;
      rxInputHorario.value = rx.horario;
      rxInputDuracion.value = rx.duracion;
      rxInputIndicacion.value = rx.indicacion;
      errorRx.hidden = true;
      [rxInputMed, rxInputDosis, rxInputHorario, rxInputDuracion].forEach((el) => marcarCampoInvalido(el, false));
      rxInputMed.focus();
    }
  });

  btnRxCancelarEdicion.addEventListener("click", () => {
    formRxCorregir.hidden = true;
    btnRxCorregir.setAttribute("aria-expanded", "false");
    errorRx.hidden = true;
    btnRxCorregir.focus();
  });

  formRxCorregir.addEventListener("submit", (event) => {
    event.preventDefault();
    const obligatorios = [rxInputMed, rxInputDosis, rxInputHorario, rxInputDuracion];
    let primerInvalido = null;

    obligatorios.forEach((campo) => {
      const vacio = !campo.value.trim();
      marcarCampoInvalido(campo, vacio);
      if (vacio && !primerInvalido) primerInvalido = campo;
    });

    if (primerInvalido) {
      errorRx.textContent = "Completa medicamento, dosis, horario y duración. Tus datos escritos se conservan.";
      errorRx.hidden = false;
      primerInvalido.focus();
      return;
    }

    const rx = datosPacientes[pacienteActual].receta;
    rx.medicamento = rxInputMed.value.trim();
    rx.dosis = rxInputDosis.value.trim();
    rx.horario = rxInputHorario.value.trim();
    rx.duracion = rxInputDuracion.value.trim();
    rx.indicacion = rxInputIndicacion.value.trim() || "Seguir indicación de la receta.";
    rx.corregida = true;
    rx.confirmada = false;

    renderizarRecetaIA(true);
    anunciar("Corrección de receta guardada. Ahora puedes confirmarla.");
    btnRxConfirmar.focus();
  });

  btnRxConfirmar.addEventListener("click", () => {
    const data = datosPacientes[pacienteActual];
    const rx = data.receta;
    if (rx.confirmada) return;

    rx.confirmada = true;
    data.tareas.unshift({
      texto: `Receta confirmada: ${rx.medicamento} — ${rx.dosis} (${rx.horario})`,
      hecha: false
    });

    renderizarRecetaIA(true);
    renderizarTareas();
    anunciar(`Receta confirmada y agregada al plan de ${data.nombre}`);
  });

  selectorPaciente.addEventListener("change", () => {
    pacienteActual = selectorPaciente.value;
    renderizarPacienteCompleto();
    anunciar(`Mostrando información de ${datosPacientes[pacienteActual].nombre}`);
  });

  // Agregar tarea (conserva datos si hay error)
  const formTarea = document.getElementById("form-tarea");
  const inputTarea = document.getElementById("input-tarea");
  const errorTarea = document.getElementById("error-tarea");

  limpiarEstadoAlEscribir([inputTarea], errorTarea);

  formTarea.addEventListener("submit", (event) => {
    event.preventDefault();
    const texto = inputTarea.value.trim();

    if (!texto) {
      marcarCampoInvalido(inputTarea, true);
      errorTarea.textContent = "Escribe una tarea antes de agregarla.";
      errorTarea.hidden = false;
      inputTarea.focus();
      return;
    }

    marcarCampoInvalido(inputTarea, false);
    errorTarea.hidden = true;
    datosPacientes[pacienteActual].tareas.unshift({ texto, hecha: false });
    inputTarea.value = "";
    renderizarTareas();
    anunciar(`Tarea agregada: ${texto}`);
  });

  // Agregar nota rápida (conserva datos si hay error)
  const formNota = document.getElementById("form-nota");
  const inputNota = document.getElementById("input-nota");
  const errorNota = document.getElementById("error-nota");

  limpiarEstadoAlEscribir([inputNota], errorNota);

  formNota.addEventListener("submit", (event) => {
    event.preventDefault();
    const texto = inputNota.value.trim();

    if (!texto) {
      marcarCampoInvalido(inputNota, true);
      errorNota.textContent = "Escribe un mensaje corto antes de guardar la nota.";
      errorNota.hidden = false;
      inputNota.focus();
      return;
    }

    marcarCampoInvalido(inputNota, false);
    errorNota.hidden = true;
    datosPacientes[pacienteActual].notas.unshift({
      texto,
      hora: `Hoy, ${obtenerHoraActual()} · Cuidador actual`
    });
    inputNota.value = "";
    renderizarNotas();
    anunciar("Nota rápida guardada");
  });

  /* ==========================================================================
     6. UTILIDADES DE FORMATO
     ========================================================================== */
  function obtenerHoraActual() {
    const ahora = new Date();
    const horas = String(ahora.getHours()).padStart(2, "0");
    const minutos = String(ahora.getMinutes()).padStart(2, "0");
    return `${horas}:${minutos}`;
  }

  function formatearFechaLegible(isoDate) {
    const partes = isoDate.split("-");
    if (partes.length !== 3) return isoDate;
    const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    const anio = partes[0];
    const mes = meses[Number(partes[1]) - 1] || partes[1];
    const dia = Number(partes[2]);
    return `${dia} ${mes} ${anio}`;
  }

  // Inicialización
  actualizarProgresoHabitos();
  renderizarChequeosIA();
  actualizarResumenCronicos();
  renderizarPacienteCompleto();
})();
document.addEventListener("DOMContentLoaded", () => {
  const announcer = document.getElementById("live-announcer");

  function announce(message) {
    if (!announcer) return;
    announcer.textContent = "";
    window.setTimeout(() => {
      announcer.textContent = message;
    }, 30);
  }

  function highlightCard(cardEl) {
    if (!cardEl) return;
    cardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    cardEl.classList.add("section-highlight");
    window.setTimeout(() => {
      cardEl.classList.remove("section-highlight");
    }, 1200);
  }

  /* ========================================================================
     1. MENÚ ADAPTATIVO (HAMBURGUESA EN MÓVIL + TABS ACCESIBLES EN ESCRITORIO)
     ======================================================================== */
  const viewTabs = Array.from(document.querySelectorAll(".view-tab"));
  const screens = document.querySelectorAll(".screen-view");
  const btnBrandHome = document.getElementById("btn-brand-home");
  const btnMenuToggle = document.getElementById("btn-menu-toggle");
  const primaryTablist = document.getElementById("primary-tablist");
  const menuCurrentLabel = document.getElementById("menu-current-label");

  function setMobileMenuOpen(isOpen) {
    if (!btnMenuToggle || !primaryTablist) return;
    btnMenuToggle.setAttribute("aria-expanded", String(isOpen));
    btnMenuToggle.setAttribute(
      "aria-label",
      isOpen ? "Cerrar menú de pantallas" : "Abrir menú de pantallas"
    );
    primaryTablist.classList.toggle("is-open", isOpen);
  }

  if (btnMenuToggle && primaryTablist) {
    btnMenuToggle.addEventListener("click", () => {
      const currentlyOpen = btnMenuToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!currentlyOpen);
    });

    // Cerrar menú desplegable al hacer clic fuera en móvil
    document.addEventListener("click", (event) => {
      if (
        btnMenuToggle.getAttribute("aria-expanded") === "true" &&
        !event.target.closest(".global-nav")
      ) {
        setMobileMenuOpen(false);
      }
    });
  }

  function switchScreen(targetId, focusTab = false) {
    stopVoiceReading();

    viewTabs.forEach((tab) => {
      const isSelected = tab.dataset.target === targetId;
      tab.classList.toggle("active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");
      if (isSelected && focusTab) {
        tab.focus();
      }
    });

    screens.forEach((screen) => {
      const isMatch = screen.id === targetId;
      screen.hidden = !isMatch;
      screen.classList.toggle("active", isMatch);
    });

    const activeTab = viewTabs.find((t) => t.dataset.target === targetId);
    if (activeTab) {
      if (menuCurrentLabel) {
        menuCurrentLabel.textContent = activeTab.dataset.shortLabel || activeTab.textContent.trim();
      }
      announce(`Vista activa: ${activeTab.textContent.trim()}`);
    }

    // Colapsar menú en móvil al seleccionar vista
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  viewTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => switchScreen(tab.dataset.target, false));

    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        const next = viewTabs[(index + 1) % viewTabs.length];
        switchScreen(next.dataset.target, true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const prev = viewTabs[(index - 1 + viewTabs.length) % viewTabs.length];
        switchScreen(prev.dataset.target, true);
      }
    });
  });

  if (btnBrandHome) {
    btnBrandHome.addEventListener("click", () => switchScreen("screen-landing", false));
  }

  document.querySelectorAll("[data-go-screen]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchScreen(btn.dataset.goScreen, false);
    });
  });

  /* ========================================================================
     2. MODAL ACCESIBLE REUTILIZABLE (CON TRAMPA DE FOCO Y ESCAPE)
     ======================================================================== */
  const modal = document.getElementById("info-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const btnCloseModal = document.getElementById("btn-cerrar-modal");
  let lastFocusedElement = null;

  function openModal(title, bodyText) {
    lastFocusedElement = document.activeElement;
    modalTitle.textContent = title;
    modalBody.textContent = bodyText;
    modal.hidden = false;
    btnCloseModal.focus();
  }

  function closeModal() {
    modal.hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  document.querySelectorAll("[data-modal-title]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal(trigger.dataset.modalTitle, trigger.dataset.modalBody);
    });
  });

  btnCloseModal.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  modal.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      btnCloseModal.focus();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!modal.hidden) {
        closeModal();
      } else if (btnMenuToggle && btnMenuToggle.getAttribute("aria-expanded") === "true") {
        setMobileMenuOpen(false);
        btnMenuToggle.focus();
      }
    }
  });

  /* ========================================================================
     3. SIMULACIÓN 1: IA SIMULADA - RECOMENDACIÓN DE CHEQUEOS (PREVENCIÓN)
     ======================================================================== */
  const chequeoActivoView = document.getElementById("chequeo-activo-view");
  const chequeoDescartadoView = document.getElementById("chequeo-descartado-view");
  const tituloIaChequeo = document.getElementById("titulo-ia-chequeo");
  const descIaChequeo = document.getElementById("desc-ia-chequeo");

  const btnPorquePrev = document.getElementById("btn-porque-prev");
  const btnEditarDatosPrev = document.getElementById("btn-editar-datos-prev");
  const btnCancelarEditPrev = document.getElementById("btn-cancelar-edit-prev");
  const formEditarChequeo = document.getElementById("form-editar-chequeo");
  const inputPrevEdad = document.getElementById("input-prev-edad");
  const inputPrevMeses = document.getElementById("input-prev-meses");
  const errorFormPrev = document.getElementById("error-form-prev");

  const btnDescartarSugerencia = document.getElementById("btn-descartar-sugerencia");
  const btnRestaurarIa = document.getElementById("btn-restaurar-ia");

  let prevEdadActual = 38;
  let prevMesesActual = 26;

  btnPorquePrev.addEventListener("click", () => {
    openModal(
      "¿Por qué te sugerimos este chequeo? (IA simulada)",
      `Tienes ${prevEdadActual} años y tu último control fue hace ${prevMesesActual} meses. Revisar tus valores a tiempo ayuda a prevenir problemas del corazón.`
    );
  });

  btnEditarDatosPrev.addEventListener("click", () => {
    errorFormPrev.hidden = true;
    inputPrevEdad.classList.remove("input-invalid");
    inputPrevMeses.classList.remove("input-invalid");
    formEditarChequeo.hidden = false;
    inputPrevEdad.focus();
  });

  btnCancelarEditPrev.addEventListener("click", () => {
    formEditarChequeo.hidden = true;
    errorFormPrev.hidden = true;
    btnEditarDatosPrev.focus();
  });

  formEditarChequeo.addEventListener("submit", (event) => {
    event.preventDefault();

    const rawEdad = inputPrevEdad.value.trim();
    const rawMeses = inputPrevMeses.value.trim();
    const edadNum = Number(rawEdad);
    const mesesNum = Number(rawMeses);

    inputPrevEdad.classList.remove("input-invalid");
    inputPrevMeses.classList.remove("input-invalid");

    if (!rawEdad || Number.isNaN(edadNum) || edadNum < 1 || edadNum > 120) {
      inputPrevEdad.classList.add("input-invalid");
      errorFormPrev.textContent =
        "Por favor ingresa una edad válida entre 1 y 120 años. Tus datos ingresados se han conservado.";
      errorFormPrev.hidden = false;
      inputPrevEdad.focus();
      return;
    }

    if (!rawMeses || Number.isNaN(mesesNum) || mesesNum < 0 || mesesNum > 240) {
      inputPrevMeses.classList.add("input-invalid");
      errorFormPrev.textContent =
        "Por favor ingresa una cantidad de meses válida (0 a 240). Tus datos ingresados se han conservado.";
      errorFormPrev.hidden = false;
      inputPrevMeses.focus();
      return;
    }

    errorFormPrev.hidden = true;
    prevEdadActual = edadNum;
    prevMesesActual = mesesNum;

    if (prevEdadActual >= 45) {
      tituloIaChequeo.textContent = "Perfil lipídico + Glucosa";
      descIaChequeo.textContent = `Chequeo preventivo completo recomendado a partir de los 45 años (Edad: ${prevEdadActual} años).`;
    } else {
      tituloIaChequeo.textContent = "Perfil lipídico";
      descIaChequeo.textContent = `Análisis de sangre simple para revisar colesterol y triglicéridos (Edad: ${prevEdadActual} años).`;
    }

    formEditarChequeo.hidden = true;
    announce("Datos actualizados y recomendación recalculada.");
    btnEditarDatosPrev.focus();
  });

  btnDescartarSugerencia.addEventListener("click", () => {
    chequeoActivoView.hidden = true;
    chequeoDescartadoView.hidden = false;
    announce("Sugerencia de chequeo descartada.");
    btnRestaurarIa.focus();
  });

  btnRestaurarIa.addEventListener("click", () => {
    chequeoDescartadoView.hidden = true;
    chequeoActivoView.hidden = false;
    announce("Sugerencia de chequeo restaurada.");
    btnPorquePrev.focus();
  });

  // Reserva en Prevención con bloqueo al completar paso 3
  const btnReservarClinica = document.getElementById("btn-reservar-clinica");
  const pasoActualEl = document.getElementById("paso-actual");
  const borradorEstadoEl = document.getElementById("borrador-estado");
  const progressBar = document.getElementById("reserva-progressbar");
  const stepBoxes = document.querySelectorAll("#reserva-progressbar .step-box");
  let reservaPaso = 1;

  btnReservarClinica.addEventListener("click", () => {
    if (reservaPaso >= 3) return;
    reservaPaso += 1;
    pasoActualEl.textContent = String(reservaPaso);
    progressBar.setAttribute("aria-valuenow", String(reservaPaso));
    progressBar.setAttribute("aria-label", `Progreso de reserva: paso ${reservaPaso} de 3`);

    const filledCount = reservaPaso * 2;
    stepBoxes.forEach((box, idx) => {
      box.classList.toggle("filled", idx < filledCount);
    });

    if (reservaPaso === 3) {
      borradorEstadoEl.textContent = "Reserva confirmada ✓";
      btnReservarClinica.textContent = "Cita lista ✓";
      btnReservarClinica.disabled = true;
      announce("Reserva confirmada en Clínica A para hoy a las 5 pm.");
    } else {
      borradorEstadoEl.textContent = "Borrador guardado ✓";
      btnReservarClinica.textContent = "Confirmar paso 3";
      announce(`Avanzaste al paso ${reservaPaso} de 3. Borrador guardado.`);
    }
  });

  /* ========================================================================
     4. SIMULACIÓN 2: IA SIMULADA - LECTURA EN VOZ DE RESULTADOS (CRÓNICOS)
     ======================================================================== */
  const screenCronicos = document.getElementById("screen-cronicos");
  const btnToggleFont = document.getElementById("btn-toggle-font");
  const btnTomado = document.getElementById("btn-tomado");
  const btnActivarVoz = document.getElementById("btn-activar-voz");
  const btnDetenerVoz = document.getElementById("btn-detener-voz");
  const textoExplicacionIa = document.getElementById("texto-explicacion-ia");
  const audioStatusBar = document.getElementById("audio-status-bar");

  let simulatedVoiceTimer = null;

  function stopVoiceReading() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (simulatedVoiceTimer) {
      window.clearTimeout(simulatedVoiceTimer);
      simulatedVoiceTimer = null;
    }
    if (audioStatusBar) audioStatusBar.hidden = true;
    if (btnActivarVoz) btnActivarVoz.disabled = false;
    if (btnDetenerVoz) btnDetenerVoz.disabled = true;
  }

  btnToggleFont.addEventListener("click", () => {
    const enlarged = screenCronicos.classList.toggle("font-enlarged");
    btnToggleFont.setAttribute("aria-pressed", String(enlarged));
    announce(enlarged ? "Tamaño de letra aumentado." : "Tamaño de letra normal.");
  });

  btnTomado.addEventListener("click", () => {
    const isTaken = btnTomado.getAttribute("aria-pressed") === "true";
    const nextState = !isTaken;
    btnTomado.setAttribute("aria-pressed", String(nextState));
    btnTomado.classList.toggle("is-taken", nextState);
    btnTomado.textContent = nextState ? "✓ Tomado hoy a las 8:02" : "✓ Tomado";
    announce(
      nextState
        ? "Medicamento Losartán marcado como tomado."
        : "Marca de medicamento tomada desactivada."
    );
  });

  btnActivarVoz.addEventListener("click", () => {
    stopVoiceReading();

    audioStatusBar.hidden = false;
    btnActivarVoz.disabled = true;
    btnDetenerVoz.disabled = false;
    announce("Lectura en voz activada.");

    const texto = textoExplicacionIa.textContent.trim();

    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(texto);
      utterance.lang = "es-ES";
      utterance.rate = 0.92;
      utterance.onend = () => stopVoiceReading();
      utterance.onerror = () => stopVoiceReading();
      window.speechSynthesis.speak(utterance);
    }

    simulatedVoiceTimer = window.setTimeout(() => {
      stopVoiceReading();
      announce("Lectura en voz finalizada.");
    }, 6500);
  });

  btnDetenerVoz.addEventListener("click", () => {
    stopVoiceReading();
    announce("Lectura en voz detenida.");
    btnActivarVoz.focus();
  });

  /* ========================================================================
     5. PANTALLA 3: CUIDADORES (ESCRITORIO)
     ======================================================================== */
  const familyData = {
    ana: {
      calendarTitle: "Calendario de Ana",
      appointments: [
        { time: "Lun 10:00", detail: "Vacuna" },
        { time: "Jue 16:00", detail: "Control pediátrico" }
      ],
      vaccinesSummary: "Ana (5 años): Refuerzo DTP y Triple Viral al día ✓.",
      patientName: "Ana",
      medName: "Amoxicilina 250 mg",
      medFreq: "cada 8 horas"
    },
    luis: {
      calendarTitle: "Calendario de Luis",
      appointments: [
        { time: "Mar 09:30", detail: "Control dental" },
        { time: "Vie 15:00", detail: "Chequeo de vista" }
      ],
      vaccinesSummary: "Luis (8 años): Esquema escolar completo ✓. Próxima dosis anual en otoño.",
      patientName: "Luis",
      medName: "Loratadina 5 ml",
      medFreq: "cada 24 horas"
    },
    papa: {
      calendarTitle: "Calendario de Papá",
      appointments: [
        { time: "Mié 08:30", detail: "Análisis de sangre" },
        { time: "Sáb 11:00", detail: "Cardiología" }
      ],
      vaccinesSummary: "Papá (72 años): Influenza anual aplicada ✓. Neumococo vigente ✓.",
      patientName: "Papá",
      medName: "Losartán 50 mg",
      medFreq: "cada mañana"
    }
  };

  const profileChips = document.querySelectorAll(".profile-chip");
  const tituloCalendarioFamiliar = document.getElementById("titulo-calendario-familiar");
  const listaCitasFamiliar = document.getElementById("lista-citas-familiar");
  const btnConfirmarCita = document.getElementById("btn-confirmar-cita");
  const cardComprobante = document.getElementById("card-comprobante");
  const textoComprobante = document.getElementById("texto-comprobante");
  const detalleComprobante = document.getElementById("detalle-comprobante");

  const recetaPaciente = document.getElementById("receta-paciente");
  const recetaMedicamento = document.getElementById("receta-medicamento");
  const estadoRecetaBadge = document.getElementById("estado-receta-badge");
  const panelRevisarReceta = document.getElementById("panel-revisar-receta");
  const formCorregirReceta = document.getElementById("form-corregir-receta");
  const inputMedNombre = document.getElementById("input-med-nombre");
  const inputMedFrecuencia = document.getElementById("input-med-frecuencia");
  const errorFormReceta = document.getElementById("error-form-receta");

  const btnRevisarReceta = document.getElementById("btn-revisar-receta");
  const btnCorregirReceta = document.getElementById("btn-corregir-receta");
  const btnCancelarReceta = document.getElementById("btn-cancelar-receta");
  const btnConfirmarReceta = document.getElementById("btn-confirmar-receta");
  const inputFotoReceta = document.getElementById("input-foto-receta");
  const labelSubirFoto = document.getElementById("label-subir-foto");

  let currentMemberKey = "ana";
  let receiptCounter = 123;
  let isBookingLocked = false;

  function renderFamilyMember(memberKey) {
    const data = familyData[memberKey];
    if (!data) return;
    currentMemberKey = memberKey;

    profileChips.forEach((chip) => {
      const active = chip.dataset.member === memberKey;
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", String(active));
    });

    tituloCalendarioFamiliar.textContent = data.calendarTitle;
    listaCitasFamiliar.innerHTML = data.appointments
      .map((item) => `<li><strong>${item.time}</strong> · ${item.detail}</li>`)
      .join("");

    isBookingLocked = false;
    btnConfirmarCita.disabled = false;
    btnConfirmarCita.textContent = "Confirmar cita";
    cardComprobante.hidden = true;

    recetaPaciente.textContent = data.patientName;
    recetaMedicamento.textContent = `${data.medName} — ${data.medFreq}`;
    inputMedNombre.value = data.medName;
    inputMedFrecuencia.value = data.medFreq;

    panelRevisarReceta.hidden = true;
    formCorregirReceta.hidden = true;
    errorFormReceta.hidden = true;
    estadoRecetaBadge.textContent = "Pendiente de revisión";
    estadoRecetaBadge.classList.remove("confirmed");
    btnConfirmarReceta.disabled = false;
    btnConfirmarReceta.textContent = "Confirmar";

    announce(`Perfil activo: ${data.patientName}.`);
  }

  profileChips.forEach((chip) => {
    chip.addEventListener("click", () => renderFamilyMember(chip.dataset.member));
  });

  btnConfirmarCita.addEventListener("click", () => {
    if (isBookingLocked) return;
    isBookingLocked = true;
    btnConfirmarCita.disabled = true;
    btnConfirmarCita.textContent = "Cita confirmada ✓";

    receiptCounter += 1;
    const member = familyData[currentMemberKey];
    textoComprobante.textContent = `Comprobante N° ${receiptCounter} ✓`;
    detalleComprobante.textContent = `Cita de ${member.patientName} (${member.appointments[0].time} · ${member.appointments[0].detail}) registrada. Envío único protegido contra doble clic.`;
    cardComprobante.hidden = false;

    announce(`Cita confirmada. Comprobante número ${receiptCounter} generado.`);
  });

  labelSubirFoto.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputFotoReceta.click();
    }
  });

  inputFotoReceta.addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const detectedName = "Paracetamol 120 mg/5 ml";
    const detectedFreq = "cada 6 horas si hay fiebre";

    recetaMedicamento.textContent = `${detectedName} — ${detectedFreq} (Archivo: ${file.name})`;
    inputMedNombre.value = detectedName;
    inputMedFrecuencia.value = detectedFreq;
    estadoRecetaBadge.textContent = "Leída por IA simulada";
    estadoRecetaBadge.classList.remove("confirmed");
    btnConfirmarReceta.disabled = false;
    btnConfirmarReceta.textContent = "Confirmar";
    panelRevisarReceta.hidden = false;

    announce("Receta escaneada por IA simulada. Revisa los datos antes de confirmar.");
  });

  btnRevisarReceta.addEventListener("click", () => {
    const willShow = panelRevisarReceta.hidden;
    panelRevisarReceta.hidden = !willShow;
    announce(
      willShow
        ? "Panel de revisión de receta abierto."
        : "Panel de revisión de receta cerrado."
    );
  });

  btnCorregirReceta.addEventListener("click", () => {
    errorFormReceta.hidden = true;
    inputMedNombre.classList.remove("input-invalid");
    inputMedFrecuencia.classList.remove("input-invalid");
    formCorregirReceta.hidden = false;
    inputMedNombre.focus();
  });

  btnCancelarReceta.addEventListener("click", () => {
    formCorregirReceta.hidden = true;
    errorFormReceta.hidden = true;
    btnCorregirReceta.focus();
  });

  formCorregirReceta.addEventListener("submit", (event) => {
    event.preventDefault();

    const nombreVal = inputMedNombre.value.trim();
    const freqVal = inputMedFrecuencia.value.trim();

    inputMedNombre.classList.remove("input-invalid");
    inputMedFrecuencia.classList.remove("input-invalid");

    if (!nombreVal) {
      inputMedNombre.classList.add("input-invalid");
      errorFormReceta.textContent =
        "Escribe el nombre del medicamento y dosis. Los demás datos se conservan.";
      errorFormReceta.hidden = false;
      inputMedNombre.focus();
      return;
    }

    if (!freqVal) {
      inputMedFrecuencia.classList.add("input-invalid");
      errorFormReceta.textContent =
        "Escribe cada cuántas horas se toma. El medicamento ingresado se conserva.";
      errorFormReceta.hidden = false;
      inputMedFrecuencia.focus();
      return;
    }

    errorFormReceta.hidden = true;
    recetaMedicamento.textContent = `${nombreVal} — ${freqVal}`;
    estadoRecetaBadge.textContent = "Corregida por cuidador";
    estadoRecetaBadge.classList.remove("confirmed");
    formCorregirReceta.hidden = true;

    announce("Corrección guardada. Ahora puedes confirmar la receta.");
    btnConfirmarReceta.focus();
  });

  btnConfirmarReceta.addEventListener("click", () => {
    if (!formCorregirReceta.hidden) {
      errorFormReceta.textContent =
        "Guarda o cancela la corrección antes de confirmar la receta. Tus datos siguen aquí.";
      errorFormReceta.hidden = false;
      return;
    }

    btnConfirmarReceta.disabled = true;
    btnConfirmarReceta.textContent = "Confirmada ✓";
    estadoRecetaBadge.textContent = "Confirmada y guardada ✓";
    estadoRecetaBadge.classList.add("confirmed");
    panelRevisarReceta.hidden = true;

    receiptCounter += 1;
    textoComprobante.textContent = `Comprobante N° ${receiptCounter} ✓`;
    detalleComprobante.textContent = `Receta de ${recetaPaciente.textContent} (${recetaMedicamento.textContent}) guardada en su historial.`;
    cardComprobante.hidden = false;

    announce(`Receta de ${recetaPaciente.textContent} confirmada.`);
  });

  /* ========================================================================
     6. BARRAS INFERIORES DE CADA PANTALLA
     ======================================================================== */
  document.querySelectorAll(".bottom-nav").forEach((nav) => {
    const items = nav.querySelectorAll(".bottom-nav__item");
    items.forEach((btn) => {
      btn.addEventListener("click", () => {
        items.forEach((i) => i.classList.remove("active"));
        btn.classList.add("active");

        const subview = btn.dataset.subview;
        announce(`Sección ${subview} seleccionada.`);

        if (subview === "Prevenir") {
          highlightCard(document.getElementById("card-chequeo-ia"));
        } else if (subview === "Comparar") {
          document.getElementById("btn-comparar-clinicas").click();
        } else if (subview === "Reservar") {
          highlightCard(document.getElementById("card-reserva-prev"));
        } else if (subview === "Hoy") {
          highlightCard(document.getElementById("card-hoy-cronicos"));
        } else if (subview === "Resultado") {
          highlightCard(document.getElementById("card-resultado-cronicos"));
        } else if (subview === "Documentos") {
          openModal(
            "Mis documentos médicos",
            "• Receta activa: Losartán 50 mg (Dr. Carlos Mendoza)\n• Orden de examen: Perfil bioquímico en ayunas\n• Último control: Presión arterial estable"
          );
        } else if (subview === "Familia") {
          const firstChip = document.querySelector("#family-bar .profile-chip");
          if (firstChip) firstChip.focus();
        } else if (subview === "Calendario") {
          highlightCard(document.getElementById("card-calendario-cuidadores"));
        } else if (subview === "Vacunas") {
          const member = familyData[currentMemberKey];
          openModal(
            `Vacunas de ${member.patientName}`,
            member.vaccinesSummary
          );
        }
      });
    });
  });
});
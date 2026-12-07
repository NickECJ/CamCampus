document.addEventListener("DOMContentLoaded", () => {
  const horas = [
    "08:00",
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00",
    "19:00",
    "20:00",
  ];
  const horasFin = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00",
    "19:00",
    "20:00",
    "21:00",
  ];

  const MAX_HORAS_TOTALES = 2; // Máximo 2 horas (ya sea 1 reserva de 2h o 2 reservas de 1h)

  // Cargar reservas guardadas del estudiante (sincroniza buscar.html, reservas.html e index.html)
  function obtenerReservasGuardadas() {
    return JSON.parse(localStorage.getItem("camcampus_reservas")) || [];
  }

  function guardarReservas(lista) {
    localStorage.setItem("camcampus_reservas", JSON.stringify(lista));
  }

  function obtenerHorasConsumidas() {
    const reservas = obtenerReservasGuardadas();
    return reservas.reduce((total, r) => total + r.duracion, 0);
  }

  const equipos = [
    // --- MIRRORLESS ---
    {
      id: "sony-01",
      tipo: "mirrorless",
      modelo: "Sony Alpha a6400",
      etiqueta: "Sony Alpha a6400 - Cabina B (4K)",
      slots: ["O", "O", "O", "O", "O", "O", "O", "L", "L", "L", "L", "C", "C"],
    },
    {
      id: "sony-02",
      tipo: "mirrorless",
      modelo: "Sony Alpha a6400",
      etiqueta: "Sony Alpha a6400 #2 - Cabina B (4K)",
      slots: ["O", "O", "O", "O", "O", "O", "O", "O", "L", "L", "L", "C", "C"],
    },
    {
      id: "nikon-01",
      tipo: "mirrorless",
      modelo: "Nikon Z50",
      etiqueta: "Nikon Z50 Kit - Cabina A (Trípode)",
      slots: ["O", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O", "C", "C"],
    },
    {
      id: "fuji-01",
      tipo: "mirrorless",
      modelo: "Fujifilm X-T4",
      etiqueta: "Fujifilm X-T4 - Cabina A (Estabilizador)",
      slots: ["L", "L", "O", "O", "L", "L", "O", "O", "L", "L", "L", "C", "C"],
    },

    // --- DSLR ---
    {
      id: "canon-01",
      tipo: "dslr",
      modelo: "Canon EOS 90D",
      etiqueta: "Canon EOS 90D - Cabina A (50mm)",
      slots: ["O", "O", "O", "O", "O", "O", "L", "O", "O", "L", "L", "C", "C"],
    },
    {
      id: "canon-02",
      tipo: "dslr",
      modelo: "Canon EOS 90D",
      etiqueta: "Canon EOS 90D #2 - Cabina A (18-135mm)",
      slots: ["L", "L", "L", "O", "O", "L", "L", "L", "O", "O", "L", "C", "C"],
    },
    {
      id: "nikon-dslr-01",
      tipo: "dslr",
      modelo: "Nikon D7500",
      etiqueta: "Nikon D7500 - Cabina C (Teleobjetivo)",
      slots: ["O", "O", "L", "L", "L", "O", "O", "L", "L", "L", "L", "C", "C"],
    },

    // --- CINE ---
    {
      id: "bmpcc-01",
      tipo: "cine",
      modelo: "Blackmagic Pocket 4K",
      etiqueta: "Blackmagic Pocket 4K - Cabina B (Cine)",
      slots: ["O", "O", "O", "O", "O", "L", "O", "O", "L", "L", "L", "C", "C"],
    },
    {
      id: "sony-fx-01",
      tipo: "cine",
      modelo: "Sony FX30",
      etiqueta: "Sony FX30 Cinema - Cabina B (Rig + Audio)",
      slots: ["L", "L", "O", "O", "O", "L", "L", "L", "L", "O", "O", "C", "C"],
    },
  ];
  // Sincronizar en la matriz los bloques que el usuario ya reservó previamente
  function sincronizarOcupacionLocal() {
    const reservas = obtenerReservasGuardadas();
    reservas.forEach((res) => {
      const eq = equipos.find((e) => e.id === res.equipoId);
      if (eq && res.indices) {
        res.indices.forEach((idx) => {
          eq.slots[idx] = "O";
        });
      }
    });
  }

  sincronizarOcupacionLocal();

  // --- LÓGICA DE BUSCAR.HTML ---
  const selectTipo = document.getElementById("filtro-tipo");
  const selectModelo = document.getElementById("filtro-modelo");
  const inputFecha = document.getElementById("filtro-fecha");
  const fechaMostrada = document.getElementById("fecha-mostrada");
  const cuerpoMatriz = document.getElementById("cuerpo-matriz");
  const resumenDisponibilidad = document.getElementById(
    "resumen-disponibilidad",
  );
  const panelReserva = document.getElementById("panel-reserva-seleccionada");
  const detalleSeleccion = document.getElementById("detalle-seleccion");

  // Permite seleccionar hasta 2 bloques verdes (pueden ser contiguos o en distintos horarios/equipos)
  // Cada item: { equipoId: string, indice: number }
  let seleccionActual = [];

  if (cuerpoMatriz && selectTipo && selectModelo && inputFecha) {
    const hoyISO = "2026-12-07";
    inputFecha.min = hoyISO;
    inputFecha.value = hoyISO;

    function formatearFechaVisual(iso) {
      const [anio, mes, dia] = iso.split("-");
      return `${dia}/${mes}/${anio}`;
    }

    function poblarModelos() {
      const tipo = selectTipo.value;
      selectModelo.innerHTML =
        '<option value="todos">Todos los modelos</option>';
      const modelosUnicos = [
        ...new Set(
          equipos
            .filter((eq) => tipo === "todos" || eq.tipo === tipo)
            .map((eq) => eq.modelo),
        ),
      ];

      modelosUnicos.forEach((mod) => {
        const opt = document.createElement("option");
        opt.value = mod;
        opt.textContent = mod;
        selectModelo.appendChild(opt);
      });
    }

    function limpiarSeleccion() {
      seleccionActual = [];
      document.querySelectorAll(".btn-celda.seleccionada").forEach((b) => {
        b.classList.remove("seleccionada");
        b.setAttribute("aria-pressed", "false");
      });
      panelReserva.hidden = true;
    }

    function manejarClicBloque(equipo, indice) {
      // Protección 1: Nunca permitir seleccionar un bloque ocupado o cerrado
      if (equipo.slots[indice] !== "L") return;

      const horasYaReservadas = obtenerHorasConsumidas();
      const cupoDisponible = MAX_HORAS_TOTALES - horasYaReservadas;

      // Protección 2: Si ya consumió sus 2 horas/reservas máximas, bloquear nuevas selecciones
      if (cupoDisponible <= 0) {
        alert(
          "Has alcanzado el límite máximo de 2 horas reservadas (o 2 reservas de 1 hora). Cancela una reserva activa en 'Mis reservas' para liberar cupo.",
        );
        return;
      }

      // Verificar si el bloque ya estaba seleccionado para deseleccionarlo
      const posExistente = seleccionActual.findIndex(
        (item) => item.equipoId === equipo.id && item.indice === indice,
      );

      if (posExistente !== -1) {
        seleccionActual.splice(posExistente, 1);
        actualizarVistaSeleccion();
        return;
      }

      // Protección 3: Evitar seleccionar más bloques que el cupo restante (máx 2 h en total)
      if (seleccionActual.length >= cupoDisponible) {
        alert(
          `Solo puedes seleccionar un máximo de ${cupoDisponible} ${cupoDisponible === 1 ? "hora" : "horas"} más según tu límite permitido.`,
        );
        return;
      }

      seleccionActual.push({ equipoId: equipo.id, indice });
      actualizarVistaSeleccion();
    }

    function actualizarVistaSeleccion() {
      document.querySelectorAll(".btn-celda").forEach((btn) => {
        const eqId = btn.dataset.equipoId;
        const idx = Number(btn.dataset.indice);
        const marcado = seleccionActual.some(
          (s) => s.equipoId === eqId && s.indice === idx,
        );

        btn.classList.toggle("seleccionada", marcado);
        btn.setAttribute("aria-pressed", marcado ? "true" : "false");
      });

      if (seleccionActual.length === 0) {
        panelReserva.hidden = true;
        return;
      }

      // Ordenar por equipo y hora
      seleccionActual.sort(
        (a, b) => a.equipoId.localeCompare(b.equipoId) || a.indice - b.indice,
      );

      // Determinar si es 1 reserva de 2h contiguas o reservas separadas de 1h
      const esContiguaMismoEquipo =
        seleccionActual.length === 2 &&
        seleccionActual[0].equipoId === seleccionActual[1].equipoId &&
        Math.abs(seleccionActual[0].indice - seleccionActual[1].indice) === 1;

      let resumenHTML = `<strong>Fecha:</strong> ${formatearFechaVisual(inputFecha.value)}<br>`;

      if (esContiguaMismoEquipo) {
        const eq = equipos.find((e) => e.id === seleccionActual[0].equipoId);
        const inicio = horas[seleccionActual[0].indice];
        const fin = horasFin[seleccionActual[1].indice];
        resumenHTML += `<strong>1 Reserva continua (2 horas):</strong> ${eq.etiqueta} de <strong>${inicio} a ${fin}</strong>`;
      } else {
        resumenHTML += `<strong>${seleccionActual.length} ${seleccionActual.length === 1 ? "Reserva" : "Reservas"} de 1 hora:</strong><ul>`;
        seleccionActual.forEach((item) => {
          const eq = equipos.find((e) => e.id === item.equipoId);
          resumenHTML += `<li>${eq.etiqueta}: <strong>${horas[item.indice]} a ${horasFin[item.indice]}</strong></li>`;
        });
        resumenHTML += `</ul>`;
      }

      detalleSeleccion.innerHTML = resumenHTML;
      panelReserva.hidden = false;
    }

    function renderizarMatriz() {
      const tipo = selectTipo.value;
      const modelo = selectModelo.value;
      const fecha = inputFecha.value;

      fechaMostrada.textContent = formatearFechaVisual(fecha);
      cuerpoMatriz.innerHTML = "";
      limpiarSeleccion();

      const filtrados = equipos.filter((eq) => {
        const coincideTipo = tipo === "todos" || eq.tipo === tipo;
        const coincideModelo = modelo === "todos" || eq.modelo === modelo;
        return coincideTipo && coincideModelo;
      });

      let totalOpcionesLibres = 0;

      filtrados.forEach((eq) => {
        const tr = document.createElement("tr");

        const tdNombre = document.createElement("td");
        tdNombre.className = "col-fija";
        tdNombre.textContent = eq.etiqueta;
        tr.appendChild(tdNombre);

        eq.slots.forEach((estado, index) => {
          const td = document.createElement("td");
          td.className = "celda-bloque";

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn-celda";
          btn.dataset.equipoId = eq.id;
          btn.dataset.indice = index;

          if (estado === "L") {
            totalOpcionesLibres++;
            btn.classList.add("libre");
            btn.setAttribute("aria-pressed", "false");
            btn.setAttribute(
              "aria-label",
              `${eq.etiqueta} disponible de ${horas[index]} a ${horasFin[index]}`,
            );
            btn.addEventListener("click", () => manejarClicBloque(eq, index));
          } else if (estado === "O") {
            btn.classList.add("ocupado");
            btn.disabled = true;
            btn.setAttribute(
              "aria-label",
              `${eq.etiqueta} ocupado a las ${horas[index]}`,
            );
          } else {
            btn.classList.add("cerrado");
            btn.disabled = true;
            btn.setAttribute("aria-label", "Laboratorio cerrado");
          }

          td.appendChild(btn);
          tr.appendChild(td);
        });

        cuerpoMatriz.appendChild(tr);
      });

      const cupoRestante = MAX_HORAS_TOTALES - obtenerHorasConsumidas();
      resumenDisponibilidad.textContent = `Existen ${totalOpcionesLibres} bloques disponibles. Cupo restante del estudiante: ${cupoRestante} de ${MAX_HORAS_TOTALES} horas.`;
    }

    selectTipo.addEventListener("change", () => {
      poblarModelos();
      renderizarMatriz();
    });
    selectModelo.addEventListener("change", renderizarMatriz);
    inputFecha.addEventListener("change", renderizarMatriz);

    document
      .getElementById("btn-dia-anterior")
      .addEventListener("click", () => {
        const d = new Date(inputFecha.value + "T00:00:00");
        d.setDate(d.getDate() - 1);
        const nueva = d.toISOString().split("T")[0];
        if (nueva >= inputFecha.min) {
          inputFecha.value = nueva;
          renderizarMatriz();
        }
      });

    document
      .getElementById("btn-dia-siguiente")
      .addEventListener("click", () => {
        const d = new Date(inputFecha.value + "T00:00:00");
        d.setDate(d.getDate() + 1);
        inputFecha.value = d.toISOString().split("T")[0];
        renderizarMatriz();
      });

    document
      .getElementById("btn-confirmar-matriz")
      .addEventListener("click", () => {
        if (seleccionActual.length === 0) return;

        const reservasActuales = obtenerReservasGuardadas();
        const fechaTexto = formatearFechaVisual(inputFecha.value);

        const esContiguaMismoEquipo =
          seleccionActual.length === 2 &&
          seleccionActual[0].equipoId === seleccionActual[1].equipoId &&
          Math.abs(seleccionActual[0].indice - seleccionActual[1].indice) === 1;

        if (esContiguaMismoEquipo) {
          const eq = equipos.find((e) => e.id === seleccionActual[0].equipoId);
          const indices = [
            seleccionActual[0].indice,
            seleccionActual[1].indice,
          ];
          reservasActuales.push({
            id: "RES-" + Date.now(),
            equipoId: eq.id,
            equipoNombre: eq.etiqueta,
            fecha: fechaTexto,
            horario: `${horas[indices[0]]} a ${horasFin[indices[1]]}`,
            duracion: 2,
            indices,
          });
          indices.forEach((idx) => (eq.slots[idx] = "O"));
        } else {
          seleccionActual.forEach((item, i) => {
            const eq = equipos.find((e) => e.id === item.equipoId);
            reservasActuales.push({
              id: "RES-" + (Date.now() + i),
              equipoId: eq.id,
              equipoNombre: eq.etiqueta,
              fecha: fechaTexto,
              horario: `${horas[item.indice]} a ${horasFin[item.indice]}`,
              duracion: 1,
              indices: [item.indice],
            });
            eq.slots[item.indice] = "O";
          });
        }

        guardarReservas(reservasActuales);
        alert(
          "¡Reserva registrada con éxito! Puedes consultarla o cancelarla en 'Mis reservas'.",
        );
        renderizarMatriz();
      });

    document
      .getElementById("btn-cancelar-seleccion")
      .addEventListener("click", limpiarSeleccion);

    poblarModelos();
    renderizarMatriz();
  }

  // --- LÓGICA DE RESERVAS.HTML (Renderizado dinámico y cancelaciones) ---
  const listaReservasContenedor = document.getElementById("lista-reservas");
  if (listaReservasContenedor) {
    function renderizarReservasUsuario() {
      const reservas = obtenerReservasGuardadas();
      listaReservasContenedor.innerHTML = "";

      if (reservas.length === 0) {
        listaReservasContenedor.innerHTML = `
          <div class="alerta-estado">
            <p>No tienes reservas activas en este momento. Tienes <strong>2 horas disponibles</strong> para reservar en <a href="buscar.html">Buscar</a>.</p>
          </div>
        `;
        return;
      }

      reservas.forEach((res) => {
        const articulo = document.createElement("article");
        articulo.className = "item-reserva";
        articulo.innerHTML = `
          <div class="reserva-info">
            <span class="insignia activa">Préstamo Activo (${res.duracion} h)</span>
            <h3>${res.equipoNombre}</h3>
            <p><strong>Código:</strong> #${res.id}</p>
            <p><strong>Fecha:</strong> ${res.fecha} — <strong>Horario:</strong> ${res.horario}</p>
          </div>
          <div class="reserva-acciones">
            <button type="button" class="btn btn-peligro btn-cancelar-dinamica" data-id="${res.id}">Cancelar reserva</button>
          </div>
        `;
        listaReservasContenedor.appendChild(articulo);
      });

      document.querySelectorAll(".btn-cancelar-dinamica").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (
            confirm(
              "¿Confirmas que deseas cancelar esta reserva? El horario quedará disponible nuevamente.",
            )
          ) {
            const nuevas = obtenerReservasGuardadas().filter(
              (r) => r.id !== btn.dataset.id,
            );
            guardarReservas(nuevas);
            renderizarReservasUsuario();
          }
        });
      });
    }

    renderizarReservasUsuario();
  }

  // --- ACTUALIZAR CONTADOR EN INDEX.HTML ---
  const contadorCupoIndex = document.getElementById("contador-cupo");
  if (contadorCupoIndex) {
    const usadas = obtenerHorasConsumidas();
    contadorCupoIndex.textContent = `${usadas} ${usadas === 1 ? "hora reservada" : "horas reservadas"}`;
  }
});

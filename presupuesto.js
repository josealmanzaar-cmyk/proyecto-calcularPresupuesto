const mostrarUbicacion = document.getElementById("btnUbicacion");
const estadoUbicacion = document.getElementById("estadoUbicacion");
const datosViaje = document.getElementById("datosViaje");
const opciones = document.getElementById("selectDestino");
const inputPersonas = document.getElementById("inputPersonas");
const inputNoches = document.getElementById("inputNoches");
const selectPlan = document.getElementById("selectPlan");
const inputRendimiento = document.getElementById("inputRendimiento");

let miUbicacion = JSON.parse(localStorage.getItem('miUbicacion')) || null;
let presupuestoGuardado = JSON.parse(localStorage.getItem('ultimoPresupuesto')) || null;

const destinos = {
    comala: {
        nombre: "Comala",
        lat: 19.3228,
        lon: -103.7583,
        hotel: 850,
        comida: 350,
        entrada: 50
    },
    manzanillo: {
        nombre: "Manzanillo",
        lat: 19.0544,
        lon: -104.3188,
        hotel: 1200,
        comida: 500,
        entrada: 0
    },
    volcanes: {
        nombre: "Volcán y Nevado",
        lat: 19.5125,
        lon: -103.6175,
        hotel: 900,
        comida: 300,
        entrada: 110
    },
    cuyutlan: {
        nombre: "Cuyutlán",
        lat: 18.9189,
        lon: -104.0725,
        hotel: 750,
        comida: 400,
        entrada: 60
    },
    centro: {
        nombre: "Centro de Colima",
        lat: 19.2433,
        lon: -103.7247,
        hotel: 800,
        comida: 350,
        entrada: 40
    },
    lagunas: {
        nombre: "Ruta de las Lagunas",
        lat: 19.4186,
        lon: -103.6811,
        hotel: 950,
        comida: 350,
        entrada: 50
    },
    tecoman: {
        nombre: "Tecomán y Pascuales",
        lat: 18.8586,
        lon: -103.9636,
        hotel: 700,
        comida: 420,
        entrada: 0
    },
    arqueologia: {
        nombre: "La Campana / El Chanal",
        lat: 19.2667,
        lon: -103.7333,
        hotel: 800,
        comida: 300,
        entrada: 75
    },
    coquimatlan: {
        nombre: "Coquimatlán",
        lat: 19.2056,
        lon: -103.8089,
        hotel: 650,
        comida: 280,
        entrada: 60
    }
};

if (presupuestoGuardado) {
    estadoUbicacion.textContent = "Mostrando tu último presupuesto guardado:";
    dibujarTabla(presupuestoGuardado);
}

mostrarUbicacion.addEventListener('click', () => {
    estadoUbicacion.textContent = "Buscando tu ubicación...";

    navigator.geolocation.getCurrentPosition(
        pos => {
            miUbicacion = {
                lat: pos.coords.latitude,
                lon: pos.coords.longitude
            };
            localStorage.setItem('miUbicacion', JSON.stringify(miUbicacion));

            let elegido = opciones.value;
            let lugar = destinos[elegido];
            let personas = Number(inputPersonas.value);
            let noches = Number(inputNoches.value);
            let plan = selectPlan.value;
            let rendimiento = Number(inputRendimiento.value);

            let kmIda = medirKilometros(miUbicacion.lat, miUbicacion.lon, lugar.lat, lugar.lon);
            let viajeRedondo = kmIda * 2;

            let litros = viajeRedondo / rendimiento;
            let gastoGasolina = litros * 24.50;

            let factor = 1;
            if (plan === "economico") {
                factor = 0.7;
            } else if (plan === "premium") {
                factor = 1.6;
            }

            let dias = noches === 0 ? 1 : noches;

            let gastoHotel = lugar.hotel * noches * personas * factor;
            let gastoComida = lugar.comida * dias * personas * factor;
            let gastoEntradas = lugar.entrada * personas;
            let totalFinal = gastoGasolina + gastoHotel + gastoComida + gastoEntradas;

            let resumen = {
                destino: lugar.nombre,
                personas: personas,
                noches: noches,
                km: viajeRedondo.toFixed(1),
                litros: litros.toFixed(1),
                gasolina: gastoGasolina.toFixed(2),
                hotel: gastoHotel.toFixed(2),
                comida: gastoComida.toFixed(2),
                entradas: gastoEntradas.toFixed(2),
                total: totalFinal.toFixed(2)
            };

            localStorage.setItem('ultimoPresupuesto', JSON.stringify(resumen));

            estadoUbicacion.textContent = "Ubicación detectada: " + miUbicacion.lat.toFixed(4) + ", " + miUbicacion.lon.toFixed(4);
            dibujarTabla(resumen);
        },
        err => {
            estadoUbicacion.textContent = "No se pudo obtener tu ubicación: " + err.message;
        },
        { enableHighAccuracy: false, maximumAge: 60000 }
    );
});

function dibujarTabla(datos) {
    datosViaje.innerHTML = `
        <table class="tabla-presupuesto">
            <thead>
                <tr>
                    <th>Concepto (${datos.destino} - ${datos.personas} pers.)</th>
                    <th>Estimación</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Viaje redondo (ida y vuelta)</td>
                    <td>${datos.km} km (${datos.litros} litros)</td>
                </tr>
                <tr>
                    <td>Gasto en gasolina ($24.50/L)</td>
                    <td>$${datos.gasolina} MXN</td>
                </tr>
                <tr>
                    <td>Hospedaje (${datos.noches} noches)</td>
                    <td>$${datos.hotel} MXN</td>
                </tr>
                <tr>
                    <td>Comidas estimadas</td>
                    <td>$${datos.comida} MXN</td>
                </tr>
                <tr>
                    <td>Entradas y actividades</td>
                    <td>$${datos.entradas} MXN</td>
                </tr>
                <tr class="fila-total">
                    <td>PRESUPUESTO TOTAL</td>
                    <td>$${datos.total} MXN</td>
                </tr>
            </tbody>
        </table>
    `;
}

function medirKilometros(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1.25;
}

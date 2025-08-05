// script.js
const tipo = document.getElementById('tipo');
const dni = document.getElementById('dni');
const pasaporte = document.getElementById('pasaporte');
const otroDoc = document.getElementById('otroDoc');
const guardarBtn = document.getElementById('guardar');
const actualizarBtn = document.getElementById('actualizar');
const tabla = document.getElementById('tabla');

const nombre = document.getElementById('nombre');
const edad = document.getElementById('edad');
const direccion = document.getElementById('direccion');

const ce = document.getElementById('ce');


const telefono = document.getElementById('telefono');

//
const inputBusqueda = document.getElementById('busqueda');
const btnBuscar = document.getElementById('btnBuscar');
const btnLimpiar = document.getElementById('btnLimpiar');
//

let documentos = [];
let indexEditar = null;



tipo.addEventListener('change', () => {
  dni.disabled = pasaporte.disabled = otroDoc.disabled = true;
  dni.value = pasaporte.value = otroDoc.value = '';

  if (tipo.value === 'DNI') dni.disabled = false;
  if (tipo.value === 'Pasaporte') pasaporte.disabled = false;
  if (tipo.value === 'Otro') otroDoc.disabled = false;
});

guardarBtn.addEventListener('click', () => {
  const doc = obtenerDatosFormulario();
  if (!doc) return alert("Completa todos los campos correctamente.");

  documentos.push(doc);
  renderizarTabla();
  limpiarFormulario();
});

actualizarBtn.addEventListener('click', () => {
  const doc = obtenerDatosFormulario();
  if (!doc || indexEditar === null) return;

  documentos[indexEditar] = doc;
  indexEditar = null;
  renderizarTabla();
  limpiarFormulario();
  actualizarBtn.style.display = 'none';
  guardarBtn.style.display = 'inline-block';
});

function obtenerDatosFormulario() {
  const tipoDoc = tipo.value;
  const nombreVal = nombre.value.trim();
  const edadVal = edad.value.trim();
  const direccionVal = direccion.value.trim();
  const ceVal = ce.value.trim();
  const telefonoVal = telefono.value.trim();
  let numero = '';

  if (tipoDoc === 'DNI') numero = dni.value.trim();
  if (tipoDoc === 'Pasaporte') numero = pasaporte.value.trim();
  if (tipoDoc === 'Otro') numero = otroDoc.value.trim();

  if (!nombreVal || !edadVal || !direccionVal ||!ceVal || !telefono || !tipoDoc || !numero) return null;

  return {
    nombre: nombreVal, 
    edad: edadVal,
    direccion: direccionVal,
    ce : ceVal,
    telefono: telefonoVal,
    tipo: tipoDoc,
    numero
    
  };
}

function renderizarTabla() {
  tabla.innerHTML = '';
  documentos.forEach((doc, i) => {
    tabla.innerHTML += `
      <tr>
        <td>${doc.nombre}</td>
        <td>${doc.edad}</td>
        <td>${doc.direccion}</td>
        <td>${doc.ce}</td>
        <th>${doc.telefono}</td>
        <td>${doc.tipo}</td>
        <td>${doc.numero}</td>
        <td>
          <button class="edit" onclick="editar(${i})">Editar</button>
          <button class="delete" onclick="eliminar(${i})">Eliminar</button>
        </td>
      </tr>
    `;
  });
}

function limpiarFormulario() {
  nombre.value = edad.value = direccion.value = '';
  tipo.value = '';
  dni.value = pasaporte.value = otroDoc.value = '';
  dni.disabled = pasaporte.disabled = otroDoc.disabled = true;
}

window.editar = function (i) {
  const doc = documentos[i];

  nombre.value = doc.nombre;
  edad.value = doc.edad;
  direccion.value = doc.direccion;
  ce.value = doc.ce;
  telefono.value = doc.telefono;
  tipo.value = doc.tipo;
  tipo.dispatchEvent(new Event('change'));

  if (doc.tipo === 'DNI') dni.value = doc.numero;
  if (doc.tipo === 'Pasaporte') pasaporte.value = doc.numero;
  if (doc.tipo === 'Otro') otroDoc.value = doc.numero;

  indexEditar = i;
  guardarBtn.style.display = 'none';
  actualizarBtn.style.display = 'inline-block';
}

window.eliminar = function (i) {
  if (confirm("¿Deseas eliminar este registro?")) {
    documentos.splice(i, 1);
    renderizarTabla();
  }
};


//
btnBuscar.addEventListener('click', () => {
  const termino = inputBusqueda.value.toLowerCase();
  const filas = document.querySelectorAll('#tabla tr');

  filas.forEach(fila => {
    const textoFila = fila.innerText.toLowerCase();
    fila.style.display = textoFila.includes(termino) ? '' : 'none';
  });
});

// Búsqueda inmediata mientras se escribe
inputBusqueda.addEventListener('input', () => btnBuscar.click());

// Limpiar búsqueda
btnLimpiar.addEventListener('click', () => {
  inputBusqueda.value = '';
  const filas = document.querySelectorAll('#tabla tr');
  filas.forEach(fila => fila.style.display = '');
});
//
// PDF
document.getElementById('exportarPDF').addEventListener('click', () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 10;

  doc.setFontSize(12);
  doc.text("Lista de Clientes", 14, y);
  y += 10;

  document.querySelectorAll('#tabla tr').forEach((fila, i) => {
    const cols = Array.from(fila.querySelectorAll('td')).map(td => td.innerText);
    if (cols.length > 0) {
      doc.text(cols.join(" | "), 14, y);
      y += 8;
    }
  });

  doc.save("clientes.pdf");
});

// Excel
document.getElementById('exportarExcel').addEventListener('click', () => {
  const tabla = document.getElementById('tabla');
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.table_to_sheet(tabla);
  XLSX.utils.book_append_sheet(wb, ws, "Clientes");
  XLSX.writeFile(wb, "clientes.xlsx");
});

let pagina = 1;
const filasPorPagina = 5;

function mostrarPagina() {
  const filas = document.querySelectorAll('#tabla tr');
  filas.forEach((fila, i) => {
    fila.style.display = (i >= (pagina - 1) * filasPorPagina && i < pagina * filasPorPagina) ? '' : 'none';
  });
  document.getElementById('paginaActual').innerText = pagina;
}

function cambiarPagina(direccion) {
  const filas = document.querySelectorAll('#tabla tr');
  const totalPaginas = Math.ceil(filas.length / filasPorPagina);
  pagina += direccion;

  if (pagina < 1) pagina = 1;
  if (pagina > totalPaginas) pagina = totalPaginas;

  mostrarPagina();
}

mostrarPagina(); // Mostrar la primera vez


//Se valida la edad debe ser mayor de edad
document.getElementById('edad').addEventListener('input', function () {
  const edad = parseInt(this.value);
  const mensaje = document.getElementById('mensajeEdad');

  if (isNaN(edad)) {
    mensaje.textContent = "Por favor, ingresa tu edad.";
    this.classList.add('invalido');
  } else if (edad < 18) {
    mensaje.textContent = "Debes tener al menos 18 años.";
    this.classList.add('invalido');
  } else if (edad > 100) {
    mensaje.textContent = "Edad máxima permitida: 100 años.";
    this.classList.add('invalido');
  } else {
    mensaje.textContent = "";
    this.classList.remove('invalido');
  }
});


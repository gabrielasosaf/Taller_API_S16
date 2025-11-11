const API_USERS = 'https://randomuser.me/api/?results=8';
const userBtn = document.getElementById('btnUsuarios');
const container = document.getElementById('contenedor');
const modalBody = document.getElementById('modal');


//Función genérica de fetch
async function fetchData(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Error ${response.status}`);
        }

        data = await response.json();
        return data;

    } catch (error) {
        console.error('Error al obtener datos:', error);
        return null;
    }
}

// Función para obtener hora local usando el nombre de la ciudad
async function obtenerHoraPorCiudad(ciudad, pais) {
    try {
        const API_KEY = 'f6d193b2a18c449fa03102737250911';
        const q = `${ciudad}, ${pais}`;
        const urlLocalTime = `https://api.weatherapi.com/v1/timezone.json?key=${API_KEY}&q=${encodeURIComponent(q)}`;
        const urlWeather = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(q)}`;
        const dataLocalTime = await fetchData(urlLocalTime);
        const dataWeather = await fetchData(urlWeather);
        return {
            time: dataLocalTime.location.localtime,
            weather: dataWeather.current.condition.text,
            temperature: dataWeather.current.temp_c
        }

    } catch {
        console.warn(`Ciudad no encontrada: ${ciudad}, intentando solo país...`);
        try {
            //si falla, intenta con el país
            return await pedirTiempo(pais);
        } catch {
            console.error(`País no encontrado: ${pais}`);
            return 'No disponible';
        }
    }
}


//Cargar usuarios y mostrarlos
async function cargarUsuarios() {
    const data = await fetchData(API_USERS);
    if (!data) return;

    const users = data.results;
    showUsersInfo(users);
}

//Mostrar las tarjetas de usuario
function showUsersInfo(users) {
    container.innerHTML = ''; //Limpiar antes de insertar

    users.forEach((user, index) => {
        const name = `${user.name.first} ${user.name.last}`;
        container.innerHTML += `
      <div class="card m-2" style="width: 18rem;">
        <img class="card-img-top" src="${user.picture.large}" alt="Foto de ${user.name.first}">
        <div class="card-body">
          <h5 class="card-title text-dark">${name}</h5>
        </div>
        <ul class="list-group list-group-flush text-dark">
          <li class="list-group-item">Edad: ${user.dob.age}</li>
          <li class="list-group-item">Nacionalidad: ${user.nat}</li>
          <li class="list-group-item">Género: ${user.gender}</li>
        </ul>
        <button type="button" 
                class="btn btn-outline-dark btn-info-user" 
                data-index="${index}" 
                data-toggle="modal" 
                data-target="#ModalCenter">
          Más información
        </button>
      </div>
    `;
    });

    //Agregar listeners a los botones
    const infoButtons = document.querySelectorAll('.btn-info-user');
    infoButtons.forEach(btn => {
        btn.addEventListener('click', e => {
            const index = e.target.dataset.index;
            const selectedUser = users[index];

            // Guardar usuario en localStorage
            localStorage.setItem('usuarioSeleccionado', JSON.stringify(selectedUser));

            // Mostrar info en el modal
            showUserModal(selectedUser);
        });
    });
}

//Mostrar datos detallados en el modal
async function showUserModal(user) {
    try {
        const name = `${user.name.first} ${user.name.last}`;
        const location = `<br> ${user.location.city}, ${user.location.state},${user.location.country}`;
        const contactInfo = `<br> Teléfono: ${user.phone} <br> Celular: ${user.cell} <br> Email: ${user.email}`;
        modalBody.innerHTML = `
    <div class="card mx-auto" style="width: 25rem;">
      <img class="card-img-top" src="${user.picture.large}" alt="${user.name.first}">
      <div class="card-body">
        <h5 class="card-title fw-bold text-dark">${name}</h5>
      </div>
      <ul class="list-group list-group-flush text-dark">
        <li class="list-group-item">Edad: ${user.dob.age}</li>
        <li class="list-group-item">Nacionalidad: ${user.nat}</li>
        <li class="list-group-item">Género: ${user.gender}</li>
        <li class="list-group-item">Info de contacto: ${contactInfo}</li>
        <li class="list-group-item">Ubicación: ${location}</li>
        <li class="list-group-item">Estado del tiempo local: <br> ${(await obtenerHoraPorCiudad(user.location.city, user.location.country)).time},
        ${(await obtenerHoraPorCiudad(user.location.city, user.location.country)).weather},
        ${(await obtenerHoraPorCiudad(user.location.city, user.location.country)).temperature} °C</li>
      </ul>
    </div>
  `;
    } catch (error) {
        console.error('Error al mostrar el modal:', error);
    }
}

//Evento para cargar usuarios al hacer clic
userBtn.addEventListener('click', cargarUsuarios);


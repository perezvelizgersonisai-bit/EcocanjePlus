/* === SCRIPT GLOBAL DE ECOCANJE+ === */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. SISTEMA DE USUARIO (LA "BASE DE DATOS" FALSA) ---
    let currentUser;

    function initUser() {
        // Revisa si hay un usuario guardado en la memoria del navegador
        const userJSON = localStorage.getItem('ecoUser');
        if (userJSON) {
            currentUser = JSON.parse(userJSON);
        } else {
            // Si no hay, crea un usuario "desconectado"
            currentUser = {
                plan: 'ninguno',
                puntos: 0,
                isAdmin: false
            };
        }
        updateUI(); // Actualiza la página en cuanto se carga
    }

    function saveUser() {
        // Guarda el estado actual del usuario en la memoria
        localStorage.setItem('ecoUser', JSON.stringify(currentUser));
    }

    // --- 2. ACTUALIZACIÓN DE LA INTERFAZ (QUÉ MOSTRAR/OCULTAR) ---
    // Esta función se ejecuta en CADA página y actualiza el estado
    function updateUI() {
        const isLoggedIn = currentUser.plan !== 'ninguno';

        // --- A. Actualizar Barra Superior y Puntos (En todas las páginas) ---
        const userInfoBar = document.getElementById('user-info-bar');
        const userPlanDisplay = document.querySelectorAll('#user-plan-display');
        const userPuntosDisplay = document.querySelectorAll('#user-puntos-display');
        
        if (isLoggedIn) {
            userInfoBar.style.display = 'block';
            document.body.classList.add('bar-visible'); // Añade padding al body
            userPlanDisplay.forEach(el => el.innerText = currentUser.plan);
            userPuntosDisplay.forEach(el => el.innerText = currentUser.puntos);
        } else {
            userInfoBar.style.display = 'none';
            document.body.classList.remove('bar-visible'); // Quita el padding
        }

        // --- B. Actualizar Menú de Navegación (En todas las páginas) ---
        const navSuscripciones = document.getElementById('nav-suscripciones');
        const navPanel = document.getElementById('nav-panel');
        const navTienda = document.getElementById('nav-tienda');
        const navLogout = document.getElementById('nav-logout');

        if (navSuscripciones) {
            navSuscripciones.classList.toggle('hidden', isLoggedIn);
            navPanel.classList.toggle('hidden', !isLoggedIn);
            navTienda.classList.toggle('hidden', !isLoggedIn);
            navLogout.classList.toggle('hidden', !isLoggedIn);
        }

        // --- C. Lógica específica POR PÁGINA ---
        
        // Lógica para la página de Suscripciones
        const suscripcionView = document.getElementById('suscripcion-view');
        if (suscripcionView) {
            document.getElementById('suscripcion-loggedin-view').classList.toggle('hidden', !isLoggedIn);
            suscripcionView.classList.toggle('hidden', isLoggedIn);
        }

        // Lógica para la página de Panel
        const panelView = document.getElementById('panel-view');
        if (panelView) {
            panelView.classList.toggle('hidden', !isLoggedIn);
            document.getElementById('panel-logged-out-view').classList.toggle('hidden', isLoggedIn);
            
            if (isLoggedIn) {
                document.getElementById('puntos-display').innerText = currentUser.puntos;
                document.getElementById('plan-display').innerText = currentUser.plan;
                
                // Mostrar/Ocultar el panel de admin
                const adminPanel = document.getElementById('admin-panel');
                adminPanel.classList.toggle('hidden', !currentUser.isAdmin);
                
                // Mostrar/Ocultar mensaje de bonus
                const bonusMessage = document.getElementById('bonus-message');
                bonusMessage.classList.toggle('hidden', currentUser.plan !== 'premium');
            }
        }

        // Lógica para la página de Tienda
        const tiendaView = document.getElementById('tienda-view');
        if (tiendaView) {
            tiendaView.classList.toggle('hidden', !isLoggedIn);
            document.getElementById('tienda-logged-out-view').classList.toggle('hidden', isLoggedIn);
            
            if (isLoggedIn) {
                document.getElementById('puntos-display-tienda').innerText = currentUser.puntos;
                
                // Ocultar/Mostrar productos premium
                const premiumItems = document.querySelectorAll('.premium-only');
                premiumItems.forEach(item => {
                    item.classList.toggle('hidden', currentUser.plan !== 'premium');
                });
            }
        }
    }

    // --- 3. MANEJADORES DE EVENTOS (LOS CLICS) ---

    // -- A. Página de Suscripciones (Login)
    const btnGratis = document.getElementById('select-gratis');
    const btnPremium = document.getElementById('select-premium');

    if (btnGratis) {
        btnGratis.addEventListener('click', () => {
            currentUser.plan = 'gratis';
            currentUser.puntos = 50; // Puntos de bienvenida
            currentUser.isAdmin = false;
            saveUser();
            alert('¡Bienvenido al Plan Gratis! Has ganado 50 puntos de bienvenida.');
            window.location.href = 'panel.html'; // Redirige al panel
        });
    }

    if (btnPremium) {
        btnPremium.addEventListener('click', () => {
            currentUser.plan = 'premium';
            currentUser.puntos = 200; // Puntos de bienvenida Premium
            currentUser.isAdmin = false;
            saveUser();
            alert('¡Bienvenido al Plan Premium! Has ganado 200 puntos de bienvenida.');
            window.location.href = 'panel.html'; // Redirige al panel
        });
    }

    // -- B. Botón de Cerrar Sesión (Logout)
    const btnLogout = document.getElementById('logout-btn');
    if (btnLogout) {
        btnLogout.addEventListener('click', (e) => {
            e.preventDefault(); // Evita que el enlace '#' mueva la página
            localStorage.removeItem('ecoUser');
            currentUser = { plan: 'ninguno', puntos: 0, isAdmin: false };
            alert('Has cerrado sesión.');
            window.location.href = 'index.html'; // Redirige al inicio
        });
    }

    // -- C. Página de Tienda (Gastar Puntos)
    const botonesCanjear = document.querySelectorAll('.btn-canjear');
    botonesCanjear.forEach(button => {
        button.addEventListener('click', () => {
            const costo = parseInt(button.dataset.cost);
            
            if (currentUser.puntos >= costo) {
                currentUser.puntos -= costo;
                saveUser();
                updateUI();
                alert(`¡Canje exitoso! Has gastado ${costo} puntos. Te quedan ${currentUser.puntos}.`);
            } else {
                alert(`¡Puntos insuficientes! Necesitas ${costo} puntos pero solo tienes ${currentUser.puntos}.`);
            }
        });
    });

    // -- D. Panel de Administración (SOLO LÓGICA DE ADMIN)
    
    // Simular Entrega
    const btnAddPuntos = document.getElementById('add-puntos-btn');
    if (btnAddPuntos) {
        btnAddPuntos.addEventListener('click', () => {
            const materialSelect = document.getElementById('material-select');
            const basePuntos = parseInt(materialSelect.value);
            const multiplicador = (currentUser.plan === 'premium') ? 2 : 1;
            const puntosGanados = basePuntos * multiplicador;

            currentUser.puntos += puntosGanados;
            saveUser();
            updateUI();
            
            if (multiplicador === 2) {
                alert(`¡Puntos asignados! El usuario (premium) ganó ${basePuntos} x 2 = ${puntosGanados} puntos.`);
            } else {
                alert(`¡Puntos asignados! El usuario (gratis) ganó ${puntosGanados} puntos.`);
            }
        });
    }
    
    // Asignar Puntos Manuales
    const adminAddPoints = document.getElementById('admin-add-points');
    if (adminAddPoints) {
        adminAddPoints.addEventListener('click', () => {
            const pointsToAdd = parseInt(document.getElementById('admin-points').value);
            if (isNaN(pointsToAdd)) return;
            
            currentUser.puntos += pointsToAdd;
            saveUser();
            updateUI();
            alert(`Se han añadido ${pointsToAdd} puntos. Total: ${currentUser.puntos}`);
        });
    }

    // Cambiar Plan
    const adminTogglePremium = document.getElementById('admin-toggle-premium');
    if (adminTogglePremium) {
        adminTogglePremium.addEventListener('click', () => {
            currentUser.plan = currentUser.plan === 'premium' ? 'gratis' : 'premium';
            saveUser();
            updateUI();
            alert(`Estado premium cambiado a: ${currentUser.plan}`);
        });
    }

    // --- 4. ATAJO DE TECLADO PARA ADMIN (En todas las páginas) ---
    
    function toggleAdminMode() {
        // ***** MEJORA: AHORA ES UN TOGGLE *****
        currentUser.isAdmin = !currentUser.isAdmin; 
        saveUser();
        updateUI();
        alert('Modo Administrador: ' + (currentUser.isAdmin ? 'ACTIVADO' : 'DESACTIVADO'));
        
        // Si estamos en el panel, nos aseguramos de que se vea
        if (window.location.pathname.includes('panel.html')) {
            document.getElementById('admin-panel').classList.toggle('hidden', !currentUser.isAdmin);
        }
    }

    // Atajo de teclado (Ctrl+Shift+A)
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
            e.preventDefault();
            toggleAdminMode();
        }
    });

    // --- 5. INICIAR LA APLICACIÓN ---
    initUser();

});
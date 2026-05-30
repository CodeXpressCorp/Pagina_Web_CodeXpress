/**
 * CODEXPRESS - HIGH INTERACTIVITY & 3D NODE CANVAS
 * Lógica principal del front-end para efectos visuales premium
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initMobileMenu();
  initAmbientGlow();
  init3DCanvasParticles();
  initBentoInteractivity();
  initSmoothScrollSpy();
  initContactForm();
});

/* ==========================================================================
   1. NAVBAR SCROLL EFFECT
   ========================================================================== */
function initNavbarScroll() {
  const header = document.querySelector('header');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/* ==========================================================================
   2. MOBILE NAV MENU
   ========================================================================== */
function initMobileMenu() {
  const menuBtn = document.querySelector('.menu-btn');
  const navLinks = document.querySelector('.nav-links');
  const links = document.querySelectorAll('.nav-link');

  menuBtn.addEventListener('click', () => {
    menuBtn.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  links.forEach(link => {
    link.addEventListener('click', () => {
      menuBtn.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });
}

/* ==========================================================================
   3. CURSOR AMBIENT GLOW EFFECT
   ========================================================================== */
function initAmbientGlow() {
  const glow = document.querySelector('.ambient-glow');
  if (!glow) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Suavizado de movimiento (lerp)
  function updateGlow() {
    const ease = 0.08;
    currentX += (mouseX - currentX) * ease;
    currentY += (mouseY - currentY) * ease;

    glow.style.left = `${currentX}px`;
    glow.style.top = `${currentY}px`;

    requestAnimationFrame(updateGlow);
  }
  
  updateGlow();
}

/* ==========================================================================
   4. INTERACTIVE 3D PARTICLE NETWORK (HTML Canvas)
   ========================================================================== */
function init3DCanvasParticles() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const container = canvas.parentElement;

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  // Ajustar tamaño del canvas al cambiar tamaño de ventana
  window.addEventListener('resize', () => {
    width = canvas.width = container.clientWidth;
    height = canvas.height = container.clientHeight;
    initNodes();
  });

  const particleCount = 75;
  const connectionDistance = 110;
  let nodes = [];

  // Variables de interacción de rotación 3D (Drag to Rotate)
  let angleX = 0.002; // Rotación automática constante en X
  let angleY = 0.003; // Rotación automática constante en Y
  let targetAngleX = 0.002;
  let targetAngleY = 0.003;
  let isDragging = false;
  let previousMousePosition = { x: 0, y: 0 };

  // Variables del ratón para atracción/repulsión
  let mouse = {
    x: null,
    y: null,
    radius: 150
  };

  // Escuchar posición del ratón
  container.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    
    // Si arrastra el mouse, cambia la rotación 3D
    if (isDragging) {
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;
      targetAngleY = deltaX * 0.005;
      targetAngleX = -deltaY * 0.005;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    }
  });

  container.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
    isDragging = false;
    targetAngleX = 0.001;
    targetAngleY = 0.0015;
  });

  canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  // Clase de Nodos en 3D
  class Node {
    constructor() {
      // Coordenadas 3D locales (centro de rotación en 0,0,0)
      this.x3d = (Math.random() - 0.5) * (width * 0.7);
      this.y3d = (Math.random() - 0.5) * (height * 0.7);
      this.z3d = (Math.random() - 0.5) * 300;
      
      // Proyecciones 2D en pantalla
      this.x2d = 0;
      this.y2d = 0;
      
      // Velocidades de órbita 3D intrínsecas
      this.speedRotateX = (Math.random() - 0.5) * 0.0005;
      this.speedRotateY = (Math.random() - 0.5) * 0.0005;

      // Color e intensidad
      this.size = Math.random() * 2 + 1;
      this.color = 'rgba(0, 255, 204, ';
    }

    // Rotación 3D alrededor de los ejes X, Y, Z
    rotate(ax, ay) {
      // Rotar alrededor de X
      let cosX = Math.cos(ax + this.speedRotateX);
      let sinX = Math.sin(ax + this.speedRotateX);
      let y1 = this.y3d * cosX - this.z3d * sinX;
      let z1 = this.z3d * cosX + this.y3d * sinX;

      // Rotar alrededor de Y
      let cosY = Math.cos(ay + this.speedRotateY);
      let sinY = Math.sin(ay + this.speedRotateY);
      let x2 = this.x3d * cosY + z1 * sinY;
      let z2 = z1 * cosY - this.x3d * sinY;

      this.x3d = x2;
      this.y3d = y1;
      this.z3d = z2;
    }

    // Proyección de perspectiva 3D a coordenadas de Canvas 2D
    project() {
      // Foco (distancia de la cámara)
      const fov = 350;
      // Escalar basado en profundidad
      const scale = fov / (fov + this.z3d);
      
      this.x2d = (width / 2) + this.x3d * scale;
      this.y2d = (height / 2) + this.y3d * scale;
      
      // Interacción magnética del mouse (en coordenadas 2D de pantalla)
      if (mouse.x !== null && mouse.y !== null) {
        let dx = this.x2d - mouse.x;
        let dy = this.y2d - mouse.y;
        let dist = Math.hypot(dx, dy);
        
        if (dist < mouse.radius) {
          // Fuerza de repulsión interactiva
          let force = (mouse.radius - dist) / mouse.radius;
          this.x2d += (dx / dist) * force * 15;
          this.y2d += (dy / dist) * force * 15;
        }
      }
    }

    draw() {
      // Mapear transparencia de acuerdo a la profundidad Z (más lejos = más tenue)
      let alpha = (300 - this.z3d) / 600;
      alpha = Math.max(0.1, Math.min(alpha, 0.95));

      ctx.beginPath();
      ctx.arc(this.x2d, this.y2d, this.size * ((300 - this.z3d) / 300 + 0.5), 0, Math.PI * 2);
      ctx.fillStyle = this.color + alpha + ')';
      ctx.fill();
    }
  }

  function initNodes() {
    nodes = [];
    for (let i = 0; i < particleCount; i++) {
      nodes.push(new Node());
    }
  }

  initNodes();

  // Animación del renderizado
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Suavizado de la velocidad de rotación hacia el objetivo
    angleX += (targetAngleX - angleX) * 0.05;
    angleY += (targetAngleY - angleY) * 0.05;

    // Actualizar y proyectar nodos
    nodes.forEach(node => {
      node.rotate(angleX, angleY);
      node.project();
    });

    // Dibujar conexiones entre nodos cercanos
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        let n1 = nodes[i];
        let n2 = nodes[j];

        let dx = n1.x2d - n2.x2d;
        let dy = n1.y2d - n2.y2d;
        let dist = Math.hypot(dx, dy);

        if (dist < connectionDistance) {
          // Opacidad basada en la distancia y en el promedio de profundidad Z
          let opacity = (1 - (dist / connectionDistance)) * 0.25;
          let averageZ = (n1.z3d + n2.z3d) / 2;
          let depthOpacity = (300 - averageZ) / 600;
          opacity *= Math.max(0, Math.min(depthOpacity, 1));

          ctx.beginPath();
          ctx.moveTo(n1.x2d, n1.y2d);
          ctx.lineTo(n2.x2d, n2.y2d);
          
          // Gradiente de línea entre cian y mint
          ctx.strokeStyle = `rgba(0, 255, 204, ${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    // Dibujar los nodos sobre las líneas
    nodes.forEach(node => node.draw());

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   5. BENTO GRID SPOTLIGHT & 3D TILT EFFECT
   ========================================================================== */
function initBentoInteractivity() {
  const cards = document.querySelectorAll('.bento-card');
  
  cards.forEach(card => {
    // Inicializar propiedades personalizadas de ratón
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Asignar variables CSS de posición para el borde de gradiente spotlight
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${y}px`);

      // 3D Tilt Effect
      const cardWidth = rect.width;
      const cardHeight = rect.height;
      const centerX = cardWidth / 2;
      const centerY = cardHeight / 2;
      
      // Grados de rotación máximos (ej. 6 grados)
      const rotateX = ((centerY - y) / centerY) * 5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    // Resetear al salir
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}

/* ==========================================================================
   6. SMOOTH SCROLLSPY
   ========================================================================== */
function initSmoothScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  // Ajustar la posición de scroll al pulsar links (compensar el navbar)
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      
      if (href.startsWith('#')) {
        e.preventDefault();
        const targetSection = document.querySelector(href);
        if (targetSection) {
          const offsetTop = targetSection.offsetTop - 85;
          window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  // Resaltar link de navegación activo al hacer scroll
  window.addEventListener('scroll', () => {
    let scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + sectionId) {
            link.classList.add('active');
          }
        });
      }
    });
  });
}

/* ==========================================================================
   7. CONTACT FORM VALIDATION & INTERACTIVE STATE
   ========================================================================== */
function initContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  const inputs = form.querySelectorAll('.form-input');
  
  inputs.forEach(input => {
    // Mantener la etiqueta flotando si hay contenido al cargar la página
    if (input.value !== '') {
      input.classList.add('has-value');
    }

    input.addEventListener('blur', () => {
      if (input.value !== '') {
        input.classList.add('has-value');
      } else {
        input.classList.remove('has-value');
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Simulación de envío premium
    const submitBtn = form.querySelector('.btn-submit');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="animate-spin" width="20" height="20" fill="none" viewBox="0 0 24 24" style="margin-right: 8px; display: inline-block;">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" style="opacity: 0.25;"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" style="opacity: 0.75;"></path>
      </svg>
      Enviando Mensaje...
    `;

    setTimeout(() => {
      submitBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="margin-right: 8px; display: inline-block;">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        ¡Enviado con Éxito!
      `;
      submitBtn.style.background = 'linear-gradient(135deg, #00d2a7, #00ff88)';
      
      // Limpiar formulario
      form.reset();
      inputs.forEach(input => input.classList.remove('has-value'));

      // Restaurar botón después de unos segundos
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = '';
      }, 4000);
    }, 2000);
  });
}

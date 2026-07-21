document.addEventListener("DOMContentLoaded", async () => {
  initMobileNavigation();
  populateContactDetails();
  initScrollReveal();

  if (document.getElementById("featuredCategoriesGrid") || document.getElementById("featuredProductsGrid")) {
    await initHomePage();
  }

  if (document.getElementById("categoriesContainer") || document.getElementById("productSearch")) {
    await initProductsPage();
  }

  await renderFooterCategories();
  initContactForm();
  setCurrentYear();
  updateWhatsAppLinks();
});

function initMobileNavigation() {
  const toggle = document.getElementById("mobileToggle");
  const nav = document.getElementById("navLinks");

  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
    toggle.classList.toggle("open");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.classList.remove("open");
    });
  });
}

function setCurrentYear() {
  const yearElement = document.getElementById("year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

function populateContactDetails() {
  const footerPhone = document.getElementById("footerPhone");
  const footerEmail = document.getElementById("footerEmail");
  const footerWhatsapp = document.getElementById("footerWhatsapp");
  const contactPhone = document.getElementById("contactPhone");
  const contactEmail = document.getElementById("contactEmail");
  const contactAddress = document.getElementById("contactAddress");
  const floatingWhatsapp = document.getElementById("floatingWhatsapp");
  const ctaWhatsappBtn = document.getElementById("ctaWhatsappBtn");

  if (footerPhone) footerPhone.textContent = `Phone: ${BROXEL_CONFIG.phone}`;
  if (footerEmail) footerEmail.textContent = `Email: ${BROXEL_CONFIG.email}`;
  if (contactPhone) contactPhone.textContent = BROXEL_CONFIG.phone;
  if (contactEmail) contactEmail.textContent = BROXEL_CONFIG.email;
  if (contactAddress) contactAddress.textContent = BROXEL_CONFIG.address;

  const whatsappLink = getWhatsappLink();
  if (footerWhatsapp) footerWhatsapp.href = whatsappLink;
  if (floatingWhatsapp) floatingWhatsapp.href = whatsappLink;
  if (ctaWhatsappBtn) ctaWhatsappBtn.href = whatsappLink;
}

function updateWhatsAppLinks() {
  const links = document.querySelectorAll('[id$="Whatsapp"], .whatsapp-btn');
  links.forEach((link) => {
    if (!link.href || link.href.includes("#")) {
      link.href = getWhatsappLink();
    }
  });
}

function initContactForm() {
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (status) {
      status.className = "form-status success";
      status.textContent = "Thanks for reaching out. We will get back to you soon.";
    }
    form.reset();
  });
}

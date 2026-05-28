const budgetForm = document.getElementById("budget-form");
const budgetResult = document.getElementById("budget-result");
const leadForm = document.getElementById("lead-form");
const formNote = document.getElementById("form-note");
const leadWidgetForm = document.getElementById("lead-form-widget");
const formNoteWidget = document.getElementById("form-note-widget");
const leadWidget = document.getElementById("lead-widget");
const leadWidgetToggle = document.getElementById("lead-widget-toggle");
const leadWidgetClose = document.getElementById("lead-widget-close");

const baseByLocation = {
  adler: 4200,
  sochi: 4700,
  sirius: 5200,
  polyana: 6100
};

const stayFactor = {
  hotel: 1.2,
  apart: 1.0,
  mini: 0.85
};

const seasonFactor = {
  winter: 1.1,
  spring: 0.95,
  summer: 1.35,
  autumn: 1.0
};

function formatRub(value) {
  return new Intl.NumberFormat("ru-RU").format(Math.round(value)) + " рублей";
}

budgetForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const location = document.getElementById("location").value;
  const stay = document.getElementById("stay").value;
  const season = document.getElementById("season").value;
  const days = Number(document.getElementById("days").value);
  const people = Number(document.getElementById("people").value);

  const base = baseByLocation[location] || 0;
  const stayCoef = stayFactor[stay] || 1;
  const seasonCoef = seasonFactor[season] || 1;
  const total = base * stayCoef * seasonCoef * days * people;

  budgetResult.innerHTML = `Ваш примерный бюджет: <strong>${formatRub(total)}</strong>`;
});

function bindLeadForm(form, noteElement) {
  if (!form || !noteElement) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const nameInput = form.querySelector('input[name="name"], #name');
    const phoneInput = form.querySelector('input[name="phone"], #phone');
    const name = nameInput?.value.trim() || "";
    const phone = phoneInput?.value.trim() || "";

    if (!name || !phone) {
      noteElement.textContent = "Пожалуйста, заполните имя и телефон.";
      return;
    }

    noteElement.textContent = `${name}, заявка принята. Мы свяжемся с вами в ближайшее время.`;
    form.reset();
  });
}

bindLeadForm(leadForm, formNote);
bindLeadForm(leadWidgetForm, formNoteWidget);

function setupLeadWidget() {
  if (!leadWidget || !leadWidgetToggle || !leadWidgetClose) return;

  let autoOpened = false;
  const openWidget = () => leadWidget.classList.add("is-open");
  const closeWidget = () => leadWidget.classList.remove("is-open");

  leadWidgetToggle.addEventListener("click", () => {
    leadWidget.classList.toggle("is-open");
  });

  leadWidgetClose.addEventListener("click", closeWidget);

  window.addEventListener(
    "scroll",
    () => {
      if (autoOpened) return;
      if (window.scrollY > 500) {
        openWidget();
        autoOpened = true;
      }
    },
    { passive: true }
  );
}

setupLeadWidget();

/* legacy form handler preserved by bindLeadForm
leadForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();

  if (!name || !phone) {
    formNote.textContent = "Пожалуйста, заполните имя и телефон.";
    return;
  }

  formNote.textContent = `${name}, заявка принята. Мы свяжемся с вами в ближайшее время.`;
  leadForm.reset();
});
*/

const fallbackImages = [
  "https://xn--80apjjbbgbn2a0b.xn--p1ai/images/cache/jpg/e00b84992b168a7186e332b46945b838.jpg",
  "https://xn--80apjjbbgbn2a0b.xn--p1ai/images/cache/jpg/aa5068490cd0de3c6b6f064d1c847a7e.jpg",
  "https://xn--80apjjbbgbn2a0b.xn--p1ai/images/cache/jpg/ef68ead1405d9ad18277b263dfcc427b.jpg",
  "https://xn--80apjjbbgbn2a0b.xn--p1ai/images/cache/jpg/b3993d72ce38c8504ccdcecf74089a83.jpg",
  "https://xn--80apjjbbgbn2a0b.xn--p1ai/images/cache/jpg/d661f1d4e6453b34ac4c6f7ca2cb7dba.jpg"
];

function setupImageFallbacks() {
  const images = document.querySelectorAll("img");

  images.forEach((img, index) => {
    img.dataset.fallbackAttempt = "0";
    img.dataset.fallbackIndex = String(index % fallbackImages.length);

    img.addEventListener("error", () => {
      const attempt = Number(img.dataset.fallbackAttempt || 0);
      if (attempt >= fallbackImages.length) {
        img.style.background = "#eceffc";
        img.style.minHeight = "180px";
        img.alt = "Изображение временно недоступно";
        return;
      }

      const baseIndex = Number(img.dataset.fallbackIndex || 0);
      const nextIndex = (baseIndex + attempt) % fallbackImages.length;
      const nextSrc = fallbackImages[nextIndex];
      img.dataset.fallbackAttempt = String(attempt + 1);
      img.src = nextSrc;
    });
  });
}

setupImageFallbacks();

function setupScrollReveal() {
  const targets = document.querySelectorAll(
    ".section, .card, .compare-card, .prose h3, .prose p, .calc-form, .action-box"
  );

  targets.forEach((el) => el.classList.add("reveal"));
  document.body.classList.add("is-ready");

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function setupHeroParallax() {
  const hero = document.querySelector(".hero-gallery");
  if (!hero) return;

  const items = hero.querySelectorAll("img");
  if (!items.length) return;

  window.addEventListener("scroll", () => {
    const rect = hero.getBoundingClientRect();
    const viewport = window.innerHeight || 1;
    const progress = Math.max(-1, Math.min(1, (viewport - rect.top) / viewport - 0.5));

    items.forEach((img, index) => {
      const depth = (index + 1) * 8;
      img.style.transform = `translate3d(0, ${progress * depth}px, 0)`;
    });
  }, { passive: true });
}

setupScrollReveal();
setupHeroParallax();

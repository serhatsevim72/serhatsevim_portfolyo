document.documentElement.classList.add("js");

// Mobil menü
const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector(".nav-links");
menuButton.addEventListener("click", () => {
  const isOpen = menu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", isOpen);
});

// Koyu / açık tema (tercih tarayıcıda saklanır)
const themeButton = document.querySelector(".theme-toggle");
function setTheme(isDark) {
  document.body.classList.toggle("dark", isDark);
  themeButton.textContent = isDark ? "Açık tema" : "Koyu tema";
}
try {
  setTheme(localStorage.getItem("theme") === "dark");
} catch (error) {
  setTheme(false);
}
themeButton.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark");
  setTheme(isDark);
  try {
    localStorage.setItem("theme", isDark ? "dark" : "light");
  } catch (error) {
    // Depolama kapalıysa tema yalnızca bu sayfada geçerli olur.
  }
});

// Footer yılı ve yukarı çık düğmesi
document.querySelector(".year").textContent = new Date().getFullYear();
const topButton = document.querySelector(".to-top");
window.addEventListener("scroll", () => {
  topButton.classList.toggle("visible", window.scrollY > 250);
});
topButton.addEventListener("click", () => window.scrollTo({ top: 0 }));

// Ana sayfa: daktilo efekti
const typing = document.querySelector(".typing");
if (typing) {
  const words = typing.dataset.words.split("|");
  let wordIndex = 0;
  let length = 0;
  let deleting = false;

  function type() {
    const word = words[wordIndex];
    length += deleting ? -1 : 1;
    typing.textContent = word.slice(0, length);

    let delay = deleting ? 40 : 80;
    if (!deleting && length === word.length) {
      deleting = true;
      delay = 1500;
    } else if (deleting && length === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 300;
    }
    setTimeout(type, delay);
  }
  type();
}

// Projelerim: kategori filtresi
const filters = document.querySelectorAll(".filter");
filters.forEach((button) => {
  button.addEventListener("click", () => {
    filters.forEach((item) => {
      item.classList.toggle("active", item === button);
      item.setAttribute("aria-pressed", item === button);
    });
    document.querySelectorAll(".card").forEach((card) => {
      const filter = button.dataset.filter;
      const show = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden", !show);
    });
  });
});

// İletişim: form doğrulama
const form = document.querySelector("#contact-form");
if (form) {
  const fields = form.querySelectorAll("input, textarea");
  const status = document.querySelector("#form-status");
  const counter = document.querySelector("#count");
  const emailPattern = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

  function validate(field) {
    const value = field.value.trim();
    let message = "";
    if (value === "") {
      message = "Bu alan boş bırakılamaz.";
    } else if (field.type === "email" && !emailPattern.test(value)) {
      message = "Geçerli bir e-posta adresi girin (ör. ad@site.com).";
    }
    document.querySelector(`#${field.id}-error`).textContent = message;
    field.classList.toggle("invalid", message !== "");
    field.setAttribute("aria-invalid", message !== "");
    return message === "";
  }

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.classList.contains("invalid")) validate(field);
      if (field.id === "message") counter.textContent = field.value.length;
      status.textContent = "";
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalid = [...fields].filter((field) => !validate(field));

    if (invalid.length > 0) {
      status.textContent = "Lütfen işaretli alanları düzeltin.";
      status.className = "fail";
      invalid[0].focus();
      alert("Form gönderilemedi. Lütfen işaretli alanları düzeltin.");
      return;
    }

    form.reset();
    counter.textContent = "0";
    status.textContent = "Mesajınız başarıyla gönderildi. Teşekkürler!";
    status.className = "success";
  });
}

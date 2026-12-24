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

// Ortak yardımcılar (proje sayfaları)
function load(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : fallback;
  } catch (error) {
    return fallback;
  }
}
function save(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    // Depolama kapalıysa veriler yalnızca bu oturumda kalır.
  }
}
function createButton(text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "small";
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

// Proje 1: Yapılacaklar listesi
const todoForm = document.querySelector("#todo-form");
if (todoForm) {
  const input = document.querySelector("#todo-input");
  const list = document.querySelector("#todo-list");
  const info = document.querySelector("#todo-info");
  let tasks = load("tasks", []);

  function renderTasks() {
    list.replaceChildren();
    tasks.forEach((task, index) => {
      const item = document.createElement("li");
      item.classList.toggle("done", task.done);
      const text = document.createElement("span");
      text.textContent = task.text;
      item.append(
        text,
        createButton(task.done ? "Geri al" : "Tamamla", () => {
          task.done = !task.done;
          renderTasks();
        }),
        createButton("Sil", () => {
          tasks.splice(index, 1);
          renderTasks();
        }),
      );
      list.append(item);
    });
    info.textContent = `Kalan görev: ${tasks.filter((t) => !t.done).length}`;
    save("tasks", tasks);
  }

  todoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text === "") {
      info.textContent = "Lütfen bir görev yazın.";
      return;
    }
    tasks.push({ text, done: false });
    todoForm.reset();
    renderTasks();
  });
  renderTasks();
}

// Proje 2: Hesap makinesi
const screen = document.querySelector("#screen");
if (screen) {
  let current = "0";
  let previous = null;
  let operator = null;
  let startNew = false;

  const operations = {
    "+": (a, b) => a + b,
    "−": (a, b) => a - b,
    "×": (a, b) => a * b,
    "÷": (a, b) => (b === 0 ? null : a / b),
  };

  function calculate() {
    if (operator === null || startNew) return;
    const result = operations[operator](previous, Number(current));
    current =
      result === null ? "Sıfıra bölünemez" : String(Number(result.toFixed(8)));
    operator = null;
    previous = null;
  }

  function press(key) {
    if (current === "Sıfıra bölünemez") current = "0";
    if (/^\d$/.test(key)) {
      current = startNew || current === "0" ? key : current + key;
      startNew = false;
    } else if (key === ".") {
      if (startNew) current = "0";
      if (!current.includes(".")) current += ".";
      startNew = false;
    } else if (key === "C") {
      current = "0";
      previous = null;
      operator = null;
      startNew = false;
    } else if (key === "←") {
      current = current.slice(0, -1) || "0";
      if (current === "-") current = "0";
    } else if (key === "=") {
      calculate();
      startNew = true;
    } else {
      calculate();
      if (current !== "Sıfıra bölünemez") {
        previous = Number(current);
        operator = key;
      }
      startNew = true;
    }
    screen.textContent = current;
  }

  document.querySelectorAll(".key").forEach((button) => {
    button.addEventListener("click", () => press(button.dataset.key));
  });
}

// Proje 3: Kitap takip sistemi
const bookForm = document.querySelector("#book-form");
if (bookForm) {
  const titleInput = document.querySelector("#book-title");
  const authorInput = document.querySelector("#book-author");
  const search = document.querySelector("#book-search");
  const list = document.querySelector("#book-list");
  const info = document.querySelector("#book-info");
  let books = load("books", [
    { title: "Nutuk", author: "Mustafa Kemal Atatürk", lent: false },
    { title: "Kürk Mantolu Madonna", author: "Sabahattin Ali", lent: true },
  ]);

  function renderBooks() {
    const query = search.value.trim().toLocaleLowerCase("tr");
    const found = books.filter((book) =>
      `${book.title} ${book.author}`.toLocaleLowerCase("tr").includes(query),
    );
    list.replaceChildren();
    found.forEach((book) => {
      const item = document.createElement("li");
      const text = document.createElement("span");
      text.textContent = `${book.title} - ${book.author}`;
      item.append(
        text,
        createButton(book.lent ? "Ödünç verildi" : "Rafta", () => {
          book.lent = !book.lent;
          renderBooks();
        }),
        createButton("Sil", () => {
          books.splice(books.indexOf(book), 1);
          renderBooks();
        }),
      );
      list.append(item);
    });
    info.textContent = `${found.length} kitap listeleniyor.`;
    save("books", books);
  }

  bookForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    if (title === "" || author === "") {
      info.textContent = "Kitap adı ve yazar boş bırakılamaz.";
      return;
    }
    books.push({ title, author, lent: false });
    bookForm.reset();
    renderBooks();
  });
  search.addEventListener("input", renderBooks);
  renderBooks();
}

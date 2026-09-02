(() => {
  const dialog = document.getElementById("search-dialog");
  if (!dialog) return;

  const input = dialog.querySelector("#search-input");
  const list = dialog.querySelector("#search-results");

  let pages = [];
  let selected = 0;
  let loadPromise;

  function load() {
    if (!loadPromise) {
      loadPromise = fetch(dialog.dataset.index).then((res) => res.json()).then((data) => {
        pages = data;
      });
    }
    return loadPromise;
  }

  function open() {
    load().then(() => {
      input.value = "";
      selected = 0;
      render("");
      if (!dialog.open) dialog.showModal();
      input.focus();
    });
  }

  function matches(page, query) {
    if (!query) return true;
    const hay = `${page.title} ${page.date} ${(page.tags || []).join(" ")}`.toLowerCase();
    return hay.includes(query);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));
  }

  function render(query) {
    const q = query.trim().toLowerCase();
    const results = pages.filter((page) => matches(page, q));
    selected = results.length ? Math.min(selected, results.length - 1) : 0;

    if (!results.length) {
      list.innerHTML = '<li class="search-empty">No articles found</li>';
      return;
    }

    list.innerHTML = results.map((page, index) => `
      <li>
        <a class="search-item${index === selected ? " is-active" : ""}" href="${page.url}" role="option" data-index="${index}">
          <span class="search-item-title">${escapeHtml(page.title)}</span>
          <span class="search-item-meta">${escapeHtml(page.date)}</span>
        </a>
      </li>
    `).join("");
  }

  function items() {
    return [...list.querySelectorAll(".search-item")];
  }

  function updateActive() {
    const els = items();
    els.forEach((el, index) => el.classList.toggle("is-active", index === selected));
    els[selected]?.scrollIntoView({ block: "nearest" });
  }

  input.addEventListener("input", () => {
    selected = 0;
    render(input.value);
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    const els = items();
    if (!els.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      selected = (selected + 1) % els.length;
      updateActive();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      selected = (selected - 1 + els.length) % els.length;
      updateActive();
    } else if (event.key === "Enter") {
      event.preventDefault();
      els[selected]?.click();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
    event.preventDefault();
    dialog.open ? dialog.close() : open();
  });
})();

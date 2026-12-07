// Anfrageformular: baut aus den Feldern eine fertige Nachricht und öffnet
// Mail-Programm oder WhatsApp. Kein Server, kein Formulardienst, keine Datenspeicherung.
(function () {
  const MAIL = "info@tent4event.com";
  const WHATSAPP = "491623202893";
  const form = document.getElementById("anfrage-form");
  const hint = document.getElementById("form-hint");
  let via = "mail";

  form.querySelectorAll("button[data-via]").forEach((b) =>
    b.addEventListener("click", () => { via = b.dataset.via; })
  );

  const fmtDate = (v) => (v ? v.split("-").reverse().join(".") : "");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const missing = [...form.querySelectorAll("[required]")].filter((el) =>
      el.type === "checkbox" ? !el.checked
      : el.type === "radio" ? !form.querySelector('input[name="' + el.name + '"]:checked')
      : !el.value.trim()
    );
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    if (missing.length) {
      missing.forEach((el) => el.setAttribute("aria-invalid", "true"));
      missing[0].focus();
      hint.textContent = "Bitte fülle die markierten Felder aus.";
      return;
    }

    const d = new FormData(form);
    const extras = d.getAll("Zubehör").join(", ") || "–";
    const datum = fmtDate(d.get("Datum")) + (d.get("Bis") ? " bis " + fmtDate(d.get("Bis")) : "");
    const lines = [
      "Hallo Gordon, ich möchte ein Angebot:",
      "",
      "Datum: " + datum,
      "Ort: " + d.get("Ort"),
      "Gäste: " + d.get("Gäste"),
      "Anlass: " + d.get("Anlass"),
      "Zeltgröße: " + d.get("Zeltgröße"),
      "Abholung/Aufbau: " + d.get("Service"),
      "Untergrund: " + (d.get("Untergrund") || "–"),
      "Dazu: " + extras,
    ];
    if (d.get("Nachricht").trim()) lines.push("", d.get("Nachricht").trim());
    lines.push("", d.get("Name"), "Tel.: " + d.get("Telefon"), "Mail: " + d.get("E-Mail"));
    const text = lines.join("\n");

    if (via === "whatsapp") {
      window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    } else {
      const subject = "Zeltanfrage " + datum + " – " + d.get("Anlass");
      window.location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
    }
    hint.textContent = "Fast geschafft: Tippe in Deinem " + (via === "whatsapp" ? "WhatsApp" : "Mail-Programm") + " noch auf Senden.";
  });
})();

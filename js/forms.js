/* ============================================================
   WanderLux Travel Agency — forms.js
   Client-side validation + email delivery for:
   - Appointment Request form (appointment.html)
   - Contact form (contact.html)

   Email delivery
   --------------
   Forms are sent through FormSubmit (https://formsubmit.co), a
   free service that emails form submissions from static sites —
   no backend required, which suits GitHub Pages / Netlify hosting.

   SETUP (one time): change RECIPIENT_EMAIL below to your own
   address, submit the form once, then click the activation link
   FormSubmit emails you. Every later submission lands in your inbox.

   If the network request fails, the script falls back to opening
   the visitor's email app with a pre-filled message (mailto:), so
   an email can always be sent from the website.
   ============================================================ */

(function () {
  "use strict";

  // ⚠️ Replace with the inbox that should receive form submissions.
  const RECIPIENT_EMAIL = "hello@leadsgen.tech";
  const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/" + RECIPIENT_EMAIL;

  /* ---------- Reusable validation rules ---------- */
  const PATTERNS = {
    // Letters (incl. accents), spaces, hyphens and apostrophes
    name: /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,60}$/,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    // Optional +country code, then 7–14 digits with optional spaces/dashes
    phone: /^\+?[0-9][0-9 \-()]{6,17}$/,
  };

  const validators = {
    required: (value) => value.trim() !== "" || "This field is required.",
    name: (value) =>
      PATTERNS.name.test(value.trim()) ||
      "Please enter a valid name (letters only, 2–60 characters).",
    email: (value) =>
      PATTERNS.email.test(value.trim()) ||
      "Please enter a valid email address, e.g. name@example.com.",
    phone: (value) =>
      PATTERNS.phone.test(value.trim()) ||
      "Please enter a valid phone number (digits, 7–15 numbers).",
    futureDate: (value) => {
      const chosen = new Date(value + "T00:00:00");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (Number.isNaN(chosen.getTime())) return "Please choose a valid date.";
      return chosen >= today || "Please choose today or a future date.";
    },
    minLength10: (value) =>
      value.trim().length >= 10 ||
      "Please write at least 10 characters so we can help you properly.",
  };

  /* ---------- Field helpers ---------- */
  function showError(input, message) {
    const errorEl = document.getElementById(input.id + "-error");
    input.setAttribute("aria-invalid", "true");
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add("is-visible");
    }
  }

  function clearError(input) {
    const errorEl = document.getElementById(input.id + "-error");
    input.removeAttribute("aria-invalid");
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.remove("is-visible");
    }
  }

  function validateField(input, rules) {
    clearError(input);
    const value = input.value;

    // Optional empty fields only fail "required" checks
    if (value.trim() === "" && !rules.includes("required")) return true;

    for (const rule of rules) {
      const result = validators[rule](value);
      if (result !== true) {
        showError(input, result);
        return false;
      }
    }
    return true;
  }

  /* ---------- Form wiring ---------- */
  function setupForm(config) {
    const form = document.getElementById(config.formId);
    if (!form) return;

    const fields = config.fields.map(({ id, rules }) => ({
      input: document.getElementById(id),
      rules,
    }));

    // Re-validate a field as soon as the user corrects it
    fields.forEach(({ input, rules }) => {
      if (!input) return;
      input.addEventListener("blur", () => validateField(input, rules));
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") {
          validateField(input, rules);
        }
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      // Honeypot: bots fill the hidden field, humans never see it
      const honeypot = form.querySelector('input[name="_honey"]');
      if (honeypot && honeypot.value !== "") return;

      let firstInvalid = null;
      fields.forEach(({ input, rules }) => {
        if (!input) return;
        if (!validateField(input, rules) && !firstInvalid) {
          firstInvalid = input;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      await submitForm(form, config);
    });
  }

  /* ---------- Submission + graceful fallback ---------- */
  async function submitForm(form, config) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const statusEl = document.getElementById(config.statusId);
    const originalLabel = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Sending…';
    if (statusEl) {
      statusEl.classList.remove("is-visible");
      statusEl.textContent = "";
    }

    const payload = { _subject: config.subject };
    config.fields.forEach(({ id, label }) => {
      const input = document.getElementById(id);
      if (input && input.value.trim() !== "") {
        payload[label] = input.value.trim();
      }
    });

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));
      const succeeded =
        response.ok && (data.success === "true" || data.success === true);

      if (!succeeded) throw new Error(data.message || "Submission failed");

      showSuccess(form, config);
    } catch (error) {
      // Network / activation problems: offer the mailto fallback so the
      // visitor can still email us directly from the website.
      if (statusEl) {
        statusEl.className = "form-status form-status--error is-visible";
        statusEl.innerHTML =
          "We couldn't reach our booking system just now. " +
          '<a href="' + buildMailto(config, payload) + '">' +
          "Click here to send your message via your email app instead</a>.";
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
    }
  }

  function buildMailto(config, payload) {
    const lines = Object.entries(payload)
      .filter(([key]) => key !== "_subject")
      .map(([key, value]) => key + ": " + value)
      .join("\n");
    return (
      "mailto:" + RECIPIENT_EMAIL +
      "?subject=" + encodeURIComponent(config.subject) +
      "&body=" + encodeURIComponent(lines)
    );
  }

  function showSuccess(form, config) {
    const successPanel = document.getElementById(config.successId);
    form.hidden = true;
    if (successPanel) {
      successPanel.classList.add("is-visible");
      successPanel.setAttribute("tabindex", "-1");
      successPanel.focus({ preventScroll: false });
      successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    // "Send another" button restores the form
    const resetBtn = successPanel && successPanel.querySelector("[data-reset-form]");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        form.hidden = false;
        successPanel.classList.remove("is-visible");
        form.querySelector("input, select, textarea").focus();
      }, { once: true });
    }
  }

  /* ---------- Appointment Request form ---------- */
  // Block past dates in the native date picker as well as in validation
  const dateInput = document.getElementById("apt-date");
  if (dateInput) {
    const today = new Date();
    const iso = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    dateInput.setAttribute("min", iso);
  }

  setupForm({
    formId: "appointment-form",
    statusId: "appointment-status",
    successId: "appointment-success",
    subject: "New appointment request — WanderLux website",
    fields: [
      { id: "apt-name",    label: "Name",              rules: ["required", "name"] },
      { id: "apt-email",   label: "Email",             rules: ["required", "email"] },
      { id: "apt-phone",   label: "Phone",             rules: ["required", "phone"] },
      { id: "apt-date",    label: "Preferred Date",    rules: ["required", "futureDate"] },
      { id: "apt-type",    label: "Consultation Type", rules: [] },
      { id: "apt-message", label: "Message",           rules: ["required", "minLength10"] },
    ],
  });

  /* ---------- Contact form ---------- */
  setupForm({
    formId: "contact-form",
    statusId: "contact-status",
    successId: "contact-success",
    subject: "New enquiry — WanderLux website contact form",
    fields: [
      { id: "ct-name",    label: "Name",    rules: ["required", "name"] },
      { id: "ct-email",   label: "Email",   rules: ["required", "email"] },
      { id: "ct-subject", label: "Subject", rules: ["required"] },
      { id: "ct-message", label: "Message", rules: ["required", "minLength10"] },
    ],
  });
})();

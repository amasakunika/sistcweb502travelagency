/* ============================================================
   WanderLux Travel Agency — calculator.js
   Trip Cost Calculator (calculator.html)

   Pricing model
   -------------
   base   = travellers × (return flight + daily rate × days)
   styled = base × travel-style multiplier
   extras = Σ (extra price per traveller × travellers)
   total  = styled + extras

   Worked example (matches the assignment brief):
   2 travellers to Bali for 5 days, Standard style
   = 2 × (725 + 100 × 5) × 1.00 = $2,450
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Preset rates (AUD, per traveller) ---------- */
  const DESTINATIONS = {
    bali:      { name: "Bali, Indonesia",      short: "Bali",       flight: 725,  daily: 100 },
    dubai:     { name: "Dubai, UAE",           short: "Dubai",      flight: 980,  daily: 175 },
    maldives:  { name: "Maldives",             short: "the Maldives", flight: 950, daily: 265 },
    newyork:   { name: "New York, USA",        short: "New York",   flight: 1350, daily: 225 },
    paris:     { name: "Paris, France",        short: "Paris",      flight: 1150, daily: 185 },
    rome:      { name: "Rome, Italy",          short: "Rome",       flight: 1100, daily: 155 },
    santorini: { name: "Santorini, Greece",    short: "Santorini",  flight: 1180, daily: 190 },
    tokyo:     { name: "Tokyo, Japan",         short: "Tokyo",      flight: 1200, daily: 165 },
  };

  const TRAVEL_STYLES = {
    budget:   { label: "Budget",   multiplier: 0.75 },
    standard: { label: "Standard", multiplier: 1.0 },
    luxury:   { label: "Luxury",   multiplier: 1.6 },
  };

  const EXTRAS = {
    insurance: { label: "Comprehensive travel insurance", perTraveller: 49 },
    transfers: { label: "Private airport transfers",      perTraveller: 35 },
    excursions:{ label: "Guided excursion package",       perTraveller: 120 },
  };

  const LIMITS = {
    travellers: { min: 1, max: 20 },
    days:       { min: 1, max: 60 },
  };

  /* ---------- Currency formatting ---------- */
  const audFormatter = new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  const formatAUD = (value) => audFormatter.format(Math.round(value));

  /* ---------- Elements ---------- */
  const form = document.getElementById("calculator-form");
  if (!form) return;

  const destinationSelect = document.getElementById("calc-destination");
  const travellersInput = document.getElementById("calc-travellers");
  const daysInput = document.getElementById("calc-days");
  const destinationHint = document.getElementById("destination-hint");
  const placeholderPanel = document.getElementById("calc-placeholder");
  const outputPanel = document.getElementById("calc-output");
  const totalEl = document.getElementById("calc-total");
  const summaryEl = document.getElementById("calc-summary");
  const breakdownBody = document.getElementById("calc-breakdown-body");
  const breakdownTotal = document.getElementById("calc-breakdown-total");
  const resultRegion = document.getElementById("calc-result");

  let hasResult = false;

  /* ---------- Populate the destination dropdown from data ---------- */
  Object.entries(DESTINATIONS).forEach(([key, dest]) => {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = dest.name;
    destinationSelect.appendChild(option);
  });

  /* Preselect a destination passed from another page,
     e.g. destinations.html links to calculator.html?destination=bali */
  const params = new URLSearchParams(window.location.search);
  const preselect = params.get("destination");
  if (preselect && DESTINATIONS[preselect]) {
    destinationSelect.value = preselect;
    updateDestinationHint();
  }

  /* ---------- Field-level validation helpers ---------- */
  function setFieldError(input, message) {
    const target = document.getElementById(input.id + "-error");
    input.setAttribute("aria-invalid", "true");
    if (target) {
      target.textContent = message;
      target.classList.add("is-visible");
    }
  }

  function clearFieldError(input) {
    const target = document.getElementById(input.id + "-error");
    input.removeAttribute("aria-invalid");
    if (target) {
      target.textContent = "";
      target.classList.remove("is-visible");
    }
  }

  function validateForm() {
    let firstInvalid = null;

    // Destination is required
    clearFieldError(destinationSelect);
    if (!destinationSelect.value) {
      setFieldError(destinationSelect, "Please choose a destination.");
      firstInvalid = firstInvalid || destinationSelect;
    }

    // Travellers: whole number within limits
    clearFieldError(travellersInput);
    const travellers = Number(travellersInput.value);
    if (
      travellersInput.value.trim() === "" ||
      !Number.isInteger(travellers) ||
      travellers < LIMITS.travellers.min ||
      travellers > LIMITS.travellers.max
    ) {
      setFieldError(
        travellersInput,
        `Enter a whole number between ${LIMITS.travellers.min} and ${LIMITS.travellers.max}.`
      );
      firstInvalid = firstInvalid || travellersInput;
    }

    // Days: whole number within limits
    clearFieldError(daysInput);
    const days = Number(daysInput.value);
    if (
      daysInput.value.trim() === "" ||
      !Number.isInteger(days) ||
      days < LIMITS.days.min ||
      days > LIMITS.days.max
    ) {
      setFieldError(
        daysInput,
        `Enter a whole number between ${LIMITS.days.min} and ${LIMITS.days.max}.`
      );
      firstInvalid = firstInvalid || daysInput;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    const style = form.querySelector('input[name="travel-style"]:checked');
    const extras = Array.from(
      form.querySelectorAll('input[name="extras"]:checked')
    ).map((cb) => cb.value);

    return {
      destination: destinationSelect.value,
      travellers,
      days,
      style: style ? style.value : "standard",
      extras,
    };
  }

  /* ---------- Cost calculation ---------- */
  function calculateCost({ destination, travellers, days, style, extras }) {
    const dest = DESTINATIONS[destination];
    const styleInfo = TRAVEL_STYLES[style];

    const flightsCost = travellers * dest.flight;
    const dailyCost = travellers * days * dest.daily;
    const base = flightsCost + dailyCost;
    const styleAdjustment = base * styleInfo.multiplier - base;

    const extrasLines = extras.map((key) => ({
      label: EXTRAS[key].label,
      amount: EXTRAS[key].perTraveller * travellers,
    }));
    const extrasTotal = extrasLines.reduce((sum, line) => sum + line.amount, 0);

    const total = Math.round(base + styleAdjustment + extrasTotal);

    return { dest, styleInfo, flightsCost, dailyCost, styleAdjustment, extrasLines, total };
  }

  /* ---------- Render the result panel ---------- */
  function renderResult(input, result) {
    const { dest, styleInfo, flightsCost, dailyCost, styleAdjustment, extrasLines, total } = result;

    const travellerWord = input.travellers === 1 ? "traveller" : "travellers";
    const dayWord = input.days === 1 ? "day" : "days";

    totalEl.textContent = formatAUD(total);

    // Summary sentence in the exact format required by the brief
    summaryEl.textContent =
      `Estimated cost for ${input.travellers} ${travellerWord} to ${dest.short} ` +
      `for ${input.days} ${dayWord}: ${formatAUD(total)} – ${styleInfo.label} Travel Package.`;

    // Itemised breakdown
    breakdownBody.innerHTML = "";

    const rows = [
      [`Return flights (${input.travellers} × ${formatAUD(dest.flight)})`, flightsCost],
      [
        `Accommodation & daily costs (${input.travellers} × ${input.days} ${dayWord} × ${formatAUD(dest.daily)})`,
        dailyCost,
      ],
    ];

    if (styleAdjustment !== 0) {
      const sign = styleAdjustment > 0 ? "+" : "−";
      rows.push([
        `${styleInfo.label} style adjustment (× ${styleInfo.multiplier.toFixed(2)})`,
        `${sign} ${formatAUD(Math.abs(styleAdjustment))}`,
      ]);
    }

    extrasLines.forEach((line) => rows.push([line.label, line.amount]));

    rows.forEach(([label, amount]) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = label;
      const td = document.createElement("td");
      td.textContent = typeof amount === "number" ? formatAUD(amount) : amount;
      tr.append(th, td);
      breakdownBody.appendChild(tr);
    });

    breakdownTotal.textContent = formatAUD(total);

    placeholderPanel.hidden = true;
    outputPanel.hidden = false;
    hasResult = true;

    // Bring the result into view on small screens where the panel sits below the form
    if (window.innerWidth < 1025 && resultRegion) {
      resultRegion.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  /* ---------- Destination hint (shows the preset rates) ---------- */
  function updateDestinationHint() {
    const dest = DESTINATIONS[destinationSelect.value];
    if (dest && destinationHint) {
      destinationHint.textContent =
        `Return flight ${formatAUD(dest.flight)} pp · Daily rate ${formatAUD(dest.daily)} pp`;
    } else if (destinationHint) {
      destinationHint.textContent = "Rates shown after you choose a destination.";
    }
  }

  /* ---------- Events ---------- */
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = validateForm();
    if (!input) return;
    renderResult(input, calculateCost(input));
  });

  form.addEventListener("reset", () => {
    // Let the browser clear the fields first, then reset the panel
    window.setTimeout(() => {
      [destinationSelect, travellersInput, daysInput].forEach(clearFieldError);
      updateDestinationHint();
      outputPanel.hidden = true;
      placeholderPanel.hidden = false;
      hasResult = false;
    }, 0);
  });

  destinationSelect.addEventListener("change", updateDestinationHint);

  // Live recalculation once a first estimate exists
  form.addEventListener("input", () => {
    if (!hasResult) return;
    const input = validateForm();
    if (input) {
      renderResult(input, calculateCost(input));
    }
  });

  updateDestinationHint();
})();

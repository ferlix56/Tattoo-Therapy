(() => {
  const form = document.getElementById("project-planner");
  if (!form) return;

  const totalSteps = 7;
  const steps = [...form.querySelectorAll(".planner-step")];
  const names = ["PROJECT TYPE", "SIZE", "STYLE", "YOUR IDEA", "REFERENCE PHOTOS", "YOUR DETAILS", "SUMMARY"];
  const state = { projectType: "", placements: new Set(), size: "", styles: new Set(), referenceImages: [], existingImages: [] };
  let currentStep = 1;
  const byId = (id) => document.getElementById(id);
  const backButton = byId("planner-back");
  const nextButton = byId("planner-next");
  const controls = byId("planner-controls");
  const globalError = byId("planner-global-error");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const setPressed = (element, pressed) => {
    element.setAttribute("aria-pressed", String(pressed));
    element.classList.toggle("is-selected", pressed);
  };

  function updateProgress() {
    byId("planner-step-label").textContent = "STEP " + currentStep + " OF " + totalSteps;
    byId("planner-step-name").textContent = names[currentStep - 1];
    byId("planner-progress-track").setAttribute("aria-valuenow", String(currentStep));
    byId("planner-progress-fill").style.width = ((currentStep / totalSteps) * 100) + "%";
    byId("planner-progress-dots").replaceChildren(...Array.from({ length: totalSteps }, (_, index) => {
      const dot = document.createElement("span");
      dot.className = index + 1 <= currentStep ? "is-complete" : "";
      return dot;
    }));
  }

  function showStep(stepNumber, options = {}) {
    currentStep = Math.min(totalSteps, Math.max(1, stepNumber));
    steps.forEach((step) => {
      const active = Number(step.dataset.step) === currentStep;
      step.hidden = !active;
      step.classList.toggle("is-active", active);
    });
    backButton.disabled = currentStep === 1;
    nextButton.hidden = currentStep === totalSteps;
    controls.classList.toggle("is-summary", currentStep === totalSteps);
    updateProgress();
    globalError.hidden = true;
    if (currentStep === 5) updateExistingTattooSection();
    if (currentStep === totalSteps) renderSummary();
    if (options.focus !== false) {
      const activeHeading = form.querySelector('[data-step="' + currentStep + '"] h2');
      if (activeHeading) activeHeading.focus({ preventScroll: true });
      window.scrollTo({ top: document.querySelector(".planner-shell").offsetTop - 30, behavior: reduceMotion ? "instant" : "smooth" });
    }
  }

  function setError(step, message) {
    const error = form.querySelector('[data-error-for="' + step + '"]');
    if (error) error.textContent = message;
    else if (message) {
      globalError.textContent = message;
      globalError.hidden = false;
    }
  }

  function validateStep(step) {
    form.querySelectorAll(".planner-error[data-error-for]").forEach((el) => { el.textContent = ""; });
    globalError.hidden = true;
    if (step === 1 && !state.projectType) {
      setError("projectType", "Choose a project type to continue.");
      return false;
    }
    if (step === 2 && !state.size) {
      setError("size", "Choose the closest size, or select Not Sure Yet.");
      return false;
    }
    if (step === 6) {
      const required = [byId("customer-name"), byId("customer-email"), byId("customer-phone"), byId("privacy-consent")];
      const invalid = required.find((field) => !field.checkValidity());
      if (invalid) {
        setError("contact", invalid.id === "privacy-consent" ? "Please agree to the privacy statement before continuing." : "Please enter a valid name, email address and phone number.");
        invalid.reportValidity();
        invalid.focus();
        return false;
      }
    }
    return true;
  }

  function advance() {
    if (!validateStep(currentStep)) return;
    showStep(currentStep + 1);
  }

  backButton.addEventListener("click", () => showStep(currentStep - 1));
  nextButton.addEventListener("click", advance);
  form.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.tagName !== "TEXTAREA" && currentStep < totalSteps) {
      if (event.target.tagName === "INPUT" && event.target.type === "checkbox") return;
      event.preventDefault();
      advance();
    }
  });

  form.querySelectorAll("[data-project-type]").forEach((card) => card.addEventListener("click", () => {
    state.projectType = card.dataset.projectType;
    form.querySelectorAll("[data-project-type]").forEach((item) => setPressed(item, item === card));
    setError("projectType", "");
  }));

  form.querySelectorAll("[data-size]").forEach((card) => card.addEventListener("click", () => {
    state.size = card.dataset.size;
    form.querySelectorAll("[data-size]").forEach((item) => setPressed(item, item === card));
    setError("size", "");
  }));

  document.getElementById("mockup-stage").addEventListener("planner:body-placement", (event) => {
    const place = String(event.detail?.placement || "").trim();
    if (!place) return;
    state.placements.clear();
    state.placements.add(place);
  });

  form.querySelectorAll("[data-style]").forEach((button) => button.addEventListener("click", () => {
    const style = button.dataset.style;
    if (style === "Not Sure Yet") {
      const selected = !state.styles.has(style);
      state.styles.clear();
      if (selected) state.styles.add(style);
    } else {
      state.styles.delete("Not Sure Yet");
      if (state.styles.has(style)) state.styles.delete(style);
      else state.styles.add(style);
    }
    form.querySelectorAll("[data-style]").forEach((item) => setPressed(item, state.styles.has(item.dataset.style)));
  }));

  byId("idea-description").addEventListener("input", (event) => {
    byId("idea-count").textContent = String(event.target.value.length);
  });

  function updateExistingTattooSection() {
    const show = state.projectType === "Cover-Up" || state.projectType === "Rework an Existing Tattoo";
    byId("existing-tattoo-fields").hidden = !show;
    refreshMockupImageOptions();
  }

  const typeOk = (file) => {
    const extensionOk = [".jpg", ".jpeg", ".png", ".webp"].some((extension) => file.name.toLowerCase().endsWith(extension));
    const mimeOk = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
    return mimeOk || (!file.type && extensionOk);
  };
  const sizeLimit = 5 * 1024 * 1024;
  const maxFiles = 8;

  function addFiles(fileList, kind) {
    const images = state[kind];
    const status = byId(kind === "referenceImages" ? "reference-status" : "existing-status");
    const accepted = [];
    const issues = [];
    [...fileList].forEach((file) => {
      if (!typeOk(file)) { issues.push(file.name + ": use JPG, PNG or WEBP."); return; }
      if (file.size > sizeLimit) { issues.push(file.name + ": maximum file size is 5 MB."); return; }
      if (images.length + accepted.length >= maxFiles) { issues.push("Maximum " + maxFiles + " images per group."); return; }
      accepted.push({ file, url: URL.createObjectURL(file) });
    });
    images.push(...accepted);
    drawPreviews(kind);
    const base = images.length ? images.length + " image" + (images.length === 1 ? "" : "s") + " selected. Preview only — nothing has been uploaded." : "No images selected.";
    status.textContent = issues.length ? base + " " + issues.join(" ") : base;
    if (kind === "referenceImages") {
      refreshMockupImageOptions();
    }
  }

  function drawPreviews(kind) {
    const images = state[kind];
    const container = byId(kind === "referenceImages" ? "reference-previews" : "existing-previews");
    const status = byId(kind === "referenceImages" ? "reference-status" : "existing-status");
    container.replaceChildren();
    images.forEach((item, index) => {
      const figure = document.createElement("figure");
      figure.className = "preview-card";
      const image = document.createElement("img");
      image.src = item.url;
      image.alt = "Local preview: " + item.file.name;
      image.loading = "lazy";
      const caption = document.createElement("figcaption");
      caption.textContent = item.file.name;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "preview-remove";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove " + item.file.name);
      remove.addEventListener("click", () => {
        URL.revokeObjectURL(item.url);
        images.splice(index, 1);
        drawPreviews(kind);
        if (kind === "referenceImages") {
          refreshMockupImageOptions();
        }
        status.textContent = images.length ? images.length + " image" + (images.length === 1 ? "" : "s") + " selected. Preview only — nothing has been uploaded." : "No images selected.";
      });
      figure.append(image, caption, remove);
      container.append(figure);
    });
  }

  byId("reference-files").addEventListener("change", (event) => {
    addFiles(event.target.files, "referenceImages");
    event.target.value = "";
  });
  byId("existing-files").addEventListener("change", (event) => {
    addFiles(event.target.files, "existingImages");
    event.target.value = "";
  });

  function refreshMockupImageOptions() {
    const select = byId("mockup-image-select");
    if (!select) return;
    const current = select.value;
    select.replaceChildren();
    state.referenceImages.forEach((item, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = item.file.name;
      select.append(option);
    });
    select.disabled = state.referenceImages.length === 0;
    if (state.referenceImages.length) {
      const selectedIndex = Number(current);
      select.value = Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < state.referenceImages.length ? String(selectedIndex) : "0";
    }
    byId("mockup-image-select").dispatchEvent(new CustomEvent("planner:mockup-images-change"));
  }

  const val = (id) => byId(id).value.trim();
  function collectSummary() {
    const placementValues = [...state.placements];
    return {
      projectType: state.projectType,
      placements: placementValues,
      size: state.size,
      styles: [...state.styles],
      idea: val("idea-description"),
      referenceImages: state.referenceImages.map((item) => item.file.name),
      existingImages: state.existingImages.map((item) => item.file.name),
      existingAge: val("existing-age"),
      existingSize: val("existing-size"),
      coverupGoal: val("coverup-goal"),
      name: val("customer-name"),
      email: val("customer-email"),
      phone: val("customer-phone"),
      contactMethod: form.querySelector('input[name="contact-method"]:checked')?.value || "WhatsApp"
    };
  }

  function appendSummaryRow(container, label, value, editStep) {
    const row = document.createElement("div");
    row.className = "summary-row";
    const labelEl = document.createElement("span");
    labelEl.className = "summary-label";
    labelEl.textContent = label;
    const valueEl = document.createElement("div");
    valueEl.className = "summary-value";
    valueEl.textContent = value || "Not provided";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "summary-edit";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => showStep(editStep));
    row.append(labelEl, valueEl, edit);
    container.append(row);
  }

  function appendSummaryPhotos(container, label, images, editStep) {
    const row = document.createElement("div");
    row.className = "summary-row summary-photo-row";
    const labelEl = document.createElement("span");
    labelEl.className = "summary-label";
    labelEl.textContent = label;
    const body = document.createElement("div");
    body.className = "summary-value summary-photos";
    if (!images.length) body.textContent = "None added";
    images.forEach((item) => {
      const figure = document.createElement("figure");
      const image = document.createElement("img");
      image.src = item.url;
      image.alt = "Preview of " + item.file.name;
      const caption = document.createElement("figcaption");
      caption.textContent = item.file.name;
      figure.append(image, caption);
      body.append(figure);
    });
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "summary-edit";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => showStep(editStep));
    row.append(labelEl, body, edit);
    container.append(row);
  }

  function renderSummary() {
    const summary = collectSummary();
    const container = byId("project-summary");
    container.replaceChildren();
    const projectSection = document.createElement("section");
    projectSection.className = "summary-section";
    const projectTitle = document.createElement("h3");
    projectTitle.textContent = "THE PROJECT";
    projectSection.append(projectTitle);
    appendSummaryRow(projectSection, "Project type", summary.projectType, 1);
    appendSummaryRow(projectSection, "Placement", summary.placements.join(", ") || "Choose a location on the 3D preview", 5);
    appendSummaryRow(projectSection, "Approximate size", summary.size, 2);
    appendSummaryRow(projectSection, "Style", summary.styles.join(", ") || "Not sure yet", 3);
    appendSummaryRow(projectSection, "Idea", summary.idea, 4);
    if (summary.projectType === "Cover-Up" || summary.projectType === "Rework an Existing Tattoo") {
      appendSummaryRow(projectSection, "Existing tattoo age", summary.existingAge, 5);
      appendSummaryRow(projectSection, "Existing tattoo size", summary.existingSize, 5);
      appendSummaryRow(projectSection, "Desired result", summary.coverupGoal, 5);
    }
    container.append(projectSection);

    const photoSection = document.createElement("section");
    photoSection.className = "summary-section";
    const photoTitle = document.createElement("h3");
    photoTitle.textContent = "REFERENCE PHOTOS";
    photoSection.append(photoTitle);
    appendSummaryPhotos(photoSection, "Inspiration", state.referenceImages, 5);
    if (summary.projectType === "Cover-Up" || summary.projectType === "Rework an Existing Tattoo") appendSummaryPhotos(photoSection, "Existing tattoo", state.existingImages, 5);
    container.append(photoSection);

    const contactSection = document.createElement("section");
    contactSection.className = "summary-section";
    const contactTitle = document.createElement("h3");
    contactTitle.textContent = "CONTACT DETAILS";
    contactSection.append(contactTitle);
    appendSummaryRow(contactSection, "Name", summary.name, 6);
    appendSummaryRow(contactSection, "Email", summary.email, 6);
    appendSummaryRow(contactSection, "Phone", summary.phone, 6);
    appendSummaryRow(contactSection, "Preferred contact", summary.contactMethod, 6);
    container.append(contactSection);
  }

  function buildMessage(summary) {
    const lines = [
      "Hello Simon, I have a tattoo project I'd like to discuss.",
      "",
      "Name: " + summary.name,
      "Preferred contact: " + summary.contactMethod,
      "Email: " + summary.email,
      "Phone: " + summary.phone,
      "",
      "Project type: " + summary.projectType,
      "Placement: " + (summary.placements.join(", ") || "Not selected yet — I will choose an area on the 3D preview"),
      "Approximate size: " + summary.size,
      "Style: " + (summary.styles.join(", ") || "Not sure yet"),
      "Idea: " + (summary.idea || "Not provided yet")
    ];
    if (summary.projectType === "Cover-Up" || summary.projectType === "Rework an Existing Tattoo") {
      lines.push("Existing tattoo age: " + (summary.existingAge || "Not provided"));
      lines.push("Existing tattoo size: " + (summary.existingSize || "Not provided"));
      lines.push("What I'd like to achieve: " + (summary.coverupGoal || "Not provided"));
    }
    const photoCount = summary.referenceImages.length + summary.existingImages.length;
    lines.push("", photoCount ? "Reference photos selected: " + summary.referenceImages.length + " inspiration and " + summary.existingImages.length + " existing tattoo image(s). I'll attach them manually here." : "Reference photos: none selected.", "", "I'd like to book a free consultation.");
    return lines.join("\n");
  }

  function downloadSummary() {
    const message = buildMessage(collectSummary());
    const filenames = [...summary.referenceImages, ...summary.existingImages];
    const fileNote = filenames.length ? "\n\nSelected reference files (not included):\n- " + filenames.join("\n- ") : "";
    const text = "TATTOO THERAPY — PROJECT PLANNER SUMMARY\n\n" + message + fileNote + "\n\nPrepared on this device. Reference images are not included in this text file; attach them separately when contacting Simon.";
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tattoo-project-summary-" + new Date().toISOString().slice(0, 10) + ".txt";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  byId("whatsapp-share").addEventListener("click", () => {
    const message = buildMessage(collectSummary());
    const link = "https://wa.me/35796600697?text=" + encodeURIComponent(message);
    const opened = window.open(link, "_blank", "noopener,noreferrer");
    const status = byId("share-status");
    if (opened) status.textContent = "WhatsApp opened with a draft. Review it, attach your selected images manually and tap Send to share it with Simon.";
    else {
      status.replaceChildren();
      status.append(document.createTextNode("Your WhatsApp draft is ready. "));
      const fallback = document.createElement("a");
      fallback.href = link;
      fallback.target = "_blank";
      fallback.rel = "noopener noreferrer";
      fallback.textContent = "Continue to WhatsApp";
      status.append(fallback, document.createTextNode(". Review the draft, attach your selected images manually and tap Send."));
    }
  });

  byId("download-summary").addEventListener("click", downloadSummary);
  const bookingLink = byId("summary-book-link");
  const setmoreUrl = window.TATTOO_THERAPY_SETMORE_URL;
  if (setmoreUrl && /^https:\/\/(?:[a-z0-9-]+\.)*setmore\.com\//i.test(setmoreUrl)) {
    bookingLink.href = "booking.html";
    bookingLink.innerHTML = 'Book Your Consultation <span aria-hidden="true">↗</span>';
  } else {
    bookingLink.href = "contact.html";
    bookingLink.textContent = "Contact Simon About a Consultation";
  }

  window.addEventListener("beforeunload", () => {
    [...state.referenceImages, ...state.existingImages].forEach((item) => URL.revokeObjectURL(item.url));
  });
  showStep(1, { focus: false });
})();

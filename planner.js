(() => {
  const form = document.getElementById("project-planner");
  if (!form) return;

  const totalSteps = 8;
  const steps = [...form.querySelectorAll(".planner-step")];
  const names = ["PROJECT TYPE", "PLACEMENT", "SIZE", "STYLE", "YOUR IDEA", "REFERENCE PHOTOS", "YOUR DETAILS", "SUMMARY"];
  const state = { projectType: "", placements: new Set(), size: "", styles: new Set(), referenceImages: [], existingImages: [] };
  let currentStep = 1;
  let mockupView = "front";
  let mockupDecal = null;
  let mockupScale = 1;
  let mockupRotation = 0;
  let mockupOpacity = 0.65;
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
    if (currentStep === 6) updateExistingTattooSection();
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
    if (step === 2) {
      const otherChosen = byId("other-placement-toggle").getAttribute("aria-pressed") === "true";
      const otherText = byId("other-placement").value.trim();
      if (!state.placements.size && !byId("full-sleeve-toggle").classList.contains("is-selected") && !otherChosen) {
        setError("placement", "Select an area on the diagram, choose Full sleeve or choose Other.");
        return false;
      }
      if (otherChosen && !otherText) {
        setError("placement", "Please describe the other placement.");
        byId("other-placement").focus();
        return false;
      }
    }
    if (step === 3 && !state.size) {
      setError("size", "Choose the closest size, or select Not Sure Yet.");
      return false;
    }
    if (step === 7) {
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

  function syncPlacementSelections() {
    form.querySelectorAll(".body-region").forEach((region) => {
      const selected = state.placements.has(region.dataset.placement);
      region.classList.toggle("is-selected", selected);
      region.setAttribute("aria-pressed", String(selected));
    });
    const list = byId("selected-placement-list");
    list.replaceChildren();
    const places = [...state.placements];
    if (byId("full-sleeve-toggle").classList.contains("is-selected")) places.push("Full sleeve");
    if (byId("other-placement-toggle").classList.contains("is-selected") && byId("other-placement").value.trim()) places.push("Other: " + byId("other-placement").value.trim());
    if (!places.length) {
      const empty = document.createElement("small");
      empty.textContent = "No areas selected yet";
      list.append(empty);
    } else {
      places.forEach((place) => {
        const chip = document.createElement("span");
        chip.className = "selected-placement-chip";
        chip.textContent = place;
        list.append(chip);
      });
    }
    refreshMockupPlacementOptions();
  }

  form.querySelectorAll(".body-region").forEach((region) => {
    const toggle = () => {
      const place = region.dataset.placement;
      if (state.placements.has(place)) state.placements.delete(place);
      else state.placements.add(place);
      syncPlacementSelections();
      setError("placement", "");
    };
    region.addEventListener("click", toggle);
    region.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(); }
    });
  });

  form.querySelectorAll("[data-body-view]").forEach((button) => button.addEventListener("click", () => {
    const view = button.dataset.bodyView;
    form.querySelectorAll("[data-body-view]").forEach((tab) => setPressed(tab, tab === button));
    byId("body-front").toggleAttribute("hidden", view !== "front");
    byId("body-back").toggleAttribute("hidden", view !== "back");
  }));

  byId("full-sleeve-toggle").addEventListener("click", (event) => {
    const button = event.currentTarget;
    setPressed(button, button.getAttribute("aria-pressed") !== "true");
    syncPlacementSelections();
    setError("placement", "");
  });
  byId("other-placement-toggle").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const selected = button.getAttribute("aria-pressed") !== "true";
    setPressed(button, selected);
    byId("other-placement-wrap").hidden = !selected;
    if (selected) byId("other-placement").focus();
    syncPlacementSelections();
  });
  byId("other-placement").addEventListener("input", syncPlacementSelections);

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
    refreshMockupPlacementOptions();
    refreshMockupImageOptions();
    if (state.placements.size) {
      const preferred = [...state.placements].find((place) => /back/i.test(place));
      if (preferred) setMockupView("back", false);
      else {
        const activeView = form.querySelector("[data-body-view].is-selected");
        setMockupView(activeView ? activeView.dataset.bodyView : "front", false);
      }
    }
    renderBodyMockup(true);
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
    if (kind === "referenceImages") refreshMockupImageOptions();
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
        if (kind === "referenceImages") refreshMockupImageOptions();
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

  function refreshMockupPlacementOptions() {
    const select = byId("mockup-placement-select");
    if (!select) return;
    const current = select.value;
    const placements = [...state.placements];
    if (byId("full-sleeve-toggle").classList.contains("is-selected")) placements.push("Full sleeve");
    if (byId("other-placement-toggle").classList.contains("is-selected") && val("other-placement")) placements.push("Other: " + val("other-placement"));
    select.replaceChildren();
    placements.forEach((place) => {
      const option = document.createElement("option");
      option.value = place;
      option.textContent = place;
      select.append(option);
    });
    select.disabled = placements.length === 0;
    if (placements.includes(current)) select.value = current;
    else if (placements.length) select.value = placements[0];
    if (currentStep === 6 && state.referenceImages.length) renderBodyMockup(true);
  }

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
    if (currentStep === 6) renderBodyMockup(true);
  }

  function setMockupView(view, redraw = true) {
    mockupView = view === "back" ? "back" : "front";
    form.querySelectorAll("[data-mockup-view]").forEach((button) => setPressed(button, button.dataset.mockupView === mockupView));
    if (redraw && currentStep === 6) renderBodyMockup(true);
  }

  function targetRegionName(placement) {
    if (placement === "Full sleeve") return "Left upper arm";
    if (placement.startsWith("Other:")) return mockupView === "back" ? "Full back" : "Stomach";
    return placement;
  }

  function showMockupEmpty(message) {
    const stage = byId("mockup-stage");
    stage.replaceChildren();
    const empty = document.createElement("div");
    empty.className = "mockup-empty";
    const mark = document.createElement("span");
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "＋";
    const title = document.createElement("b");
    title.textContent = message || "Your preview will appear here";
    const note = document.createElement("small");
    note.textContent = state.referenceImages.length ? "Choose a selected body area and add an inspiration photo to preview it." : "Add an inspiration photo above to place it on the body model.";
    empty.append(mark, title, note);
    stage.append(empty);
    byId("mockup-adjustments").hidden = true;
  }

  function renderBodyMockup(resetPlacement = false) {
    if (currentStep !== 6) return;
    const imageIndex = Number(byId("mockup-image-select").value);
    const item = Number.isInteger(imageIndex) ? state.referenceImages[imageIndex] : null;
    if (!item) { showMockupEmpty("Your preview will appear here"); return; }
    const source = byId("body-" + mockupView);
    if (!source) return;
    const clone = source.cloneNode(true);
    clone.removeAttribute("id");
    clone.removeAttribute("hidden");
    clone.classList.add("mockup-svg");
    clone.setAttribute("role", "img");
    clone.setAttribute("aria-label", (mockupView === "front" ? "Front" : "Back") + " body mock-up. Drag the design to adjust its placement.");
    clone.querySelectorAll(".body-region").forEach((region) => {
      region.removeAttribute("tabindex");
      region.removeAttribute("role");
    });
    const stage = byId("mockup-stage");
    stage.replaceChildren(clone);
    const placement = byId("mockup-placement-select").value;
    const targetName = targetRegionName(placement);
    const region = [...clone.querySelectorAll("[data-placement]")].find((node) => node.dataset.placement === targetName);
    if (!region) {
      showMockupEmpty("Switch to the " + (placement.toLowerCase().includes("back") ? "back" : "front") + " view to preview this area");
      return;
    }
    const box = region.getBBox();
    if (resetPlacement || !mockupDecal) {
      mockupDecal = {
        centerX: box.x + box.width / 2,
        centerY: box.y + box.height / 2,
        width: Math.max(22, box.width * 0.68),
        height: Math.max(24, box.height * 0.6)
      };
      mockupScale = 1;
      mockupRotation = 0;
      mockupOpacity = 0.65;
      byId("mockup-scale").value = "100";
      byId("mockup-rotate").value = "0";
      byId("mockup-opacity").value = "65";
    }
    const ns = "http://www.w3.org/2000/svg";
    const group = document.createElementNS(ns, "g");
    group.setAttribute("class", "mockup-decal");
    group.setAttribute("tabindex", "0");
    group.setAttribute("role", "button");
    group.setAttribute("aria-label", "Drag the tattoo concept to reposition it. Use arrow keys for fine adjustment.");
    const image = document.createElementNS(ns, "image");
    image.setAttribute("class", "mockup-decal-image");
    image.setAttribute("preserveAspectRatio", "xMidYMid meet");
    image.setAttribute("href", item.url);
    image.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", item.url);
    image.setAttribute("aria-label", "Uploaded tattoo inspiration preview");
    image.setAttribute("width", "10");
    image.setAttribute("height", "10");
    group.append(image);
    clone.append(group);
    mockupDecal = { ...mockupDecal, group, image, svg: clone };
    byId("mockup-adjustments").hidden = false;
    updateMockupAdjustmentLabels();
    applyMockupTransform();
    let dragOffset = null;
    const svgPoint = (event) => {
      const point = clone.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      return point.matrixTransform(clone.getScreenCTM().inverse());
    };
    group.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const point = svgPoint(event);
      dragOffset = { x: point.x - mockupDecal.centerX, y: point.y - mockupDecal.centerY };
      group.setPointerCapture(event.pointerId);
    });
    group.addEventListener("pointermove", (event) => {
      if (!dragOffset) return;
      const point = svgPoint(event);
      mockupDecal.centerX = Math.max(18, Math.min(342, point.x - dragOffset.x));
      mockupDecal.centerY = Math.max(18, Math.min(535, point.y - dragOffset.y));
      applyMockupTransform();
    });
    group.addEventListener("pointerup", () => { dragOffset = null; });
    group.addEventListener("pointercancel", () => { dragOffset = null; });
    group.addEventListener("keydown", (event) => {
      const delta = event.shiftKey ? 5 : 1;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        if (event.key === "ArrowUp") mockupDecal.centerY -= delta;
        if (event.key === "ArrowDown") mockupDecal.centerY += delta;
        if (event.key === "ArrowLeft") mockupDecal.centerX -= delta;
        if (event.key === "ArrowRight") mockupDecal.centerX += delta;
        applyMockupTransform();
      }
    });
  }

  function updateMockupAdjustmentLabels() {
    byId("mockup-scale-value").textContent = Math.round(mockupScale * 100) + "%";
    byId("mockup-rotate-value").textContent = mockupRotation + "°";
    byId("mockup-opacity-value").textContent = Math.round(mockupOpacity * 100) + "%";
  }

  function applyMockupTransform() {
    if (!mockupDecal || !mockupDecal.image) return;
    const width = mockupDecal.width * mockupScale;
    const height = mockupDecal.height * mockupScale;
    const x = mockupDecal.centerX - width / 2;
    const y = mockupDecal.centerY - height / 2;
    mockupDecal.image.setAttribute("x", String(x));
    mockupDecal.image.setAttribute("y", String(y));
    mockupDecal.image.setAttribute("width", String(width));
    mockupDecal.image.setAttribute("height", String(height));
    mockupDecal.image.setAttribute("opacity", String(mockupOpacity));
    mockupDecal.group.setAttribute("transform", "rotate(" + mockupRotation + " " + mockupDecal.centerX + " " + mockupDecal.centerY + ")");
    updateMockupAdjustmentLabels();
  }

  function selectedMockupPlacementChanged() {
    const place = byId("mockup-placement-select").value;
    if (/back/i.test(place)) setMockupView("back", false);
    else if (/head|neck|chest|stomach|thigh|knee|calf|ankle|foot|hand/i.test(place)) setMockupView("front", false);
    renderBodyMockup(true);
  }

  form.querySelectorAll("[data-mockup-view]").forEach((button) => button.addEventListener("click", () => setMockupView(button.dataset.mockupView)));
  byId("mockup-image-select").addEventListener("change", () => renderBodyMockup(true));
  byId("mockup-placement-select").addEventListener("change", selectedMockupPlacementChanged);
  byId("mockup-scale").addEventListener("input", (event) => { mockupScale = Number(event.target.value) / 100; applyMockupTransform(); });
  byId("mockup-rotate").addEventListener("input", (event) => { mockupRotation = Number(event.target.value); applyMockupTransform(); });
  byId("mockup-opacity").addEventListener("input", (event) => { mockupOpacity = Number(event.target.value) / 100; applyMockupTransform(); });
  byId("mockup-reset").addEventListener("click", () => renderBodyMockup(true));

  const val = (id) => byId(id).value.trim();
  function collectSummary() {
    const placementValues = [...state.placements];
    if (byId("full-sleeve-toggle").classList.contains("is-selected")) placementValues.push("Full sleeve");
    if (byId("other-placement-toggle").classList.contains("is-selected") && val("other-placement")) placementValues.push("Other: " + val("other-placement"));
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
    appendSummaryRow(projectSection, "Placement", summary.placements.join(", "), 2);
    appendSummaryRow(projectSection, "Approximate size", summary.size, 3);
    appendSummaryRow(projectSection, "Style", summary.styles.join(", ") || "Not sure yet", 4);
    appendSummaryRow(projectSection, "Idea", summary.idea, 5);
    if (summary.projectType === "Cover-Up" || summary.projectType === "Rework an Existing Tattoo") {
      appendSummaryRow(projectSection, "Existing tattoo age", summary.existingAge, 6);
      appendSummaryRow(projectSection, "Existing tattoo size", summary.existingSize, 6);
      appendSummaryRow(projectSection, "Desired result", summary.coverupGoal, 6);
    }
    container.append(projectSection);

    const photoSection = document.createElement("section");
    photoSection.className = "summary-section";
    const photoTitle = document.createElement("h3");
    photoTitle.textContent = "REFERENCE PHOTOS";
    photoSection.append(photoTitle);
    appendSummaryPhotos(photoSection, "Inspiration", state.referenceImages, 6);
    if (summary.projectType === "Cover-Up" || summary.projectType === "Rework an Existing Tattoo") appendSummaryPhotos(photoSection, "Existing tattoo", state.existingImages, 6);
    container.append(photoSection);

    const contactSection = document.createElement("section");
    contactSection.className = "summary-section";
    const contactTitle = document.createElement("h3");
    contactTitle.textContent = "CONTACT DETAILS";
    contactSection.append(contactTitle);
    appendSummaryRow(contactSection, "Name", summary.name, 7);
    appendSummaryRow(contactSection, "Email", summary.email, 7);
    appendSummaryRow(contactSection, "Phone", summary.phone, 7);
    appendSummaryRow(contactSection, "Preferred contact", summary.contactMethod, 7);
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
      "Placement: " + (summary.placements.join(", ") || "Not sure yet"),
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
  syncPlacementSelections();
  showStep(1, { focus: false });
})();

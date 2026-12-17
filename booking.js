(() => {
  const url = window.TATTOO_THERAPY_SETMORE_URL;
  if (!url) return;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !/(^|\.)setmore\.com$/i.test(parsed.hostname)) return;
    const link = document.getElementById("setmore-booking-link");
    const frame = document.getElementById("setmore-embed");
    link.href = parsed.href;
    link.hidden = false;
    frame.src = parsed.href;
    document.getElementById("setmore-embed-wrap").hidden = false;
    document.getElementById("booking-help").textContent = "Choose an available time below. Please describe your tattoo idea, placement and approximate size in the booking notes.";
  } catch (_) {
    // Keep WhatsApp available if a malformed URL is pasted into the config.
  }
})();

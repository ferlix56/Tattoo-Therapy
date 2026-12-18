(() => {
  const url = window.TATTOO_THERAPY_SETMORE_URL;
  if (!url) return;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !/(^|\.)setmore\.com$/i.test(parsed.hostname)) return;
    const frame = document.getElementById("setmore-embed");
    frame.src = parsed.href;
    document.getElementById("setmore-embed-wrap").hidden = false;
    document.getElementById("booking-help").innerHTML = 'Choose an available time below. For a clearer project brief, use the <a href="planner.html">Tattoo Project Planner</a> before booking.';
  } catch (_) {
    // Keep WhatsApp available if a malformed URL is pasted into the config.
  }
})();

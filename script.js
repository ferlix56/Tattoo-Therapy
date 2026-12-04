window.addEventListener("load",()=>{document.querySelector(".loader").classList.add("done");document.body.classList.remove("loading")});
document.body.classList.add("loading");
const menu=document.getElementById("menu"),nav=document.getElementById("nav");
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}));
document.getElementById("year").textContent=new Date().getFullYear();

// Set the artist's WhatsApp number here: country code + number, digits only.
const WHATSAPP_NUMBER="357XXXXXXXXX";
const message="Hello Tattoo Therapy! I'd like to discuss a tattoo idea and booking.";
document.getElementById("whatsapp").href=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

// Portfolio filters
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".filter").forEach(b=>b.classList.remove("active"));button.classList.add("active");
  const filter=button.dataset.filter;
  document.querySelectorAll(".work-card").forEach(card=>card.classList.toggle("hidden",filter!=="all"&&card.dataset.category!==filter));
}));

// Portfolio image viewer
const lightbox=document.getElementById("lightbox"),lightboxImg=lightbox.querySelector("img"),lightboxText=lightbox.querySelector("p");
document.querySelectorAll(".work-image").forEach(button=>button.addEventListener("click",()=>{
  lightboxImg.src=button.dataset.full;lightboxImg.alt=button.querySelector("img").alt;
  lightboxText.textContent=button.closest(".work-card").querySelector(".work-caption span").textContent;
  lightbox.classList.add("open");
}));
function closeLightbox(){lightbox.classList.remove("open");lightboxImg.src="";}
lightbox.querySelector(".lightbox-close").addEventListener("click",closeLightbox);
lightbox.addEventListener("click",e=>{if(e.target===lightbox)closeLightbox();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeLightbox();});

// Reveal sections on scroll
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}}),{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));

// Highlight current navigation section
const sections=[...document.querySelectorAll("main section[id],main section")];
const navLinks=[...document.querySelectorAll(".nav-link")];
const activeObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){const id=entry.target.id;navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+id));}
}),{rootMargin:"-35% 0px -55% 0px"});
["top","work","artist","studio","contact"].forEach(id=>{const el=document.getElementById(id);if(el)activeObserver.observe(el);});

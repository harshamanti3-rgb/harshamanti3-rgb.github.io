"use strict";
const select = (s, el = document) => el.querySelector(s);
const all = (s, el = document) => Array.from(el.querySelectorAll(s));
const header = select("header");
const navLinks = all("nav a, .talk");
const sections = navLinks.map(a => select(a.hash));
const menu = select("#menu");

function toggleMenu(open) {
  header.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  select("use", menu).setAttribute("href", open ? "#i-close" : "#i-menu");
}
menu.addEventListener("click", () => toggleMenu(!header.classList.contains("open")));
document.addEventListener("click", e => {
  if (!menu.contains(e.target) && header.classList.contains("open")) toggleMenu(false);
});
document.addEventListener("focusin", e => {
  if (!header.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && header.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
let active = -1;
function updateNav() {
  header.classList.toggle("solid", window.scrollY > 18);
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= header.offsetHeight + 55 || bottom) index = i;
  });
  if (index !== active) {
    navLinks.forEach((a,i) => i === index ? a.setAttribute("aria-current","location") : a.removeAttribute("aria-current"));
    active = index;
  }
}
window.addEventListener("scroll", updateNav, {passive:true});
window.addEventListener("resize", () => {
  if (innerWidth > 760) toggleMenu(false);
  updateNav();
});
window.addEventListener("load", updateNav);
updateNav();

const stars = select("#stars");
for(let i=0; i<36; i++){
  const star = document.createElement("i");
  star.style.left = (Math.random()*95 + 1) + "%";
  star.style.top = (Math.random()*36 + 0.7) + "%";
  star.style.animationDuration = (3.6 + Math.random()*4) + "s";
  star.style.animationDelay = (-Math.random()*7) + "s";
  if(i%3) star.style.width = star.style.height = "1px";
  stars.append(star);
}

all("[data-open]").forEach(trigger => {
  const modal = document.getElementById(trigger.getAttribute("aria-controls"));
  trigger.addEventListener("click", () => {
    document.body.classList.add("lock");
    modal.showModal();
    select(".dialog-scroll", modal).scrollTop = 0;
  });
  select(".close",modal).addEventListener("click", () => modal.close());
  modal.addEventListener("click", e => {
    if (e.target === modal) modal.close();
  });
  modal.addEventListener("close", () => {
    document.body.classList.remove("lock");
    trigger.focus({preventScroll:true});
  });
});

all(".choices").forEach(group => {
  const buttons = all("button",group);
  buttons.forEach(button => button.addEventListener("click", () => {
    buttons.forEach(other => other.setAttribute("aria-pressed",String(other===button)));
    if(button.dataset.kind){
      select("#sample-item").textContent = button.textContent;
      select("#result").textContent = button.dataset.kind;
    }else{
      const type = button.dataset.filter;
      all(".openings li").forEach(row => row.hidden = type !== "all" && type !== row.dataset.type);
    }
  }));
});

const copy = select("#copy");
const statusText = select("#status");
let timer;
copy.addEventListener("click",async () => {
  const link = select(".email-row a");
  const address = link.textContent.trim();
  clearTimeout(timer);
  let success = false;
  try {
    await navigator.clipboard.writeText(address);
    success = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(link);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try { success = document.execCommand("copy"); } catch {}
    if(success) selection.removeAllRanges();
  }
  select("use", copy).setAttribute("href", success ? "#i-check" : "#i-copy");
  statusText.textContent = success ? "Email copied" : "Email selected. Use your device’s Copy command.";
  timer = setTimeout(() => {
    statusText.textContent = "";
    select("use", copy).setAttribute("href","#i-copy");
  }, 3500);
});
select("#year").textContent = new Date().getFullYear();

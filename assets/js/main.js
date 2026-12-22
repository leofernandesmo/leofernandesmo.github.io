// Reassembles obfuscated e-mail links at runtime so the address never
// appears in the static HTML, which keeps it out of reach of scrapers
// that only read raw page source.
document.querySelectorAll("[data-email-user]").forEach(function (el) {
	var address = el.getAttribute("data-email-user") + "@" + el.getAttribute("data-email-domain");
	el.href = "mailto:" + address;
	el.textContent = address;
});

// Opens a <details> accordion item when linked to directly via URL
// fragment (e.g. software.html#arrabida), since not all browsers
// auto-expand <details> on fragment navigation.
if (location.hash) {
	var target = document.querySelector(location.hash);
	if (target && target.tagName === "DETAILS") {
		target.open = true;
		target.scrollIntoView();
	}
}

// Highlights the link of the section currently in view in the course
// page's sticky menu (.course-nav).
(function () {
	var nav = document.querySelector(".course-nav");
	if (!nav || !("IntersectionObserver" in window)) return;
	var links = {};
	nav.querySelectorAll('a[href^="#"]').forEach(function (a) {
		links[a.getAttribute("href").slice(1)] = a;
	});
	var observer = new IntersectionObserver(function (entries) {
		entries.forEach(function (entry) {
			if (!entry.isIntersecting) return;
			var active = links[entry.target.id];
			if (!active) return;
			nav.querySelectorAll(".is-active").forEach(function (el) { el.classList.remove("is-active"); });
			active.classList.add("is-active");
			// Keep the active item visible inside the horizontally scrolling menu.
			nav.scrollTo({ left: active.offsetLeft - nav.clientWidth / 3, behavior: "smooth" });
		});
	}, { rootMargin: "-20% 0px -70% 0px" });
	Object.keys(links).forEach(function (id) {
		var section = document.getElementById(id);
		if (section) observer.observe(section);
	});
})();

// Course page hero: keep it fixed (fading as the content scrolls over it)
// only when its text fits the viewport; otherwise let it scroll with the
// page so nothing is clipped.
(function () {
	var hero = document.querySelector(".course-hero");
	var box = hero && hero.querySelector("article > div");
	if (!box) return;
	function update() {
		// 10rem of room for the fixed menu and the scroll-down arrow.
		var needed = box.offsetHeight + 10 * parseFloat(getComputedStyle(document.documentElement).fontSize);
		hero.classList.toggle("is-scrolling", needed > window.innerHeight);
	}
	update();
	window.addEventListener("resize", update);
	window.addEventListener("load", update);
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
})();

// Course pages: a "scroll down" arrow at the top, hidden once the reader
// starts scrolling.
(function () {
	var firstSection = document.querySelector(".course-section");
	if (!document.querySelector(".course-hero") || !firstSection) return;
	var hint = document.createElement("a");
	hint.className = "scroll-hint";
	hint.href = "#" + firstSection.id;
	hint.setAttribute("aria-label", "Scroll down to read the rest of the page");
	hint.innerHTML = '<span>Scroll down</span>' +
		'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
		'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
		'<path d="M6 9l6 6 6-6"/></svg>';
	document.body.appendChild(hint);
	function update() {
		hint.classList.toggle("is-hidden", window.scrollY > 40);
	}
	update();
	window.addEventListener("scroll", update, { passive: true });
})();

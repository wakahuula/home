// Run in a browser via /tests/smoke.html. No dependencies or CI required.
window.smokeDone = (async function runTests() {
  const results = [];
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  async function test(name, run) {
    try {
      await run();
      results.push({ name, passed: true });
    } catch (error) {
      results.push({ name, passed: false, error: error.message });
    }
    const item = document.createElement("li");
    const result = results.at(-1);
    item.textContent = `${result.passed ? "PASS" : "FAIL"}: ${name}${result.error ? ` — ${result.error}` : ""}`;
    document.querySelector("#results").appendChild(item);
  }

  async function withPage(path, width, height, run) {
    const iframe = document.createElement("iframe");
    iframe.title = `Test page: ${path}`;
    iframe.style.cssText = `position: fixed; top: 0; left: 0; width: ${width}px; height: ${height}px; border: 0;`;
    const loaded = new Promise((resolve) => { iframe.onload = resolve; });
    iframe.src = path;
    document.body.appendChild(iframe);
    try {
      await loaded;
      await run(iframe.contentDocument, iframe.contentWindow);
    } finally {
      iframe.remove();
    }
  }

  for (const [width, height] of [[320, 568], [375, 667], [1280, 180], [1280, 720]]) {
    await test(`Content remains reachable at ${width}×${height}`, () =>
      withPage("/", width, height, async (doc) => {
        const bounds = doc.querySelector(".intro").getBoundingClientRect();
        assert(bounds.top >= 0, `Content starts above the viewport: ${bounds.top}px`);
        assert(bounds.left >= 12, "Content needs a horizontal page margin");
        assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth, "Horizontal scrolling required");
      })
    );
  }

  await test("Content remains reachable at double text size", () =>
    withPage("/", 320, 568, async (doc) => {
      doc.documentElement.style.fontSize = "32px";
      const bounds = doc.querySelector(".intro").getBoundingClientRect();
      assert(bounds.top >= 0, "Large text clips the beginning of the page");
      assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth, "Large text requires horizontal scrolling");
    })
  );

  await test("Headings expose the page and its sections", () =>
    withPage("/", 375, 667, async (doc) => {
      assert(doc.querySelectorAll("h1").length === 1, "Expected one primary heading");
      assert(doc.querySelectorAll("section h2").length === 3, "All sections need headings");
    })
  );

  await test("Fediring arrows have descriptive accessible names", () =>
    withPage("/", 375, 667, async (doc) => {
      for (const direction of ["previous", "next"]) {
        const link = doc.querySelector(`a[href*="fediring.net/${direction}"]`);
        const name = link.getAttribute("aria-label") || link.textContent;
        assert(name.toLowerCase().includes(direction), `${direction} link only announces a symbol`);
      }
    })
  );

  await test("All homepage links have comfortable touch targets", () =>
    withPage("/", 320, 568, async (doc) => {
      for (const link of doc.querySelectorAll("a")) {
        const bounds = link.getBoundingClientRect();
        assert(bounds.height >= 44 && bounds.width >= 44, `${link.textContent}: target smaller than 44×44px`);
      }
    })
  );

  await test("404 page returns home and works on small screens", () =>
    withPage("/404.html", 320, 568, async (doc) => {
      assert(doc.documentElement.lang === "en", "Missing page language");
      assert(doc.querySelector('meta[name="viewport"]'), "Missing viewport metadata");
      const home = doc.querySelector('a[href="/"]');
      assert(home, "Home link does not lead to this site's root");
      const bounds = home.getBoundingClientRect();
      assert(bounds.height >= 44 && bounds.width >= 44, "Home link has a small touch target");
      assert(doc.querySelector("main"), "Missing main landmark");
      assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth, "404 page overflows horizontally");
    })
  );

  for (const [width, height] of [[320, 568], [360, 640], [375, 667], [768, 1024], [1024, 768], [1280, 720], [1920, 1080]]) {
    await test(`Page fits without scrolling at ${width}×${height}`, () =>
      withPage("/", width, height, async (doc) => {
        const root = doc.documentElement;
        assert(root.scrollHeight <= root.clientHeight, `Page is ${root.scrollHeight - root.clientHeight}px too tall`);
      })
    );
  }

  await test("Every blade has a name, a description and a destination or a private label", () =>
    withPage("/", 1280, 720, async (doc) => {
      const blades = [...doc.querySelectorAll(".blade")];
      assert(blades.length > 0, "No project blades");
      for (const blade of blades) {
        const name = blade.querySelector(".blade-name").textContent;
        assert(blade.querySelector(".blade-text").textContent, `${name}: missing description`);
        const isPrivate = Boolean(blade.querySelector(".is-private"));
        assert(isPrivate !== blade.matches("a[href]"), `${name}: private projects must not link, public ones must`);
      }
    })
  );

  await test("Web fonts load", () =>
    withPage("/", 1280, 720, async (doc) => {
      await doc.fonts.ready;
      const loaded = [...doc.fonts].filter((font) => font.status === "loaded").map((font) => font.family.replaceAll('"', ""));
      for (const family of ["Bricolage Grotesque", "Figtree"]) assert(loaded.includes(family), `${family} did not load`);
    })
  );

  await test("WebFinger points to the linked Fediverse account", () =>
    withPage("/", 1280, 720, async (doc) => {
      const response = await fetch("/.well-known/webfinger/index.json");
      const { links } = await response.json();
      const profile = links.find((link) => link.rel.endsWith("/profile-page")).href;
      assert(doc.querySelector(`a[href="${profile}"]`), `${profile} is not linked on the homepage`);
    })
  );

  await test("Blade images exist", () =>
    withPage("/", 1280, 720, async (doc) => {
      for (const img of doc.querySelectorAll(".blade img, .portrait")) {
        for (const src of [img.getAttribute("src"), img.dataset.preview].filter(Boolean)) {
          const response = await fetch(new URL(src, doc.baseURI));
          assert(response.ok, `${src}: ${response.status}`);
        }
      }
    })
  );

  await test("Hover opens one blade at a time and leaving closes it", () =>
    withPage("/", 1280, 720, async (doc, win) => {
      const enter = (item) => item.dispatchEvent(new win.PointerEvent("pointerenter", { pointerType: "mouse" }));
      const [first, second] = doc.querySelectorAll(".blades li");
      enter(first);
      enter(second);
      await wait(500);
      assert(doc.querySelectorAll(".is-open").length === 1, "Expected exactly one open blade");
      assert(second.offsetWidth > first.offsetWidth * 2, "Hovered blade did not widen");
      doc.querySelector(".blades").dispatchEvent(new win.PointerEvent("pointerleave", { pointerType: "mouse" }));
      assert(!doc.querySelector(".is-open"), "Blade stayed open");
    })
  );

  await test("First tap opens a blade, second tap follows its link", () =>
    withPage("/", 375, 667, async (doc, win) => {
      const link = doc.querySelectorAll(".blades a")[1];
      let followed = 0;
      doc.addEventListener("click", (event) => {
        if (!event.defaultPrevented) followed += 1;
        event.preventDefault();
      });
      const tap = () => {
        link.dispatchEvent(new win.PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }));
        link.focus();
        link.click();
      };
      tap();
      assert(followed === 0, "First tap left the page");
      assert(link.closest("li").matches(".is-open"), "First tap did not open the blade");
      tap();
      assert(followed === 1, "Second tap did not follow the link");
    })
  );

  const failed = results.filter((result) => !result.passed).length;
  document.querySelector("#summary").textContent = `${results.length - failed}/${results.length} passed; ${failed} failed.`;
  window.smokeResults = { results, failed };
  return window.smokeResults;
})();

// The donor-advised fund giving card for atime.org/donate. Two lines on the page:
//   <div id="atime-daf"></div>
//   <script src="ADDRESS/daf-form.js" data-api="SERVER ADDRESS" defer></script>
// The card number box is Sola's own frame. This script can never read what is typed in it.
(() => {
  const tag = document.currentScript;
  const api = tag.dataset.api.replace(/\/$/, "");
  const ifields = tag.dataset.ifields || "https://cdn.cardknox.com/ifields/3.5.2607.1401";
  const root = document.getElementById("atime-daf");
  if (!root) return;

  const uuid = () => crypto.randomUUID();
  let session;
  try {
    session = sessionStorage.dafSession ||= uuid();
  } catch {
    session = uuid();
  }
  const query = new URLSearchParams(location.search);
  const source = {
    session,
    page: location.href,
    referrer: document.referrer,
    utm_source: query.get("utm_source") || "",
    utm_medium: query.get("utm_medium") || "",
    utm_campaign: query.get("utm_campaign") || "",
  };
  const post = (path, body) =>
    fetch(`${api}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...source, ...body }),
      keepalive: path === "event",
    });
  const sent = new Set();
  const track = (kind, fund) => {
    const key = kind + (fund || "");
    if (sent.has(key)) return;
    sent.add(key);
    post("event", { kind, fund }).catch(() => {});
  };

  // The donate page's own look: its fonts, greys, aqua card, 16px corners and dark button.
  const css = `
  #atime-daf{--ink:#1a242a;--text:#4e565b;--line:#b8bfc3;--aqua:#f1f7f6;--bad:#a3261b;color:var(--ink);font:400 16px/1.5 InterDisplay,Inter,Arial,sans-serif}
  #atime-daf *{box-sizing:border-box}
  #atime-daf [hidden]{display:none!important}
  #atime-daf form{display:grid;grid-template-columns:repeat(6,1fr);gap:24px 16px;max-width:800px;margin:0 auto;padding:clamp(20px,4vw,40px);border:16px solid var(--aqua);border-radius:40px;background:#fff}
  #atime-daf .w6{grid-column:span 6}#atime-daf .w4{grid-column:span 4}#atime-daf .w3{grid-column:span 3}#atime-daf .w2{grid-column:span 2}
  #atime-daf h2{font:500 clamp(28px,4vw,40px)/1.15 P22MackinacPro,Georgia,serif;letter-spacing:0;color:var(--ink);margin:0;text-wrap:balance}
  #atime-daf label,#atime-daf legend{display:block;font:600 15px/1.4 InterDisplay,Inter,Arial,sans-serif;color:var(--ink);margin:0 0 8px;padding:0}
  #atime-daf fieldset{border:0;margin:0;padding:0;min-width:0}
  #atime-daf input[type=text],#atime-daf textarea,#atime-daf iframe{
    display:block;width:100%;height:56px;margin:0;padding:12px 16px;border:1px solid var(--line);border-radius:16px;background:#fff;color:var(--ink);font:inherit;box-shadow:none}
  #atime-daf iframe{padding:0}
  #atime-daf textarea{height:104px;resize:vertical}
  #atime-daf :is(input,textarea,button,summary):focus-visible{outline:2px solid var(--ink)!important;outline-offset:2px}
  #atime-daf .funds{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
  #atime-daf .funds label{position:relative;display:grid;place-items:center;height:88px;margin:0;padding:0 12px;border:1px solid var(--line);border-radius:16px;background:#fff;cursor:pointer}
  #atime-daf .funds img{display:block;width:auto;height:auto;max-width:100%;max-height:var(--h);margin:0}
  #atime-daf .funds input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
  #atime-daf .funds label:hover{border-color:var(--ink)}
  #atime-daf .funds label:has(:checked){border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
  #atime-daf .funds label:has(:focus-visible){outline:2px solid var(--ink);outline-offset:2px}
  #atime-daf .check{display:flex;gap:10px;align-items:center;font-weight:400;margin:0}
  #atime-daf input[type=checkbox]{width:20px;height:20px;margin:0;accent-color:var(--ink)}
  #atime-daf summary{width:fit-content;cursor:pointer;font-weight:600;font-size:15px}
  #atime-daf details>div{display:grid;grid-template-columns:repeat(6,1fr);gap:24px 16px;margin-top:20px}
  #atime-daf button{width:100%;padding:18px 20px;border:0;border-radius:16px;background:var(--ink);color:#fff;font:600 16px/24px InterDisplay,Inter,Arial,sans-serif;cursor:pointer;transition:background-color .3s ease}
  #atime-daf button:hover{background:#363d41}
  #atime-daf button:disabled{opacity:.6;cursor:default}
  #atime-daf .err{display:block;margin-top:6px;color:var(--bad);font-size:14px}
  #atime-daf .err:empty,#atime-daf [data-result]:empty{display:none}
  #atime-daf [aria-invalid=true]{border-color:var(--bad)!important}
  #atime-daf .result{padding:20px 24px;border-radius:24px;background:var(--aqua);color:var(--text)}
  #atime-daf .result strong{display:block;margin-bottom:4px;font:500 22px/1.3 P22MackinacPro,Georgia,serif;color:var(--ink)}
  #atime-daf .result.bad{background:#fff;border:1px solid var(--bad)}
  #atime-daf .small{margin:0;font-size:14px;color:var(--text)}
  #atime-daf .trap{position:absolute;left:-9999px}
  @media(max-width:600px){#atime-daf form{border-width:8px;border-radius:28px}#atime-daf .funds{grid-template-columns:1fr 1fr}#atime-daf .funds label{height:76px}
    #atime-daf .w4,#atime-daf .w3{grid-column:span 6}#atime-daf .w2{grid-column:span 6}#atime-daf details .w2{grid-column:span 3}#atime-daf details .w2:nth-child(2){grid-column:span 6}}`;

  // Each fund's own logo, beside this file. The height evens out how big they look.
  const logo = { ojc: 42, donorsfund: 32, pledger: 40, matbia: 25 };
  const tile = (f, _i, { length }, only = length === 1) => `<label style="--h:${logo[f.id] || 32}px"><input type="radio" name="fund" value="${f.id}"${only ? " checked" : ""}>${
    logo[f.id] ? `<img src="${new URL(`funds/${f.id}.svg`, tag.src)}" alt="${f.name}">` : f.name}</label>`;

  const field = (name, label, width, attrs = "") =>
    `<div class="w${width}"><label for="daf-${name}">${label}</label>
     <input type="text" id="daf-${name}" name="${name}" aria-describedby="daf-${name}-err" ${attrs}>
     <span class="err" id="daf-${name}-err"></span></div>`;

  function draw(cfg) {
    root.innerHTML = `<style>${css}</style>
    <form novalidate>
      <h2 class="w6">Give from your donor-advised fund</h2>
      <fieldset class="w6"><legend>Your fund</legend>
        <div class="funds">${cfg.funds.map(tile).join("")}</div>
        <span class="err" id="daf-fund-err"></span></fieldset>
      ${field("amount", "Amount in dollars", 6, 'inputmode="decimal" autocomplete="off"')}
      <div class="w4"><label id="daf-card-label">Card number</label>
        <iframe data-ifields-id="card-number" data-ifields-placeholder="" title="Card number" aria-labelledby="daf-card-label" src="${ifields}/ifield.htm"></iframe>
        <input type="hidden" name="xCardNum" data-ifields-id="card-number-token">
        <label data-ifields-id="card-data-error" hidden></label>
        <span class="err" id="daf-card-err"></span></div>
      ${field("exp", "Expiration (MM/YY)", 2, 'inputmode="numeric" autocomplete="off" maxlength="5"')}
      ${field("first_name", "First name", 3, 'autocomplete="given-name"')}
      ${field("last_name", "Last name", 3, 'autocomplete="family-name"')}
      ${field("email", "Email", 3, 'inputmode="email" autocomplete="email"')}
      ${field("phone", "Phone (optional)", 3, 'inputmode="tel" autocomplete="tel"')}
      ${field("dedication", "In honor or memory of (optional)", 6)}
      <div class="w6"><label for="daf-note">Note to ATIME (optional)</label><textarea id="daf-note" name="note"></textarea></div>
      <details class="w6"><summary>Add an address</summary><div>
        ${field("address", "Street address", 6, 'autocomplete="street-address"')}
        ${field("city", "City", 2, 'autocomplete="address-level2"')}
        ${field("state", "State", 2, 'autocomplete="address-level1"')}
        ${field("zip", "Zip", 2, 'autocomplete="postal-code"')}
      </div></details>
      <label class="check w6"><input type="checkbox" name="anonymous">Keep my gift anonymous</label>
      <div class="trap" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>
      <div class="w6"><button type="submit">Recommend this grant</button></div>
      <div class="w6" data-result role="status" aria-live="polite"></div>
      <p class="w6 small">Your card number goes straight to our payment processor. ATIME never sees or keeps it.</p>
    </form>`;

    const form = root.querySelector("form");
    const button = form.querySelector("button");
    const result = form.querySelector("[data-result]");
    let attempt = uuid();

    const showErrors = (errors) => {
      form.querySelectorAll(".err").forEach((e) => (e.textContent = ""));
      form.querySelectorAll("[aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
      let first;
      for (const [name, text] of Object.entries(errors)) {
        const spot = document.getElementById(`daf-${name}-err`);
        if (spot) spot.textContent = text;
        const box = document.getElementById(`daf-${name}`) || (name === "card" ? form.querySelector("iframe") : null);
        box?.setAttribute("aria-invalid", "true");
        first ||= box;
      }
      first?.focus();
    };
    const showResult = (r) => {
      const box = document.createElement("div");
      box.className = "result" + (r.ok ? "" : " bad");
      const title = document.createElement("strong");
      title.textContent = r.title;
      box.append(title, r.message);
      result.replaceChildren(box);
      return box;
    };
    const busy = (on) => {
      button.disabled = on;
      button.textContent = on ? "Sending to your fund" : "Recommend this grant";
    };

    form.addEventListener("input", (e) => {
      track("start");
      const err = document.getElementById(`daf-${e.target.name}-err`);
      if (err) err.textContent = "";
      e.target.removeAttribute("aria-invalid");
      if (e.target.name === "exp") {
        const d = e.target.value.replace(/\D/g, "").slice(0, 4);
        e.target.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
      }
    });
    form.addEventListener("change", (e) => e.target.name === "fund" && track("fund", e.target.value));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (button.disabled) return;
      busy(true);
      showErrors({});
      result.replaceChildren();
      track("submit");
      const token = await new Promise((done) =>
        window.getTokens(() => done(form.elements.xCardNum.value), () => done(""), 30000),
      );
      const f = form.elements;
      const body = { attempt_id: attempt, card_token: token, fund: f.fund.value, anonymous: f.anonymous.checked };
      for (const n of ["amount", "exp", "first_name", "last_name", "email", "phone", "address", "city", "state", "zip", "dedication", "note", "website"])
        body[n] = f[n].value;
      let r;
      try {
        r = await (await post("give", body)).json();
      } catch {
        // The gift may have reached the fund. The same attempt number makes a second press safe.
        showResult({
          ok: false,
          title: "We lost the connection.",
          message: `Press the button again to check. Your gift will not be sent twice. Questions: ${cfg.contact}.`,
        });
        return busy(false);
      }
      if (r.errors) {
        showErrors(r.errors);
        return busy(false);
      }
      const box = showResult(r.title ? r : { ok: false, title: "This gift did not go through.", message: `Please call ${cfg.contact}.` });
      if (r.ok) {
        form.replaceChildren(box);
        box.classList.add("w6");
        box.tabIndex = -1;
        return box.focus();
      }
      // A clear no may be tried again as a new attempt. An unclear answer or a repeat may not.
      if (["unknown", "duplicate"].includes(r.status)) {
        button.textContent = "Please do not send again";
        return;
      }
      attempt = uuid();
      window.clearIfield?.("card-number");
      f.xCardNum.value = "";
      busy(false);
    });

    window.setAccount(cfg.ifieldsKey, "ATIME DAF Giving", "1.0.0");
    window.setIfieldStyle("card-number", {
      border: "0", outline: "0", width: "100%", height: "54px", padding: "0 16px", "box-sizing": "border-box",
      "font-size": "16px", "font-family": "InterDisplay, Inter, Arial, sans-serif", color: "#1a242a",
    });
    window.enableAutoFormatting?.(" ");
  }

  const load = (src) =>
    new Promise((ok, no) => {
      const s = Object.assign(document.createElement("script"), { src, onload: ok, onerror: no });
      document.head.append(s);
    });
  // If anything is missing the card stays empty. A donor never sees a form that cannot work.
  (async () => {
    const cfg = await (await fetch(`${api}/config`)).json();
    if (!cfg.open || !cfg.funds.length) return;
    await load(`${ifields}/ifields.min.js`);
    draw(cfg);
    track("view");
  })().catch(() => root.replaceChildren());
})();

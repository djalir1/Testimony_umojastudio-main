import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tubwire — Umoja Studio" },
      { name: "description", content: "Tubwire uko serivisi ya Umoja Studio yakugendekeye." },
      { property: "og:title", content: "Tubwire — Umoja Studio" },
      { property: "og:description", content: "Ese wanyuzwe na service wahawe?" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Lang = "rw" | "en";

const t = {
  rw: {
    title: "Tubwire",
    subtitle: "Ese wanyuzwe na service wahawe?",
    logoAlt: "Ikirango cya Umoja Studio",
    placeholder: "Tubwire uko wakiriye service…",
    messageLabel: "Igitekerezo cyawe",
    rateLabel: "Duhe amanota",
    starsGroup: "Amanota mu nyenyeri",
    star: (n: number) => `Inyenyeri ${n}`,
    labels: ["", "Mbi", "Biraciriritse", "Byiza", "Byiza cyane", "Indashyikirwa"],
    errRating: "Hitamo umubare w'inyenyeri.",
    errText: "Andika amagambo make ku byo wabonye.",
    submit: "Ohereza igitekerezo",
    thanks: "Urakoze kudusangiza uko byakugendekeye!",
    hint: "Ubutumwa bwawe bufunguka kuri WhatsApp — kanda “Ohereza” gusa.",
    reopen: "Ongera ufungure WhatsApp",
    again: "Andika ikindi gitekerezo",
    waTitle: "_Igitekerezo gishya cy'umukiriya_",
    waRating: "Amanota",
    langGroup: "Hitamo ururimi",
  },
  en: {
    title: "Tell us",
    subtitle: "Were you satisfied with the service you received?",
    logoAlt: "Umoja Studio logo",
    placeholder: "Tell us how you found the service…",
    messageLabel: "Your feedback",
    rateLabel: "Rate us",
    starsGroup: "Star rating",
    star: (n: number) => `${n} star${n > 1 ? "s" : ""}`,
    labels: ["", "Poor", "Fair", "Good", "Great", "Exceptional"],
    errRating: "Please choose a star rating.",
    errText: "Please write a few words about your experience.",
    submit: "Send feedback",
    thanks: "Thank you for your feedback!",
    hint: "Your feedback opens in WhatsApp — just tap “Send”.",
    reopen: "Open WhatsApp again",
    again: "Write another",
    waTitle: "_New client feedback_",
    waRating: "Rating",
    langGroup: "Choose language",
  },
} as const;

// WhatsApp number that receives testimonies (international format, digits only).
const WHATSAPP_NUMBER = "250788394590";

function buildWhatsAppUrl(lang: Lang, rating: number, text: string) {
  const tr = t[lang];
  // Plain ★/☆ characters instead of emoji: emoji can arrive garbled through wa.me links.
  const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
  // Show the testimony as a WhatsApp quote block ("> " on every line).
  const quoted = text
    .trim()
    .split(/\r?\n/)
    .map((line) => `> ${line}`)
    .join("\n");
  const message = [
    "*UMOJA STUDIO*",
    tr.waTitle,
    "",
    `*${tr.waRating}:* ${stars}  ${rating}/5 · ${tr.labels[rating]}`,
    "",
    quoted,
  ].join("\n");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-9 w-9 sm:h-10 sm:w-10 transition-colors duration-300 ${filled ? "fill-star text-star" : "fill-transparent text-star-empty"}`} stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round">
      <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" />
    </svg>
  );
}

function Index() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [text, setText] = useState("");
  const [lang, setLang] = useState<Lang>("rw");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const [waUrl, setWaUrl] = useState("");

  useEffect(() => {
    setVisible(true);
    const saved = localStorage.getItem("umoja-lang");
    if (saved === "rw" || saved === "en") setLang(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${t[lang].title} — Umoja Studio`;
  }, [lang]);

  const changeLang = (l: Lang) => {
    setLang(l);
    setError("");
    try { localStorage.setItem("umoja-lang", l); } catch { /* storage unavailable */ }
  };

  const tr = t[lang];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 3) return setError(tr.errText);
    if (!rating) return setError(tr.errRating);
    setError("");
    const url = buildWhatsAppUrl(lang, rating, text);
    setWaUrl(url);
    // Open WhatsApp (app on phones, WhatsApp Web on desktop) with the testimony pre-filled.
    const win = window.open(url, "_blank");
    if (!win) window.location.href = url; // popup blocked: open in the same tab instead
    setDone(true);
  };

  const reset = () => { setDone(false); setRating(0); setText(""); setWaUrl(""); };
  const shown = hover || rating;

  return (
    <main className="relative min-h-dvh bg-glow flex items-center justify-center px-4 pt-20 pb-10 sm:px-5 sm:py-20">
      <div role="group" aria-label={tr.langGroup}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 flex rounded-full border bg-card/80 backdrop-blur-xl p-1 text-xs font-semibold tracking-wider shadow-card">
        {(["rw", "en"] as const).map((l) => (
          <button key={l} type="button" onClick={() => changeLang(l)} aria-pressed={lang === l}
            lang={l} aria-label={l === "rw" ? "Ikinyarwanda" : "English"}
            className={`min-w-11 rounded-full px-3 py-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>

      <section ref={ref} aria-labelledby="testimony-title" className={`w-full max-w-xl ${visible ? "animate-rise" : ""}`}>
        <header className="text-center mb-8 sm:mb-10">
          <img src="/umoja-logo.jpeg" alt={tr.logoAlt} width={80} height={80}
            className="mx-auto mb-5 h-16 w-16 sm:h-20 sm:w-20 rounded-full object-cover ring-1 ring-primary/40 shadow-card" />
          <p className="text-xs uppercase tracking-[0.35em] text-primary mb-4">UMOJA STUDIO</p>
          <h1 id="testimony-title" className="font-display text-5xl sm:text-7xl leading-none">{tr.title}</h1>
          <p className="mt-4 font-display italic text-xl sm:text-2xl text-muted-foreground">{tr.subtitle}</p>
        </header>

        <div className="rounded-3xl border bg-card backdrop-blur-xl shadow-card p-5 sm:p-10">
          {done ? (
            <div className="flex flex-col items-center text-center py-10 animate-scale-in" role="status">
              <div className="h-20 w-20 rounded-full bg-primary/15 ring-1 ring-primary/40 flex items-center justify-center mb-6">
                <svg viewBox="0 0 24 24" className="h-10 w-10 text-primary" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path className="animate-draw" d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </div>
              <p className="font-display text-2xl sm:text-3xl">{tr.thanks}</p>
              <p className="mt-3 text-sm text-muted-foreground">{tr.hint}</p>
              {waUrl && (
                <a href={waUrl} target="_blank" rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-all duration-300 hover:-translate-y-0.5 hover:shadow-cta">
                  {tr.reopen}
                </a>
              )}
              <button onClick={reset} className="mt-8 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline transition-colors">{tr.again}</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-8">
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} maxLength={1000}
                placeholder={tr.placeholder} aria-label={tr.messageLabel}
                className="w-full resize-none rounded-2xl border bg-input/40 px-5 py-4 text-base leading-relaxed placeholder:text-muted-foreground/70 outline-none transition-all duration-300 focus:border-primary/60 focus:bg-input/70 focus:ring-4 focus:ring-primary/15" />

              <div className="text-center">
                <p id="rate-label" className="mb-3 text-sm font-medium tracking-wide text-foreground">{tr.rateLabel}</p>
                <div className="flex justify-center gap-0.5 sm:gap-1.5" role="radiogroup" aria-labelledby="rate-label" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={tr.star(n)}
                      onMouseEnter={() => setHover(n)}
                      onClick={() => { setRating(n); setPopKey((k) => k + 1); setError(""); }}
                      className="p-1 rounded-full transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <span key={n <= rating ? `${popKey}-${n}` : n} className={`block ${n <= rating && popKey ? "animate-pop" : ""}`} style={{ animationDelay: `${(n - 1) * 45}ms` }}>
                        <Star filled={n <= shown} />
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-3 h-5 text-sm text-muted-foreground transition-opacity">{tr.labels[shown]}</p>
              </div>

              {error && <p className="text-sm text-destructive text-center">{error}</p>}

              <button type="submit" className="group w-full rounded-full bg-primary text-primary-foreground py-4 font-medium tracking-wide transition-all duration-300 hover:-translate-y-0.5 hover:shadow-cta active:translate-y-0">
                {tr.submit}
                <span className="inline-block ml-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

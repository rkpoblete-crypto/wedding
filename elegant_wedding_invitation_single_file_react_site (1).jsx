import React, { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  Send,
  Phone,
  Mail,
  Gift,
  Images,
  Heart,
  Music,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Toaster, toast } from "sonner";

// ==========================
// CONFIG — edit these values
// ==========================
const CONFIG = {
  couple: {
    bride: "Lanie",
    groom: "Rekem",
  },
  images: {
    // replace with your hosted photos or uploaded URLs
    hero:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=2068&auto=format&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1487412912498-0447578fcca8?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1503104834685-7205e8607eb9?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=1200&auto=format&fit=crop",
    ],
  },
  event: {
    date: "2025-12-28T15:30:00+08:00",
    venueName: "St. Augustine Parish Church",
    address: "Poblacion, Initao, Misamis Oriental, Philippines",
    mapsQuery:
      "St.%20Augustine%20Parish%20Church%20Poblacion%20Initao%20Misamis%20Oriental",
    reception: {
      name: "Libertad Seaside Pavilion",
      address: "Libertad, Misamis Oriental, Philippines",
    },
    dressCode: "Filipiniana / Barong Tagalog • Pastel tones",
  },
  contact: {
    phone: "+63 917 000 0000",
    email: "rsvp@rekem-lanie.wedding",
  },
  registry: [
    { label: "Cash Gifting (GCash)", url: "https://example.com/gcash-qr" },
    { label: "Home Essentials Wishlist", url: "https://example.com/wishlist" },
  ],
};

// ==========================
// Hooks & Utilities
// ==========================
function useCountdown(targetISO) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return useMemo(() => {
    const target = new Date(targetISO).getTime();
    const diff = Math.max(0, target - now.getTime());
    const s = Math.floor(diff / 1000);
    const days = Math.floor(s / 86400);
    const hours = Math.floor((s % 86400) / 3600);
    const minutes = Math.floor((s % 3600) / 60);
    const seconds = s % 60;
    return { days, hours, minutes, seconds, done: diff === 0 };
  }, [now, targetISO]);
}

// Animated floral overlay (subtle, wine-red tone)
function FloralBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-rose-900/30"
          initial={{ opacity: 0, y: -40, rotate: (i % 2 === 0 ? -10 : 10) }}
          animate={{ opacity: [0.35, 0.7, 0.35], y: [0, 700], rotate: [0, 360] }}
          transition={{ duration: 24 + i * 3, repeat: Infinity, ease: "linear" }}
          style={{ left: `${(i * 13) % 100}%`, top: `${-10 + i * 8}%` }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-14 h-14">
            <path d="M12 2a6 6 0 016 6c0 1.657-.672 3.156-1.757 4.243A5.985 5.985 0 0118 14a6 6 0 11-12 0c0-1.657.672-3.156 1.757-4.243A5.985 5.985 0 016 8a6 6 0 016-6z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

function downloadICS({ title, description, location, startISO, durationMinutes = 120 }) {
  const dtStart = new Date(startISO);
  const dtEnd = new Date(dtStart.getTime() + durationMinutes * 60000);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Elegant Wedding//EN\nBEGIN:VEVENT\nUID:${crypto && crypto.randomUUID ? crypto.randomUUID() : String(Math.random())}\nDTSTAMP:${fmt(new Date())}\nDTSTART:${fmt(dtStart)}\nDTEND:${fmt(dtEnd)}\nSUMMARY:${title}\nDESCRIPTION:${description}\nLOCATION:${location}\nEND:VEVENT\nEND:VCALENDAR`;
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${title.replace(/\s+/g, "_")}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

function copyToClipboard(text) {
  navigator.clipboard
    .writeText(text)
    .then(() => toast.success("Copied to clipboard"))
    .catch(() => toast.error("Copy failed"));
}

// Small styled helpers
const Pill = ({ children }) => (
  <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm shadow-sm bg-white/90 backdrop-blur">
    {children}
  </span>
);

const Section = ({ id, title, icon: Icon, children, description }) => (
  <section id={id} className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3 text-rose-900">
        <Icon className="w-6 h-6" />
        <h2 className="text-2xl sm:text-3xl font-semibold">{title}</h2>
      </div>
      {description && <p className="text-muted-foreground max-w-3xl">{description}</p>}
      {children}
    </motion.div>
  </section>
);

// ==========================
// Main Page Component
// ==========================
export default function WeddingInvitation() {
  const { days, hours, minutes, seconds } = useCountdown(CONFIG.event.date);
  const fullNames = `${CONFIG.couple.groom} & ${CONFIG.couple.bride}`;

  const mailto = useMemo(() => {
    const subject = encodeURIComponent(`RSVP for ${fullNames}`);
    const body = encodeURIComponent(
      `Hi! I would like to RSVP for the wedding.\n\nName: \nGuests (incl. me): \nDietary Notes: \nMessage: `
    );
    return `mailto:${CONFIG.contact.email}?subject=${subject}&body=${body}`;
  }, [fullNames]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white text-slate-800 relative">
      <Toaster richColors position="top-center" />

      {/* animated floral overlay */}
      <FloralBackground />

      {/* NAV */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b">
        <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <a href="#top" className="font-semibold tracking-wide flex items-center gap-2 text-rose-900">
            <Heart className="w-5 h-5" /> {fullNames}
          </a>
          <div className="hidden sm:flex items-center gap-4 text-sm text-rose-900">
            <a href="#details" className="hover:underline">Details</a>
            <a href="#rsvp" className="hover:underline">RSVP</a>
            <a href="#map" className="hover:underline">Map</a>
            <a href="#gallery" className="hover:underline">Photos</a>
            <a href="#registry" className="hover:underline">Gifts</a>
            <a href="#faq" className="hover:underline">FAQ</a>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section id="top" className="relative">
        <div className="absolute inset-0 overflow-hidden">
          <img src={CONFIG.images.hero} alt="Couple" className="h-[60vh] w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-white"></div>
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-[60vh] flex flex-col items-center justify-center text-center text-white">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="text-sm uppercase tracking-[0.35em]">We’re getting married</div>
            <h1 className="text-4xl sm:text-6xl font-bold mt-2 drop-shadow text-rose-100">{fullNames}</h1>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Pill>
                <Calendar className="w-4 h-4" /> {new Date(CONFIG.event.date).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })}
              </Pill>
              <Pill>
                <MapPin className="w-4 h-4" /> {CONFIG.event.venueName}
              </Pill>
            </div>
          </motion.div>

          <div className="mt-8 grid grid-cols-4 gap-3 w-full max-w-md">
            {[{ label: "Days", value: days }, { label: "Hours", value: hours }, { label: "Minutes", value: minutes }, { label: "Seconds", value: seconds }].map((b, i) => (
              <div key={i} className="bg-rose-900/95 text-white rounded-2xl px-4 py-3 text-center shadow">
                <div className="text-2xl font-bold tabular-nums">{String(b.value).padStart(2, "0")}</div>
                <div className="text-xs uppercase tracking-wider">{b.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <Button size="lg" className="bg-rose-900 text-white hover:bg-rose-800" onClick={() =>
              downloadICS({
                title: `${fullNames} – Wedding Ceremony`,
                description: `Join us for our wedding at ${CONFIG.event.venueName}.`,
                location: `${CONFIG.event.venueName}, ${CONFIG.event.address}`,
                startISO: CONFIG.event.date,
                durationMinutes: 120,
              })
            }>
              <Calendar className="w-4 h-4 mr-2" /> Add to Calendar
            </Button>

            <Button size="lg" variant="outline" className="border-rose-900 text-rose-900 hover:bg-rose-100" asChild>
              <a href="#rsvp"><Send className="w-4 h-4 mr-2" /> RSVP</a>
            </Button>
          </div>
        </div>
      </section>

      {/* DETAILS */}
      <Section id="details" title="Event Details" icon={Clock} description="We can’t wait to celebrate with you! Here’s the plan for the day.">
        <div className="grid sm:grid-cols-2 gap-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Calendar className="w-5 h-5" /> Ceremony</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p><strong>Time:</strong> {new Date(CONFIG.event.date).toLocaleTimeString(undefined, { timeStyle: "short" })}</p>
              <p><strong>Venue:</strong> {CONFIG.event.venueName}</p>
              <p><strong>Address:</strong> {CONFIG.event.address}</p>
              <p><strong>Dress Code:</strong> {CONFIG.event.dressCode}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5" /> Reception</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p><strong>Starts:</strong> 6:00 PM</p>
              <p><strong>Venue:</strong> {CONFIG.event.reception.name}</p>
              <p><strong>Address:</strong> {CONFIG.event.reception.address}</p>
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* RSVP */}
      <Section id="rsvp" title="RSVP" icon={Send} description="Kindly respond on or before December 1, 2025.">
        <RSVPForm mailto={mailto} />
        <div className="mt-4 text-sm text-muted-foreground flex items-center gap-3">
          <Mail className="w-4 h-4" /> {CONFIG.contact.email}
          <span className="inline-block w-px h-4 bg-border" />
          <Phone className="w-4 h-4" /> {CONFIG.contact.phone}
        </div>
      </Section>

      {/* MAP */}
      <Section id="map" title="Location Map" icon={MapPin} description="Tap to open directions in Google Maps.">
        <div className="rounded-2xl overflow-hidden shadow-lg border">
          <iframe
            title="Google Map"
            width="100%"
            height="380"
            loading="lazy"
            allowFullScreen
            src={`https://www.google.com/maps?q=${CONFIG.event.mapsQuery}&output=embed`}
          />
        </div>
        <div className="mt-3">
          <Button variant="outline" asChild>
            <a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${CONFIG.event.mapsQuery}`}>
              <MapPin className="w-4 h-4 mr-2" /> Open in Google Maps
            </a>
          </Button>
        </div>
      </Section>

      {/* GALLERY */}
      <Section id="gallery" title="Photo Gallery" icon={Images} description="A peek into our story.">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CONFIG.images.gallery.map((src, i) => (
            <motion.div key={i} className="aspect-[3/4] rounded-xl overflow-hidden border shadow" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
              <img src={src} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
            </motion.div>
          ))}
        </div>
      </Section>

      {/* REGISTRY */}
      <Section id="registry" title="Gifts & Registry" icon={Gift} description="Your presence is the greatest gift! If you wish to bless us further, here are some options.">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CONFIG.registry.map((item, i) => (
            <Card key={i} className="shadow">
              <CardContent className="p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="font-medium">{item.label}</div>
                  <a href={item.url} target="_blank" rel="noreferrer" className="text-sm text-primary underline break-all">{item.url}</a>
                </div>
                <Button variant="outline" size="icon" onClick={() => copyToClipboard(item.url)}>
                  <Copy className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <Section id="faq" title="FAQ" icon={Heart}>
        <div className="grid md:grid-cols-2 gap-6 text-sm">
          <Card className="shadow">
            <CardHeader>
              <CardTitle>Can I bring a plus-one?</CardTitle>
            </CardHeader>
            <CardContent>We love kids and friends, but due to limited seating, we kindly request only those named on your invitation.</CardContent>
          </Card>

          <Card className="shadow">
            <CardHeader>
              <CardTitle>Is there a dress code?</CardTitle>
            </CardHeader>
            <CardContent>{CONFIG.event.dressCode}</CardContent>
          </Card>

          <Card className="shadow">
            <CardHeader>
              <CardTitle>What time should I arrive?</CardTitle>
            </CardHeader>
            <CardContent>Please arrive 30 minutes early to be seated before the ceremony begins.</CardContent>
          </Card>

          <Card className="shadow">
            <CardHeader>
              <CardTitle>How do I share photos?</CardTitle>
            </CardHeader>
            <CardContent>Use our hashtag <strong>#Forever{CONFIG.couple.groom}And{CONFIG.couple.bride}</strong> on social media!</CardContent>
          </Card>
        </div>
      </Section>

      {/* FOOTER */}
      <footer className="border-t py-10 mt-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-2"><Music className="w-4 h-4" />
            <span>Turn up the love • {new Date(CONFIG.event.date).toLocaleDateString(undefined, { dateStyle: "full" })}</span>
          </div>
          <div>Designed with ♥ for {fullNames}. © {new Date().getFullYear()}</div>
        </div>
      </footer>
    </div>
  );
}

// ==========================
// RSVP Form (separate component)
// ==========================
function RSVPForm({ mailto }) {
  const [form, setForm] = useState({ name: "", email: "", guests: 1, dietary: "", message: "", consent: false });
  const [sending, setSending] = useState(false);
  const valid = form.name && form.email && form.consent;

  const handleChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!valid) {
      toast.error("Please complete required fields and consent.");
      return;
    }
    setSending(true);

    const body = encodeURIComponent(
      `RSVP Details\n———————\nName: ${form.name}\nEmail: ${form.email}\nGuests (incl. me): ${form.guests}\nDietary: ${form.dietary || "None"}\nMessage: ${form.message || ""}`
    );

    // Replace the body in the mailto template with our filled body
    const url = mailto.replace(/(&|\?)body=[^&]*/, (m) => m.split("body=")[0] + `body=${body}`);

    // Open the user's email client with a prefilled draft
    window.location.href = url;

    setTimeout(() => {
      setSending(false);
      toast.success("Thanks! Your email draft is ready — please hit Send.", { icon: <CheckCircle2 /> });
    }, 600);
  };

  return (
    <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
      <div className="sm:col-span-1">
        <Input placeholder="Full name*" value={form.name} onChange={(e) => handleChange("name", e.target.value)} />
      </div>
      <div className="sm:col-span-1">
        <Input type="email" placeholder="Email address*" value={form.email} onChange={(e) => handleChange("email", e.target.value)} />
      </div>
      <div className="sm:col-span-1">
        <Input type="number" min={1} max={10} placeholder="Number of guests*" value={form.guests} onChange={(e) => handleChange("guests", Number(e.target.value))} />
      </div>
      <div className="sm:col-span-1">
        <Input placeholder="Dietary restrictions (optional)" value={form.dietary} onChange={(e) => handleChange("dietary", e.target.value)} />
      </div>
      <div className="sm:col-span-2">
        <Textarea placeholder="Message to the couple (optional)" value={form.message} onChange={(e) => handleChange("message", e.target.value)} />
      </div>

      <div className="sm:col-span-2 flex items-center gap-2 text-sm">
        <Checkbox id="consent" checked={form.consent} onCheckedChange={(v) => handleChange("consent", Boolean(v))} />
        <label htmlFor="consent">I consent to share my details for RSVP purposes.*</label>
      </div>

      <div className="sm:col-span-2 flex items-center gap-3">
        <Button type="submit" disabled={!valid || sending} className="bg-rose-900 text-white hover:bg-rose-800">
          <Send className="w-4 h-4 mr-2" /> {sending ? "Preparing email…" : "Submit RSVP"}
        </Button>

        {/* Email as an alternative — fixed className string and properly closed tags */}
        <Button variant="outline" type="button" asChild className="border-rose-900 text-rose-900 hover:bg-rose-100">
          <a href={mailto}><Mail className="w-4 h-4 mr-2" /> Email instead</a>
        </Button>
      </div>
    </form>
  );
}

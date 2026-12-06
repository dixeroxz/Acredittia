"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Api from "@/lib/cliente";
import { Campo } from "@/components/ui";
import LogoMark from "@/components/landing/LogoMark";

const FOTOS_FAENA = [
  {
    url: "https://images.pexels.com/photos/2101137/pexels-photo-2101137.jpeg?auto=compress&cs=tinysrgb&w=1600",
    label: "⛏️ Gran minería",
  },
  {
    url: "https://images.pexels.com/photos/1078884/pexels-photo-1078884.jpeg?auto=compress&cs=tinysrgb&w=1600",
    label: "🏗️ Faena",
  },
  {
    url: "https://images.pexels.com/photos/257700/pexels-photo-257700.jpeg?auto=compress&cs=tinysrgb&w=1600",
    label: "🏭 Planta",
  },
];

const POLVO = [
  { left: "8%", delay: "0s", size: 3 },
  { left: "18%", delay: "2s", size: 2 },
  { left: "31%", delay: "4.5s", size: 4 },
  { left: "46%", delay: "1s", size: 2 },
  { left: "62%", delay: "3.2s", size: 3 },
  { left: "74%", delay: "5.5s", size: 2 },
  { left: "86%", delay: "1.8s", size: 4 },
  { left: "93%", delay: "6s", size: 2 },
];

function FondoFaena({ children }: { children: ReactNode }) {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlide((s) => (s + 1) % FOTOS_FAENA.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <main className="login-shell relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {FOTOS_FAENA.map((s, i) => (
          <div
            key={s.url}
            className={`login-slide absolute inset-0 bg-cover bg-center transition-opacity duration-[1800ms] ${
              i === slide ? "login-slide-on opacity-100" : "opacity-0"
            }`}
            style={{ backgroundImage: `url('${s.url}')` }}
          />
        ))}
        <div className="login-overlay absolute inset-0" />
        <div className="login-sweep absolute inset-y-0 -left-1/3 w-2/3" />
        {POLVO.map((p) => (
          <span
            key={p.left}
            className="login-dust absolute bottom-0 rounded-full bg-white/80"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      <Link
        href="/"
        className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0F172A]/55 px-3.5 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-[#0F172A]/80"
      >
        <LogoMark className="h-4 w-4" fill="#8BAAFF" />
        Volver al inicio
      </Link>

      <p className="absolute bottom-4 left-4 z-20 hidden text-xs font-semibold tracking-wide text-white/70 sm:block">
        {FOTOS_FAENA[slide]?.label}
      </p>

      <div className="relative z-10 w-full max-w-md">{children}</div>
    </main>
  );
}

type Pestana = "login" | "registro" | "recuperar";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Pestana>("login");
  const [pendiente, setPendiente] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(false);
  const [f, setF] = useState({ email: "", password: "", empresa: "", rut: "", pass2: "" });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [k]: e.target.value });

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setAviso(""); setCargando(true);
    try {
      const r = await Api.auth.login(f.email, f.password);
      Api.setSession(r.access_token, r.refresh_token, r.user);
      router.push(r.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      // El backend distingue la solicitud en revisión de la cuenta desactivada
      // (403 CUENTA_DESACTIVADA): en el segundo caso el mensaje ya lo explica.
      if (Api.esApiError(err) && err.code === "ACCOUNT_PENDING") setPendiente(true);
      else setError(Api.mensajeError(err));
    } finally { setCargando(false); }
  };

  const registrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (f.password !== f.pass2) { setError("Las contraseñas no coinciden"); return; }
    setCargando(true);
    try {
      await Api.auth.register({ empresa: f.empresa, rut: f.rut, email: f.email, password: f.password });
      setPendiente(true);
    } catch (err) { setError(Api.mensajeError(err)); } finally { setCargando(false); }
  };

  const recuperar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setAviso(""); setCargando(true);
    try {
      // Responde siempre 200 con el mismo mensaje, exista o no la cuenta.
      const r = await Api.auth.olvidePassword(f.email);
      setAviso(r.message);
    } catch (err) { setError(Api.mensajeError(err)); } finally { setCargando(false); }
  };

  if (pendiente) {
    return (
      <FondoFaena>
        <div className="rounded-2xl border border-white/40 bg-white p-8 text-center shadow-[0_24px_60px_rgba(8,14,28,.45)]">
          <div className="text-4xl">⏳</div>
          <h1 className="mt-3 font-display text-xl font-bold text-[#0F172A]">Solicitud en revisión</h1>
          <p className="mt-2 text-sm text-slate-600">
            Tu cuenta está siendo revisada por nuestro equipo. Te notificaremos por email al ser aprobada.
          </p>
          <button className="btn-ghost mt-5" onClick={() => setPendiente(false)}>Volver</button>
        </div>
      </FondoFaena>
    );
  }

  return (
    <FondoFaena>
      <div className="max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-2xl border border-white/50 bg-white/95 p-6 shadow-[0_24px_60px_rgba(8,14,28,.45)] backdrop-blur-sm sm:p-8">
        <div className="mb-1 flex items-center justify-center gap-2">
          <LogoMark className="h-6 w-6" />
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A]">
            ACREDIT<span className="text-[#3D62F5]">TIA</span>
          </h1>
        </div>
        <p className="mb-6 text-center text-sm text-slate-500">Acreditación de contratistas sin fricción</p>
        <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm font-semibold">
          {(["login", "registro"] as const).map((t) => (
            <button key={t} onClick={() => { setTab(t); setError(""); setAviso(""); }}
              className={`rounded-md py-2 ${tab === t ? "bg-[#3D62F5] text-white shadow" : "text-slate-500"}`}>
              {t === "login" ? "Ingresar" : "Crear cuenta"}
            </button>
          ))}
        </div>
        {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {aviso && <p className="mb-4 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-800">{aviso}</p>}
        {tab === "login" && (
          <form onSubmit={login} className="space-y-4">
            <Campo etiqueta="Email"><input className="input" type="email" value={f.email} onChange={set("email")} required /></Campo>
            <Campo etiqueta="Contraseña"><input className="input" type="password" value={f.password} onChange={set("password")} required /></Campo>
            <button className="btn-primary w-full py-2.5" disabled={cargando}>
              {cargando ? "Ingresando..." : "Ingresar a la plataforma →"}
            </button>
            <button type="button" className="w-full text-center text-xs text-slate-500 hover:underline"
              onClick={() => { setTab("recuperar"); setError(""); setAviso(""); }}>
              ¿Olvidaste tu contraseña?
            </button>
            <p className="text-center text-xs text-slate-400">Demo: demo@acredittia.cl / Demo2026! · Admin: admin@acredittia.cl / Admin2026!</p>
          </form>
        )}
        {tab === "registro" && (
          <form onSubmit={registrar} className="space-y-4">
            <Campo etiqueta="Razón social"><input className="input" value={f.empresa} onChange={set("empresa")} required /></Campo>
            <Campo etiqueta="RUT empresa"><input className="input" placeholder="76.543.210-9" value={f.rut} onChange={set("rut")} required /></Campo>
            <Campo etiqueta="Email"><input className="input" type="email" value={f.email} onChange={set("email")} required /></Campo>
            <Campo etiqueta="Contraseña"><input className="input" type="password" minLength={8} value={f.password} onChange={set("password")} required /></Campo>
            <Campo etiqueta="Repite la contraseña"><input className="input" type="password" value={f.pass2} onChange={set("pass2")} required /></Campo>
            <button className="btn-primary w-full py-2.5" disabled={cargando}>
              {cargando ? "Creando..." : "Crear cuenta y comenzar →"}
            </button>
          </form>
        )}
        {tab === "recuperar" && (
          <form onSubmit={recuperar} className="space-y-4">
            <p className="text-sm text-slate-600">
              Te enviaremos un enlace para restablecer la contraseña. Tras el
              cambio hay que volver a ingresar en todos los dispositivos.
            </p>
            <Campo etiqueta="Email"><input className="input" type="email" value={f.email} onChange={set("email")} required /></Campo>
            <button className="btn-primary w-full py-2.5" disabled={cargando}>
              {cargando ? "Enviando..." : "Enviar instrucciones"}
            </button>
            <button type="button" className="w-full text-center text-xs text-slate-500 hover:underline"
              onClick={() => { setTab("login"); setError(""); setAviso(""); }}>
              ← Volver a ingresar
            </button>
          </form>
        )}
      </div>
    </FondoFaena>
  );
}

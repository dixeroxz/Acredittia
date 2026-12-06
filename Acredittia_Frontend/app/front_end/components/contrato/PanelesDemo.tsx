"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type AlertaTerreno,
  type ConfigAlertasIA,
  type ConvAgente,
  type DocFaena,
  type EstadoDemoContrato,
  type ItemArranque,
  type MsgChat,
  GRUPOS_REQ_AREA,
  cargarAreasReq,
  cargarDemoContrato,
  guardarAreasReq,
  guardarDemoContrato,
  responderChatLocal,
} from "@/lib/front-only";

type PropsBase = {
  contratoId: string;
  codigo: string;
  faena: string;
  nombreContrato?: string;
  personalAcred?: { ok: number; total: number };
  equiposAcred?: { ok: number; total: number };
};

function useDemo(contratoId: string, codigo: string) {
  const [estado, setEstado] = useState<EstadoDemoContrato | null>(null);
  useEffect(() => {
    setEstado(cargarDemoContrato(contratoId, codigo));
  }, [contratoId, codigo]);
  const save = (next: EstadoDemoContrato) => {
    setEstado(next);
    guardarDemoContrato(contratoId, next);
  };
  return { estado, save };
}

const SUGERENCIAS = [
  "¿Cómo va el contrato?",
  "¿Qué vence en los próximos 30 días?",
  "Muéstrame las alertas",
  "¿Quiénes están bloqueados?",
  "Agrega el requisito Examen de Altura Física para trabajadores",
  "Elimina el requisito Finiquito Anterior",
  "Lista los requisitos del contrato",
];

export function PanelChatContrato({
  contratoId, codigo, faena, nombreContrato, personalAcred, equiposAcred,
}: PropsBase) {
  const { estado, save } = useDemo(contratoId, codigo);
  const [texto, setTexto] = useState("");
  if (!estado) return <p className="text-sm text-slate-500">Cargando chat…</p>;

  const enviar = (raw: string) => {
    const msg = raw.trim();
    if (!msg) return;
    const at = new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
    const user: MsgChat = { id: `u-${Date.now()}`, rol: "user", texto: msg, at };
    const ia: MsgChat = {
      id: `ia-${Date.now()}`,
      rol: "ia",
      texto: responderChatLocal(msg, { codigo, faena }),
      at,
    };
    save({ ...estado, chat: [...estado.chat, user, ia] });
    setTexto("");
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_280px]">
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-3">
          <h3 className="font-bold text-slate-800">Chat del contrato</h3>
          <p className="text-xs text-slate-500">
            Pregunta por el estado, vencimientos y alertas, o pide cambios en los requisitos
          </p>
        </div>
        <div className="flex max-h-[420px] flex-col gap-3 overflow-y-auto p-4">
          {estado.chat.map((m) => (
            <div
              key={m.id}
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.rol === "ia"
                  ? "self-start rounded-bl-md bg-slate-100 text-slate-800"
                  : "self-end rounded-br-md bg-[#3D62F5] text-white"
              }`}
            >
              {m.texto}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-4 py-2">
          {SUGERENCIAS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => enviar(s)}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-[#3D62F5] hover:text-[#3D62F5]"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          className="flex gap-2 border-t border-slate-100 p-3"
          onSubmit={(e) => { e.preventDefault(); enviar(texto); }}
        >
          <input
            className="input flex-1"
            placeholder="Escribe tu pregunta…"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
          <button type="submit" className="btn-primary px-4">Enviar</button>
        </form>
      </div>
      <aside className="space-y-3">
        <KpiBox titulo="CONTRATO" valor={codigo} sub={`${faena}${nombreContrato ? ` · ${nombreContrato}` : ""}`} />
        <KpiBox
          titulo={`TRABAJADORES (${personalAcred?.total ?? 0})`}
          valor={`${personalAcred?.ok ?? 0} acreditados`}
          sub={`${Math.max(0, (personalAcred?.total ?? 0) - (personalAcred?.ok ?? 0))} en proceso / otros`}
        />
        <KpiBox
          titulo={`EQUIPOS (${equiposAcred?.total ?? 0})`}
          valor={`${equiposAcred?.ok ?? 0} acreditados`}
          sub={`${Math.max(0, (equiposAcred?.total ?? 0) - (equiposAcred?.ok ?? 0))} pendientes`}
        />
        <KpiBox titulo="ALERTAS" valor={`${estado.alertasTerreno.length} terreno`} sub="Ver Documentos Faena y Alertas IA" />
      </aside>
    </div>
  );
}

function KpiBox({ titulo, valor, sub }: { titulo: string; valor: string; sub: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{titulo}</div>
      <div className="mt-1 text-sm font-bold text-slate-800">{valor}</div>
      <div className="text-xs text-slate-500">{sub}</div>
    </div>
  );
}

export function PanelDocsFaena({ contratoId, codigo, faena }: PropsBase) {
  const { estado, save } = useDemo(contratoId, codigo);
  if (!estado) return <p className="text-sm text-slate-500">Cargando…</p>;

  const subir = (file: File | null) => {
    if (!file) return;
    const doc: DocFaena = {
      id: `df-${Date.now()}`,
      titulo: file.name.replace(/\.[^.]+$/, ""),
      tipo: "Estándar",
      version: "Rev. 1",
      fecha: new Date().toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" }),
      requisitos: 0,
      fuente: "Empresa",
    };
    save({ ...estado, docsFaena: [doc, ...estado.docsFaena] });
  };

  const quitar = (id: string) => {
    save({ ...estado, docsFaena: estado.docsFaena.filter((d) => d.id !== id) });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-800">Documentos de faena</h3>
          <p className="max-w-2xl text-sm text-slate-500">
            Estándares, manuales y reglamentos de {faena}. Quedan disponibles para todo el contrato
            y la IA extrae sus requisitos de terreno para generar alertas.
          </p>
        </div>
        <label className="btn-primary cursor-pointer px-3 py-2 text-sm">
          ↑ Subir documento de faena
          <input type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={(e) => subir(e.target.files?.[0] ?? null)} />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MiniStat ico="📄" label="Documentos de faena" valor={String(estado.docsFaena.length)} />
        <MiniStat ico="📋" label="Requisitos de terreno" valor={String(estado.terreno.length)} />
        <MiniStat ico="⛔" label="Alertas generadas" valor={String(estado.alertasTerreno.length)} />
      </div>
      {estado.alertasTerreno.length > 0 && (
        <section className="rounded-2xl border border-red-100 bg-red-50/60 p-4">
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-red-700">Alertas por requisitos de terreno</h4>
          <div className="space-y-2">
            {estado.alertasTerreno.map((a: AlertaTerreno) => (
              <div key={a.id} className="rounded-xl border border-red-100 bg-white p-3 text-sm">
                <div className="font-semibold text-slate-800">⛔ {a.texto}</div>
                <div className="mt-1 text-xs text-slate-500">Fuente: {a.fuente}</div>
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="tabla">
          <thead>
            <tr>
              <th>Documento</th><th>Tipo</th><th>Versión</th><th>Fecha</th><th>Requisitos de terreno</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {estado.docsFaena.map((d) => (
              <tr key={d.id}>
                <td>
                  <div className="font-semibold">📄 {d.titulo}</div>
                  <div className="text-xs text-slate-500">Subido por {d.fuente}</div>
                </td>
                <td>{d.tipo}</td>
                <td>{d.version}</td>
                <td className="whitespace-nowrap text-xs">{d.fecha}</td>
                <td>{d.requisitos}</td>
                <td>
                  <button type="button" className="text-xs font-semibold text-red-600 hover:underline" onClick={() => quitar(d.id)}>
                    Quitar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h4 className="mb-2 font-bold text-slate-800">Requisitos de terreno</h4>
        <p className="mb-3 text-xs text-slate-500">Leídos por la IA desde los Documentos Faena. Las alertas se recalculan al instante.</p>
        <div className="overflow-x-auto">
          <table className="tabla">
            <thead><tr><th>Requisito</th><th>Fuente</th><th>Efecto</th></tr></thead>
            <tbody>
              {estado.terreno.map((r) => (
                <tr key={r.id}>
                  <td className="font-medium">{r.texto}</td>
                  <td className="text-xs text-slate-500">{r.fuente}</td>
                  <td>
                    {r.efecto === "alerta" ? (
                      <span className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700">
                        Genera alertas ({r.alertas})
                      </span>
                    ) : (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">Informativo</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function MiniStat({ ico, label, valor }: { ico: string; label: string; valor: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="text-xs text-slate-500">{ico} {label}</div>
      <div className="mt-1 text-2xl font-bold text-slate-800">{valor}</div>
    </div>
  );
}

export function PanelCarpetaArranqueTab({ contratoId, codigo, faena }: PropsBase) {
  const { estado, save } = useDemo(contratoId, codigo);
  if (!estado) return <p className="text-sm text-slate-500">Cargando…</p>;

  const total = estado.arranque.filter((i) => i.obligatorio).length || 1;
  const cargados = estado.arranque.filter((i) => i.obligatorio && i.cargado).length;
  const pct = Math.round((cargados / total) * 100);
  const faltan = estado.arranque.filter((i) => i.obligatorio && !i.cargado);

  const toggle = (id: string, file?: File | null) => {
    save({
      ...estado,
      arranque: estado.arranque.map((it) =>
        it.id === id
          ? { ...it, cargado: true, archivo: file?.name ?? it.archivo ?? "documento.pdf" }
          : it,
      ),
    });
  };

  const quitar = (id: string) => {
    save({
      ...estado,
      arranque: estado.arranque.map((it) =>
        it.id === id ? { ...it, cargado: false, archivo: undefined } : it,
      ),
    });
  };

  const eliminar = (id: string) => {
    save({ ...estado, arranque: estado.arranque.filter((it) => it.id !== id) });
  };

  const grupos: { id: ItemArranque["ambito"]; label: string }[] = [
    { id: "empresa", label: "Empresa" },
    { id: "personal", label: "Personal" },
    { id: "equipo", label: "Equipos" },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-800">📁 Carpeta de Arranque</h3>
            <p className="text-sm text-slate-500">
              Documentos que exige el mandante para dar inicio al contrato en {faena}.
              No están ligados a ninguna plataforma: se entregan como carpeta.
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-[#3D62F5]">{pct}%</div>
            <div className="text-xs text-slate-500">{cargados} de {total} obligatorios</div>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-[#3D62F5]" style={{ width: `${pct}%` }} />
        </div>
        {faltan.length > 0 && (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Faltan {faltan.length} documentos obligatorios: {faltan.map((f) => f.titulo).join(", ")}.
          </p>
        )}
      </div>
      {grupos.map((g) => {
        const items = estado.arranque.filter((i) => i.ambito === g.id);
        if (!items.length) return null;
        return (
          <section key={g.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <h4 className="mb-3 font-bold text-slate-800">{g.label} ({items.length})</h4>
            <div className="space-y-2">
              {items.map((it) => (
                <div key={it.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-2 last:border-0">
                  <div>
                    <div className="font-semibold text-slate-800">
                      {it.cargado ? "✓ " : ""}{it.titulo}
                    </div>
                    <div className="text-xs text-slate-500">
                      {it.obligatorio ? "Obligatorio" : "Opcional"} · Carpeta de Arranque
                      {it.cargado ? " · ✓ Cargado" : " · Pendiente de carga"}
                    </div>
                    {it.archivo && <div className="text-xs text-[#3D62F5]">📄 {it.archivo}</div>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="cursor-pointer rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      📎 Subir
                      <input type="file" className="hidden" onChange={(e) => toggle(it.id, e.target.files?.[0])} />
                    </label>
                    {it.cargado && (
                      <button type="button" className="text-xs font-semibold text-slate-500 hover:underline" onClick={() => quitar(it.id)}>
                        Quitar
                      </button>
                    )}
                    <button type="button" className="text-xs font-semibold text-red-600 hover:underline" onClick={() => eliminar(it.id)}>
                      Eliminar requisito
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function PanelAgentes({ contratoId, codigo }: PropsBase) {
  const { estado, save } = useDemo(contratoId, codigo);
  const [sel, setSel] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<"todos" | "respondio" | "esperando" | "al_dia">("todos");
  if (!estado) return <p className="text-sm text-slate-500">Cargando…</p>;

  const lista = estado.agentes.filter((c) => filtro === "todos" || c.estado === filtro);
  const activa = estado.agentes.find((c) => c.id === (sel ?? lista[0]?.id)) ?? null;

  const tomar = () => {
    if (!activa) return;
    const msg = {
      id: `m-${Date.now()}`,
      de: "agente" as const,
      texto: "Hola, te escribe un encargado humano de acreditaciones. ¿En qué te ayudo?",
      at: new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" }),
    };
    save({
      ...estado,
      agentes: estado.agentes.map((c) =>
        c.id === activa.id ? { ...c, msgs: [...c.msgs, msg], preview: msg.texto, estado: "esperando" as const } : c,
      ),
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-bold text-slate-800">Agentes de WhatsApp</h3>
        <p className="text-sm text-slate-500">
          Conversaciones del agente IA con cada trabajador del contrato: qué pidió, qué recibió y qué quedó pendiente.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <MiniStat ico="💬" label="Conversaciones" valor={String(estado.agentes.length)} />
        <MiniStat ico="📄" label="Docs por WhatsApp" valor="35" />
        <MiniStat ico="⏳" label="Esperando respuesta" valor={String(estado.agentes.filter((a) => a.estado === "esperando").length)} />
        <MiniStat ico="📩" label="Con respuesta nueva" valor={String(estado.agentes.filter((a) => a.estado === "respondio").length)} />
      </div>
      <div className="flex flex-wrap gap-2">
        {(["todos", "respondio", "esperando", "al_dia"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFiltro(f)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${filtro === f ? "bg-[#3D62F5] text-white" : "bg-slate-100 text-slate-600"}`}
          >
            {f === "todos" ? "Todos" : f === "respondio" ? "Respondió" : f === "esperando" ? "Esperando" : "Al día"}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="max-h-[520px] overflow-y-auto rounded-2xl border border-slate-200 bg-white">
          {lista.map((c: ConvAgente) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSel(c.id)}
              className={`flex w-full items-start gap-3 border-b border-slate-100 px-3 py-3 text-left hover:bg-slate-50 ${activa?.id === c.id ? "bg-blue-50" : ""}`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
                {c.nombre.split(" ").slice(0, 2).map((w) => w[0]).join("")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-slate-800">{c.nombre}</span>
                  <span className="shrink-0 text-[10px] text-slate-400">{c.ultimo}</span>
                </span>
                <span className="block truncate text-xs text-slate-500">{c.preview}</span>
                <EstadoAgente estado={c.estado} />
              </span>
            </button>
          ))}
        </div>
        {activa && (
          <div className="flex min-h-[420px] flex-col rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
              <div>
                <div className="font-bold text-slate-800">{activa.nombre}</div>
                <div className="text-xs text-slate-500">{activa.telefono} · {activa.cargo}</div>
              </div>
              <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={tomar}>
                Tomar la conversación
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-2 overflow-y-auto bg-[#ECE5DD] p-4">
              {activa.msgs.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[80%] rounded-xl px-3 py-2 text-sm shadow-sm ${
                    m.de === "agente" ? "self-start bg-white text-slate-800" : "self-end bg-[#DCF8C6] text-slate-800"
                  }`}
                >
                  {m.adjunto && <div className="mb-1 text-xs font-semibold text-[#3D62F5]">📎 {m.adjunto}</div>}
                  {m.texto}
                  <div className="mt-1 text-right text-[10px] text-slate-400">{m.at}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EstadoAgente({ estado }: { estado: ConvAgente["estado"] }) {
  const map = {
    al_dia: { t: "Al día", c: "bg-emerald-50 text-emerald-700" },
    esperando: { t: "Esperando respuesta", c: "bg-amber-50 text-amber-800" },
    respondio: { t: "Respondió", c: "bg-sky-50 text-sky-800" },
  }[estado];
  return <span className={`mt-1 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold ${map.c}`}>{map.t}</span>;
}

export function PanelConfigAlertasIA({
  contratoId, codigo,
}: PropsBase) {
  const { estado, save } = useDemo(contratoId, codigo);
  if (!estado) return <p className="text-sm text-slate-500">Cargando…</p>;
  const cfg = estado.alertasCfg;

  const patch = (parcial: Partial<ConfigAlertasIA>) => {
    save({ ...estado, alertasCfg: { ...cfg, ...parcial } });
  };

  return (
    <div className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <h3 className="font-bold text-slate-800">⚙ Configuración de notificaciones</h3>
        <p className="text-sm text-slate-500">
          Define con qué anticipación avisa la IA y a qué área del contrato le llega cada requisito.
          Solo los encargados de esa área reciben sus avisos.
        </p>
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        <Toggle label="✉ Correo" on={cfg.canalCorreo} onChange={(v) => patch({ canalCorreo: v })} />
        <Toggle label="WhatsApp" on={cfg.canalWhatsapp} onChange={(v) => patch({ canalWhatsapp: v })} />
        <Toggle label="Copia a Acreditaciones" on={cfg.copiaAcreditaciones} onChange={(v) => patch({ copiaAcreditaciones: v })} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Stepper
          titulo="⏰ Aviso de vencimiento"
          desc="Se avisa al área responsable cuando un documento entra en este plazo antes de vencer."
          valor={cfg.diasVencimiento}
          presets={[15, 30, 45, 60]}
          onChange={(n) => patch({ diasVencimiento: n })}
        />
        <Stepper
          titulo="📋 Recordatorio de documentos faltantes"
          desc="Mientras un requisito siga sin documento, se le recuerda al área con esta frecuencia."
          valor={cfg.diasFaltantes}
          presets={[3, 5, 7, 15]}
          onChange={(n) => patch({ diasFaltantes: n })}
        />
      </div>
      <div>
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Áreas del contrato y sus encargados</h4>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {cfg.areas.map((a) => (
            <div key={a.id} className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center justify-between">
                <div className="font-bold text-slate-800">{a.nombre}</div>
                <span className="text-[11px] text-slate-500">{a.requisitos} requisitos</span>
              </div>
              <div className="mt-2 space-y-1">
                {a.encargados.map((e) => (
                  <div key={e.email} className="flex items-center gap-2 text-xs">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-[10px] font-bold">{e.iniciales}</span>
                    <span>
                      <span className="block font-semibold text-slate-700">{e.nombre}</span>
                      <span className="text-slate-400">{e.email}</span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-[11px] text-slate-500">{a.avisos} avisos esta semana</div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Área responsable de cada requisito</h4>
        <div className="space-y-2">
          {GRUPOS_REQ_AREA.map((g) => (
            <div key={g} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
              <span className="text-sm font-semibold text-slate-800">{g}</span>
              <select
                className="input max-w-[220px] text-xs"
                value={cfg.mapping[g] ?? ""}
                onChange={(e) => patch({ mapping: { ...cfg.mapping, [g]: e.target.value } })}
              >
                <option value="">Sin área</option>
                {cfg.areas.map((a) => (
                  <option key={a.id} value={a.id}>{a.nombre}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className={`rounded-full px-3 py-1.5 text-xs font-bold ${on ? "bg-[#3D62F5] text-white" : "bg-slate-100 text-slate-500"}`}
    >
      {label}
    </button>
  );
}

function Stepper({
  titulo, desc, valor, presets, onChange,
}: {
  titulo: string; desc: string; valor: number; presets: number[]; onChange: (n: number) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <div className="font-bold text-slate-800">{titulo}</div>
      <p className="mt-1 text-xs text-slate-500">{desc}</p>
      <div className="mt-3 flex items-center gap-2">
        <button type="button" className="h-8 w-8 rounded-lg border border-slate-200 font-bold" onClick={() => onChange(Math.max(1, valor - 1))}>−</button>
        <span className="min-w-[4rem] text-center text-lg font-bold">{valor} días</span>
        <button type="button" className="h-8 w-8 rounded-lg border border-slate-200 font-bold" onClick={() => onChange(valor + 1)}>+</button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${valor === p ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-600"}`}
          >
            {p} días
          </button>
        ))}
      </div>
    </div>
  );
}

/** Selector de área local sobre un requisito del API. */
export function ChipAreaRequisito({
  contratoId, requisitoId, areas,
}: {
  contratoId: string;
  requisitoId: string;
  areas: { id: string; nombre: string }[];
}) {
  const [mapa, setMapa] = useState<Record<string, string>>({});
  useEffect(() => {
    setMapa(cargarAreasReq(contratoId));
  }, [contratoId]);

  return (
    <select
      className="input max-w-[160px] py-1 text-[11px]"
      value={mapa[requisitoId] ?? ""}
      onChange={(e) => {
        const next = { ...mapa, [requisitoId]: e.target.value };
        setMapa(next);
        guardarAreasReq(contratoId, next);
      }}
    >
      <option value="">Área…</option>
      {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
    </select>
  );
}

export function areasDesdeDemo(contratoId: string, codigo: string) {
  return cargarDemoContrato(contratoId, codigo).alertasCfg.areas.map((a) => ({ id: a.id, nombre: a.nombre }));
}

export function useAreasDemo(contratoId: string, codigo: string) {
  return useMemo(() => areasDesdeDemo(contratoId, codigo), [contratoId, codigo]);
}

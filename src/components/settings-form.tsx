"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/icon";
import IOSSelect from "@/components/ios-select";
import Spinner from "@/components/spinner";
import { saveLocation } from "@/lib/actions";
import { CITIES } from "@/lib/cities";
import { toISO } from "@/lib/dates";
import { disablePush, enablePush, getPushState, sendTestPush, type PushState } from "@/lib/push-client";
import {
  ADJUSTABLE,
  ANCHORS,
  METHODS,
  METHOD_IDS,
  solarTimes,
  type Adjustments,
  type MethodId,
  type SolarSettings,
} from "@/lib/solar";
import { getSoundId, getVolume, playSound, setSoundId, setVolume, SOUNDS, type SoundId, type SoundKind } from "@/lib/sounds";
import { btnPrimary, btnSecondary, cx, glass, tap } from "@/lib/ui";

type Initial = Omit<SolarSettings, never> & { name: string; hasLocation: boolean };

const card = cx(glass, "rounded-[32px] p-6");
const h2 = "mb-4 text-[16px] font-bold tracking-[-0.02em]";
const labelCls = "block text-[12px] font-medium text-label-2";

const ADJUST_LABEL: Record<(typeof ADJUSTABLE)[number], string> = {
  fajr: "Фаджр",
  sunrise: "Восход",
  dhuhr: "Зухр",
  asr: "Аср",
  maghrib: "Магриб",
  isha: "Иша",
};

export default function SettingsForm({ initial }: { initial: Initial }) {
  return (
    <>
      <NotificationsCard />
      <SoundsCard />
      <LocationCard initial={initial} />
    </>
  );
}

/* ---------------- Bildirishnomalar ---------------- */

function NotificationsCard() {
  const [state, setState] = useState<PushState | "loading">("loading");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    getPushState()
      .then(setState)
      .catch(() => setState("unsupported"));
  }, []);

  const run = async (fn: () => Promise<PushState>) => {
    setBusy(true);
    setNote("");
    try {
      setState(await fn());
    } catch {
      setNote("Не удалось выполнить действие");
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    setBusy(true);
    setNote("");
    try {
      const n = await sendTestPush();
      setNote(n ? "Тестовое уведомление отправлено" : "Не отправлено: проверьте ключи сервера");
    } catch {
      setNote("Не удалось отправить тест");
    } finally {
      setBusy(false);
    }
  };

  const text: Record<PushState | "loading", string> = {
    loading: "Проверяем…",
    on: "Включены на этом устройстве",
    off: "Выключены на этом устройстве",
    denied: "Заблокированы в настройках браузера или телефона",
    unsupported: "Недоступны в этом браузере. На iPhone добавьте сайт на экран «Домой» и откройте его оттуда.",
  };

  return (
    <section className={card}>
      <h2 className={h2}>Уведомления</h2>
      <div className="flex items-start gap-3">
        <span
          className={cx(
            "mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-[12px] text-white",
            state === "on" ? "bg-ios-green" : "bg-label-3",
          )}
        >
          <Icon name="bell" size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold">{state === "on" ? "Включены" : "Выключены"}</div>
          <p className="text-[12px] leading-snug text-label-2">{text[state]}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {state === "off" && (
          <button className={cx(btnPrimary, "px-4 py-2.5 text-[13px]")} onClick={() => run(enablePush)} disabled={busy}>
            {busy ? <Spinner size={14} /> : <Icon name="bell" size={14} />}
            Включить
          </button>
        )}
        {state === "on" && (
          <>
            <button className={cx(btnSecondary, "px-4 py-2.5 text-[13px]")} onClick={test} disabled={busy}>
              Проверить
            </button>
            <button
              className={cx(btnSecondary, "px-4 py-2.5 text-[13px] text-ios-red")}
              onClick={() => run(disablePush)}
              disabled={busy}
            >
              Выключить
            </button>
          </>
        )}
      </div>
      {note && <p className="mt-3 text-[12px] text-label-2">{note}</p>}
      <p className="mt-3 text-[11px] leading-snug text-label-3">
        Разрешение даётся отдельно на каждом устройстве: включите уведомления на телефоне и на компьютере.
      </p>
    </section>
  );
}

/* ---------------- Ovozlar ---------------- */

function SoundRow({ kind, label, volume }: { kind: SoundKind; label: string; volume: number }) {
  const [id, setId] = useState<SoundId>("bell");
  useEffect(() => setId(getSoundId(kind)), [kind]);

  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className="mt-1.5 flex gap-2">
        <IOSSelect<SoundId>
          value={id}
          title={label}
          ariaLabel={label}
          options={SOUNDS.map((x) => ({ value: x.id, label: x.label }))}
          onChange={(next) => {
            setId(next);
            setSoundId(kind, next);
            playSound(next, volume);
          }}
        />
        <button
          type="button"
          onClick={() => playSound(id, volume)}
          aria-label="Прослушать"
          className={cx(tap, "grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[14px] bg-ios-blue/12 text-ios-blue active:scale-90")}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5.5v13a1 1 0 0 0 1.53.85l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function SoundsCard() {
  const [volume, setVol] = useState(0.8);
  useEffect(() => setVol(getVolume()), []);

  return (
    <section className={card}>
      <h2 className={h2}>Звуки</h2>
      <div className="space-y-4">
        <SoundRow kind="habit" label="Привычки" volume={volume} />
        <SoundRow kind="task" label="Задачи" volume={volume} />
        <label className={labelCls}>
          Громкость
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setVol(v);
              setVolume(v);
            }}
            onPointerUp={() => playSound(getSoundId("habit"), volume)}
            className="mt-2 w-full accent-[var(--color-ios-blue)]"
          />
        </label>
      </div>
      <p className="mt-4 text-[11px] leading-snug text-label-3">
        Мелодия играет, пока приложение открыто. Когда оно закрыто, звук уведомления задаёт сама система телефона.
        Выбор хранится на этом устройстве.
      </p>
    </section>
  );
}

/* ---------------- Joylashuv va namoz ---------------- */

function LocationCard({ initial }: { initial: Initial }) {
  const router = useRouter();
  const matched = CITIES.find((c) => c.lat === initial.lat && c.lon === initial.lon);
  const [cityId, setCityId] = useState<string>(matched ? matched.id : initial.hasLocation ? "custom" : "tashkent");
  const [name, setName] = useState(initial.name || matched?.name || "Ташкент");
  const [lat, setLat] = useState(initial.lat);
  const [lon, setLon] = useState(initial.lon);
  const [timezone, setTimezone] = useState(initial.timezone);
  const [method, setMethod] = useState<MethodId>(initial.method);
  const [madhab, setMadhab] = useState<"hanafi" | "shafi">(initial.madhab);
  const [adjust, setAdjust] = useState<Adjustments>(initial.adjust);
  const [busy, setBusy] = useState(false);
  const [gps, setGps] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const settings: SolarSettings = { lat, lon, method, madhab, timezone, adjust };

  const today = toISO(new Date());
  const rows = useMemo(() => {
    try {
      const times = solarTimes(today, { lat, lon, method, madhab, timezone, adjust });
      const fmt = new Intl.DateTimeFormat("ru-RU", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
      return ANCHORS.map((a) => ({ id: a.id, label: a.label, time: fmt.format(times[a.id]) }));
    } catch {
      return [];
    }
  }, [today, lat, lon, method, madhab, timezone, adjust]);

  const pickCity = (id: string) => {
    setCityId(id);
    const city = CITIES.find((c) => c.id === id);
    if (city) {
      setName(city.name);
      setLat(city.lat);
      setLon(city.lon);
      setTimezone(city.timezone);
    }
  };

  const locate = () => {
    if (!("geolocation" in navigator)) return setNotice({ kind: "error", text: "Геолокация недоступна" });
    setGps(true);
    setNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCityId("custom");
        setName("Моё местоположение");
        setLat(Number(pos.coords.latitude.toFixed(4)));
        setLon(Number(pos.coords.longitude.toFixed(4)));
        setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
        setGps(false);
      },
      () => {
        setGps(false);
        setNotice({ kind: "error", text: "Не удалось определить местоположение. Выберите город из списка." });
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  };

  const setAdj = (key: (typeof ADJUSTABLE)[number], value: number) =>
    setAdjust((prev) => ({ ...prev, [key]: Math.min(60, Math.max(-60, Math.round(value) || 0)) }));

  const save = async () => {
    setBusy(true);
    setNotice(null);
    const res = await saveLocation({ name, lat, lon, method, madhab, timezone, adjust });
    setNotice(res.ok ? { kind: "ok", text: "Сохранено. Напоминания пересчитаются автоматически" } : { kind: "error", text: res.error });
    setBusy(false);
    if (res.ok) router.refresh();
  };

  return (
    <section className={card}>
      <h2 className={h2}>Местоположение и время молитв</h2>
      <div className="space-y-4">
        <div>
          <span className={labelCls}>Город</span>
          <div className="mt-1.5 flex gap-2">
            <IOSSelect
              value={cityId}
              onChange={pickCity}
              title="Город"
              ariaLabel="Город"
              options={[
                ...CITIES.map((c) => ({ value: c.id, label: c.name })),
                ...(cityId === "custom" ? [{ value: "custom", label: name }] : []),
              ]}
            />
            <button
              type="button"
              onClick={locate}
              disabled={gps}
              className={cx(btnSecondary, "shrink-0 px-3.5 py-2.5 text-[12px]")}
            >
              {gps ? <Spinner size={13} /> : null}
              GPS
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-label-3">
            {lat.toFixed(3)}, {lon.toFixed(3)} · {timezone}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[460px]:grid-cols-2">
          <div className={labelCls}>
            Метод расчёта
            <div className="mt-1.5">
              <IOSSelect<MethodId>
                value={method}
                onChange={setMethod}
                title="Метод расчёта"
                options={METHOD_IDS.map((id) => ({ value: id, label: METHODS[id].label }))}
              />
            </div>
          </div>
          <div className={labelCls}>
            Аср (мазхаб)
            <div className="mt-1.5">
              <IOSSelect<"hanafi" | "shafi">
                value={madhab}
                onChange={setMadhab}
                title="Аср (мазхаб)"
                options={[
                  { value: "hanafi", label: "Ханафитский" },
                  { value: "shafi", label: "Шафиитский" },
                ]}
              />
            </div>
          </div>
        </div>

        <div>
          <span className={labelCls}>Время на сегодня</span>
          <div className="mt-1.5 grid grid-cols-2 gap-x-4 rounded-[18px] bg-fill px-4 py-1 min-[460px]:grid-cols-1">
            {rows.map((r) => (
              <div key={r.id} className="flex items-center justify-between border-b border-sep-2 py-2 last:border-0">
                <span className="text-[13px] text-label-2">{r.label}</span>
                <b className="text-[14px] font-semibold tabular-nums">{r.time}</b>
              </div>
            ))}
          </div>
        </div>

        <details className="rounded-[18px] bg-fill px-4 py-3">
          <summary className={cx(tap, "cursor-pointer text-[13px] font-medium")}>Подстройка под местный календарь</summary>
          <p className="mt-2 text-[11px] leading-snug text-label-3">
            Если время отличается от календаря вашей мечети, сдвиньте нужный намаз на несколько минут. Остальные
            вычисления останутся точными и будут меняться каждый день.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
            {ADJUSTABLE.map((key) => (
              <label key={key} className="flex items-center justify-between text-[12px] text-label-2">
                {ADJUST_LABEL[key]}
                <span className="inline-flex items-center gap-1 rounded-full bg-g1 px-2 py-0.5">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={-60}
                    max={60}
                    value={adjust[key] ?? 0}
                    onChange={(e) => setAdj(key, Number(e.target.value))}
                    aria-label={`Подстройка: ${ADJUST_LABEL[key]}`}
                    className="w-10 bg-transparent text-center text-[13px] font-semibold text-ink outline-none"
                  />
                  <small className="text-[10px] text-label-3">мин</small>
                </span>
              </label>
            ))}
          </div>
        </details>

        <button className={cx(btnPrimary, "w-full py-3.5 text-[15px]")} onClick={save} disabled={busy}>
          {busy ? <Spinner size={16} /> : <Icon name="check" size={16} />}
          Сохранить
        </button>
        {notice && (
          <p className={cx("px-1 text-[13px]", notice.kind === "ok" ? "text-ios-greentext" : "text-ios-red")}>{notice.text}</p>
        )}
      </div>
      <p className="mt-4 text-[11px] leading-snug text-label-3">
        Время рассчитывается по координатам и меняется каждый день. Для напоминаний «по намазу» и «по солнцу» выберите
        нужное событие в окне привычки или задачи.
      </p>
    </section>
  );
}

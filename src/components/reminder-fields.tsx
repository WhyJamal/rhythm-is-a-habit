"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/icon";
import IOSSelect, { type IOSOption } from "@/components/ios-select";
import { useReminderSettings } from "@/components/reminder-settings";
import Spinner from "@/components/spinner";
import TimePicker from "@/components/time-picker";
import { toISO } from "@/lib/dates";
import { enablePush, getPushState, sendTestPush, type PushState } from "@/lib/push-client";
import { eventMinutes, formatMinutes, MAX_OFFSET } from "@/lib/reminders";
import { ANCHORS, type RemindAnchor } from "@/lib/solar";
import { cx, tap } from "@/lib/ui";

export type RemindValue = { time: string | null; lead: number; anchor: RemindAnchor | null; offset: number };

const LEADS: [number, string][] = [
  [0, "В момент"],
  [5, "5 мин"],
  [15, "15 мин"],
  [30, "30 мин"],
  [45, "45 мин"],
  [60, "1 час"],
];

const ANCHOR_OPTIONS: IOSOption<RemindAnchor>[] = ANCHORS.map((a) => ({
  value: a.id,
  label: a.label,
  group: a.group === "prayer" ? "Намаз" : "Солнце",
}));

type Props = {
  value: RemindValue;
  onChange: (v: RemindValue) => void;
  /** Vazifa uchun: muddat belgilanmagan bo'lsa eslatma ishlamaydi */
  needsDate?: boolean;
  compact?: boolean;
};

export default function ReminderFields({ value, onChange, needsDate, compact }: Props) {
  const solar = useReminderSettings();
  const on = value.time !== null || value.anchor !== null;
  const dynamic = value.anchor !== null;
  const [push, setPush] = useState<PushState | "loading">("loading");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    getPushState()
      .then(setPush)
      .catch(() => setPush("unsupported"));
  }, []);

  const turnOn = async () => {
    if (busy) return;
    setBusy(true);
    setNote("");
    try {
      setPush(await enablePush());
    } catch {
      setNote("Не удалось включить уведомления");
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

  // Bugungi kun uchun hisoblangan vaqt (ko'rsatma sifatida)
  const preview = (() => {
    if (!on) return null;
    try {
      const minutes = eventMinutes(
        { remindTime: value.time, remindAnchor: value.anchor, remindOffset: value.offset },
        toISO(new Date()),
        solar,
      );
      if (minutes === null) return null;
      return { event: formatMinutes(minutes), fire: formatMinutes(minutes - value.lead) };
    } catch {
      return null;
    }
  })();

  const chip = (active: boolean) =>
    cx(
      tap,
      "rounded-full px-2.5 py-1 text-[11px] font-medium active:scale-95",
      active ? "bg-ios-blue text-white" : "bg-fill text-label-2 hover:text-ink",
    );

  const setOffset = (n: number) => onChange({ ...value, offset: Math.min(MAX_OFFSET, Math.max(-MAX_OFFSET, n)) });

  return (
    <div className={compact ? "mt-2 px-0.5" : "mt-[18px]"}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[12px] font-medium text-label-2">
          <Icon name="bell" size={14} />
          Напоминание
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Напоминание"
          onClick={() =>
            onChange(on ? { time: null, lead: 0, anchor: null, offset: 0 } : { time: "09:00", lead: value.lead, anchor: null, offset: 0 })
          }
          className={cx(
            tap,
            "relative h-[26px] w-[44px] rounded-full transition-colors",
            on ? "bg-ios-green" : "bg-label-3/40",
          )}
        >
          <span
            className={cx(
              "absolute top-[2px] h-[22px] w-[22px] rounded-full bg-white shadow transition-all",
              on ? "left-[20px]" : "left-[2px]",
            )}
          />
        </button>
      </div>

      {on && (
        <div className="mt-2.5 animate-appear">
          <div className="grid grid-cols-2 gap-1 rounded-full bg-fill p-1">
            {(
              [
                [false, "Точное время"],
                [true, "Намаз / солнце"],
              ] as const
            ).map(([isDynamic, label]) => (
              <button
                type="button"
                key={label}
                aria-pressed={dynamic === isDynamic}
                onClick={() =>
                  onChange(
                    isDynamic
                      ? { ...value, time: null, anchor: value.anchor ?? "fajr", offset: value.offset }
                      : { ...value, time: value.time ?? "09:00", anchor: null, offset: 0 },
                  )
                }
                className={cx(
                  tap,
                  "rounded-full px-2 py-1.5 text-[12px] font-medium active:scale-95",
                  dynamic === isDynamic ? "bg-g3 text-ink shadow-[0_1px_4px_rgba(0,0,0,0.12)]" : "text-label-2",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {!dynamic ? (
            <div className="mt-2.5 flex items-center gap-2">
              <TimePicker value={value.time ?? "09:00"} onChange={(time) => onChange({ ...value, time })} />
              <span className="text-[11px] text-label-3">{needsDate ? "в день срока" : "каждый день"}</span>
            </div>
          ) : (
            <div className="mt-2.5 space-y-2">
              <IOSSelect<RemindAnchor>
                value={value.anchor ?? "fajr"}
                onChange={(anchor) => onChange({ ...value, anchor })}
                options={ANCHOR_OPTIONS}
                title="Событие"
                ariaLabel="Событие"
              />

              <div className="flex items-center gap-2 text-[12px] text-label-2">
                <span>Смещение</span>
                <button
                  type="button"
                  onClick={() => setOffset(value.offset - 5)}
                  aria-label="Раньше на 5 минут"
                  className={cx(tap, "grid h-7 w-7 place-items-center rounded-full bg-fill text-[15px] font-semibold active:scale-90")}
                >
                  −
                </button>
                <span className="inline-flex items-center gap-1 rounded-full bg-fill px-2.5 py-0.5">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={-MAX_OFFSET}
                    max={MAX_OFFSET}
                    value={value.offset}
                    onChange={(e) => setOffset(Number(e.target.value) || 0)}
                    aria-label="Смещение в минутах"
                    className="w-11 bg-transparent text-center text-[13px] font-semibold text-ink outline-none"
                  />
                  мин
                </span>
                <button
                  type="button"
                  onClick={() => setOffset(value.offset + 5)}
                  aria-label="Позже на 5 минут"
                  className={cx(tap, "grid h-7 w-7 place-items-center rounded-full bg-fill text-[15px] font-semibold active:scale-90")}
                >
                  +
                </button>
                <span className="text-[11px] text-label-3">
                  {value.offset === 0 ? "ровно в момент" : value.offset > 0 ? "после" : "до"}
                </span>
              </div>
              <p className="text-[11px] leading-snug text-label-3">
                Время пересчитывается каждый день само. Город и метод расчёта — в{" "}
                <Link href="/settings" className="text-ios-blue hover:underline">
                  настройках
                </Link>
                .
              </p>
            </div>
          )}

          <div className="mt-2.5 text-[11px] font-medium text-label-3">Напомнить заранее</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {LEADS.map(([minutes, label]) => (
              <button
                type="button"
                key={minutes}
                onClick={() => onChange({ ...value, lead: minutes })}
                aria-pressed={value.lead === minutes}
                className={chip(value.lead === minutes)}
              >
                {label}
              </button>
            ))}
            <span className="inline-flex items-center gap-1 rounded-full bg-fill px-2.5 py-0.5 text-[11px] text-label-2">
              своё
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={720}
                value={value.lead}
                onChange={(e) => onChange({ ...value, lead: Math.min(720, Math.max(0, Number(e.target.value) || 0)) })}
                aria-label="Минут до события"
                className="w-10 bg-transparent text-center text-[12px] font-semibold text-ink outline-none"
              />
              мин
            </span>
          </div>

          {preview && (
            <p className="mt-2.5 rounded-[12px] bg-ios-green/10 px-3 py-2 text-[12px] leading-snug text-ios-greentext">
              Сегодня: событие в <b>{preview.event}</b>
              {value.lead > 0 && (
                <>
                  , напомнит в <b>{preview.fire}</b>
                </>
              )}
            </p>
          )}

          {push !== "loading" && push !== "on" && (
            <div className="mt-3 rounded-[14px] bg-ios-blue/10 p-2.5 text-[11px] leading-snug text-label-2">
              {push === "unsupported" ? (
                <>
                  Уведомления недоступны в этом браузере. На iPhone сначала добавьте сайт на экран «Домой» и
                  откройте его оттуда.
                </>
              ) : push === "denied" ? (
                <>Уведомления заблокированы. Разрешите их в настройках браузера или телефона для этого сайта.</>
              ) : (
                <>
                  <span className="block pb-1.5">Чтобы напоминания приходили, разрешите уведомления на этом устройстве.</span>
                  <button
                    type="button"
                    onClick={turnOn}
                    disabled={busy}
                    className={cx(
                      tap,
                      "inline-flex items-center gap-1.5 rounded-full bg-ios-blue px-3 py-1.5 text-[12px] font-semibold text-white active:scale-95",
                    )}
                  >
                    {busy ? <Spinner size={12} /> : <Icon name="bell" size={12} />}
                    Включить уведомления
                  </button>
                </>
              )}
            </div>
          )}

          {push === "on" && (
            <button
              type="button"
              onClick={test}
              disabled={busy}
              className={cx(tap, "mt-2.5 text-[11px] font-medium text-ios-blue hover:underline")}
            >
              Проверить уведомление
            </button>
          )}
          {note && <p className="mt-1.5 text-[11px] text-label-2">{note}</p>}
        </div>
      )}
    </div>
  );
}

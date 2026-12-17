"use client";

import { useState } from "react";
import { formatMinutes, type Moment, toMinutes } from "./time";

const DAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

// Una hora de cada luz, para saltar de una a otra sin arrastrar.
const PRESETS = ["10:00", "13:30", "16:30", "20:00", "23:00"];

/**
 * Herramienta de desarrollo para revisar la página a cualquier hora: mueve la
 * luz del muro y abre o cierra las cortinas según el horario de ese momento.
 * Se ve en local y, en producción, solo con `?dev` en la URL.
 */
export function LightControl({
  moment,
  overridden,
  onChange,
  onReset,
}: {
  moment: Moment | null;
  overridden: boolean;
  onChange: (moment: Moment) => void;
  onReset: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const value = moment ?? { day: 3, minutes: toMinutes("16:30") };

  return (
    <div className="lv-dev">
      <button
        type="button"
        className="lv-dev__toggle"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
      >
        luz · {DAYS[value.day]} {formatMinutes(value.minutes)}
        {overridden ? "" : " (ahora)"}
      </button>
      {expanded ? (
        <div className="lv-dev__panel">
          <input
            type="range"
            min={0}
            max={24 * 60 - 15}
            step={15}
            value={value.minutes}
            aria-label="hora"
            onChange={(e) =>
              onChange({ ...value, minutes: Number(e.target.value) })
            }
          />
          <div className="lv-dev__row">
            {PRESETS.map((time) => (
              <button
                key={time}
                type="button"
                onClick={() => onChange({ ...value, minutes: toMinutes(time) })}
              >
                {time}
              </button>
            ))}
          </div>
          <div className="lv-dev__row">
            <select
              value={value.day}
              aria-label="día"
              onChange={(e) =>
                onChange({ ...value, day: Number(e.target.value) })
              }
            >
              {DAYS.map((day, i) => (
                <option key={day} value={i}>
                  {day}
                </option>
              ))}
            </select>
            <button type="button" onClick={onReset} disabled={!overridden}>
              volver a ahora
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

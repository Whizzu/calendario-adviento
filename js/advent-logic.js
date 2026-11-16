/* =========================================================
   Lógica del calendario de adviento
   Funciones puras de fecha, reutilizables y fáciles de testear.
   ========================================================= */

export const DECEMBER = 11;
export const LAST_DAY = 24;
export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Devuelve el año del adviento que se está mostrando.
 * En enero-noviembre es el diciembre próximo; en diciembre, el actual.
 */
export function seasonYear(date) {
  return date.getFullYear();
}

/** Medianoche local del día indicado de diciembre. */
export function unlockDate(year, day) {
  return new Date(year, DECEMBER, day, 0, 0, 0, 0);
}

/**
 * Último día desbloqueado según la fecha.
 * Antes de diciembre: 0. En diciembre: el día actual, con tope en 24.
 */
export function availableDay(date) {
  if (date.getMonth() !== DECEMBER) {
    return 0;
  }

  return Math.min(date.getDate(), LAST_DAY);
}

/** Un regalo solo está disponible a partir de su medianoche. */
export function isUnlocked(date, day) {
  if (!Number.isInteger(day) || day < 1 || day > LAST_DAY) {
    return false;
  }

  return date.getTime() >= unlockDate(seasonYear(date), day).getTime();
}

/**
 * Próximo regalo que se abrirá.
 * Cuando ya están los 24 disponibles, apunta al 1 de diciembre del año siguiente.
 */
export function nextGift(date) {
  const year = seasonYear(date);
  const available = availableDay(date);

  if (available < LAST_DAY) {
    const day = available + 1;

    return {
      day,
      year,
      date: unlockDate(year, day),
      nextSeason: false,
    };
  }

  return {
    day: 1,
    year: year + 1,
    date: unlockDate(year + 1, 1),
    nextSeason: true,
  };
}

/** Descompone el tiempo restante en días, horas, minutos y segundos. */
export function timeUntil(target, now) {
  const totalMs = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(totalMs / 1000);

  return {
    totalSeconds,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/**
 * Estado de la temporada:
 * - before: aún no es diciembre
 * - active: del 1 al 24 de diciembre
 * - complete: después del 24 de diciembre
 */
export function phase(date) {
  if (date.getMonth() !== DECEMBER) {
    return "before";
  }

  return date.getDate() <= LAST_DAY ? "active" : "complete";
}

/** Progreso del mes de adviento, de 0 a 100. */
export function seasonProgress(date) {
  return (availableDay(date) / LAST_DAY) * 100;
}

/** Días naturales que faltan para que empiece diciembre. */
export function daysUntilStart(date) {
  const target = unlockDate(seasonYear(date), 1);
  const difference = target.getTime() - date.getTime();

  return Math.max(0, Math.ceil(difference / DAY_MS));
}

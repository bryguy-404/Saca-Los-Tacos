import type { Locale } from './content';

const copy = {
  en: {
    subject: 'Catering With Saca Los Tacos',
    intro: 'Hi SLT familia! Could you send me your availability and a quote for this event?',
    fields: { type: 'Event type', date: 'Event date', guests: 'Guest count', place: 'Event location' },
    closing: 'Thank you!',
  },
  es: {
    subject: 'Evento Con Saca Los Tacos',
    intro: '¡Hola, familia SLT! ¿Me podrían confirmar si tienen disponibilidad y enviarme una cotización para este evento?',
    fields: { type: 'Tipo de evento', date: 'Fecha del evento', guests: 'Número de personas', place: 'Lugar del evento' },
    closing: '¡Gracias!',
  },
};

export const inquiryFields = (lang: Locale) => copy[lang].fields;

// With no form data, provide a blank template for the no-JavaScript link.
export function inquiryLink(email: string, lang: Locale, form?: FormData) {
  const { subject, intro, fields, closing } = copy[lang];
  const body = [
    intro, '',
    ...Object.entries(fields).map(([key, label]) => label + ': ' + String(form?.get(key) ?? '').trim()),
    '', closing,
  ].join('\r\n');
  return 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}

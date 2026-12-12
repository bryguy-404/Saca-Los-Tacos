import { goshenNow } from '../lib/schedule';
import { inquiryLink } from '../lib/inquiry';

export function initCatering() {
  const form = document.querySelector<HTMLFormElement>('.event-form');
  if (!form) return;
  const date = form.querySelector<HTMLInputElement>('[name=date]')!;
  const lang = document.documentElement.lang === 'es' ? 'es' : 'en';
  const updateDate = () => { date.min = goshenNow(new Date()).day; };
  updateDate();
  date.addEventListener('focus', updateDate);
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateDate();
    if (!form.reportValidity()) return;
    window.location.href = inquiryLink(form.dataset.email!, lang, new FormData(form));
  });
  form.hidden = false;
  document.querySelector<HTMLElement>('.catering-email')!.hidden = true;
}

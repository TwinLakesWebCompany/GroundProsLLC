const api = 'https://ground-pros-inquiries.caseykeown.workers.dev';
const page = document.body.dataset.page;
if (navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
  fetch(api + '/view', {method: 'POST', body: page, credentials: 'omit', referrerPolicy: 'no-referrer'}).catch(() => {});
}
for (const form of document.querySelectorAll('form')) {
  const button = form.querySelector('button');
  const status = form.querySelector('[role="status"]');
  button.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    button.disabled = true;
    status.textContent = 'Sending your request…';
    try {
      const response = await fetch(api + '/proposal', {method: 'POST', body: new URLSearchParams(new FormData(form)), credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000)});
      const result = await response.json();
      if (!response.ok || result.accepted !== true) throw new Error();
      status.textContent = 'Ground Pros saved your proposal request. Reference ' + result.reference + '. For active snow dispatch, call (270) 505-9700.';
      form.reset();
    } catch {
      status.textContent = 'We could not confirm delivery. Your details are still here. Call (270) 505-9700 or try again.';
    } finally {
      button.disabled = false;
    }
  });
}

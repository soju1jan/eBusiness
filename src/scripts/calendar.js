(() => {
  const awards = document.querySelectorAll('[data-award]');
  const jobs = document.querySelectorAll('[data-job]');
  const certificates = document.querySelectorAll('[data-certificate]');
  if (!awards.length && !jobs.length && !certificates.length) return;
  const korea = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Seoul', year:'numeric',month:'2-digit',day:'2-digit'});
  function updateCalendar() {
    const day = korea.format(new Date());
    const month = day.slice(0,7);
    awards.forEach(card => {
      card.querySelector('[data-plan]').hidden = month > card.dataset.award;
    });
    jobs.forEach(job => {
      const {from,to,confirmed} = job.dataset;
      const label = job.querySelector('[data-state]');
      const status = confirmed === 'yes' ? '수행 완료' : month < from ? '착수 예정' : month <= to ? '수행 중' : '';
      if(label.textContent !== status) label.textContent = status;
      label.hidden = !status;
    });
    certificates.forEach(card => {
      const {from,to} = card.dataset;
      const label = day > to ? '이전 유효기간' : from && day < from ? '유효기간 시작 전' : '유효기간';
      const field = card.querySelector('small');
      if(field.textContent !== label) field.textContent = label;
    });
  }
  updateCalendar();
  window.addEventListener('pageshow',updateCalendar);
  document.addEventListener('visibilitychange',updateCalendar);
  function scheduleMidnight(){
    const delay = 86400000 - (Date.now()+32400000)%86400000;
    setTimeout(()=>{updateCalendar();scheduleMidnight()},delay);
  }
  scheduleMidnight();
})();

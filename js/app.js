'use strict';
/* TripPlanner v0.1. Frontend independiente: no peticiones HTTP ni persistencia. */
const $ = id => document.getElementById(id);
const icons = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  edit: '<path d="m13.5 6.5 4 4M4 20l4.5-1 12-12a2.8 2.8 0 0 0-4-4l-12 12L4 20Z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/>',
  check: '<path d="m5 12 4 4L19 6"/>'
};
function icon(name) { return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`; }
// Escape all user-entered strings before inserting them in HTML.
function esc(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
let trips, selectedTripId, selectedDate, nextId, editorState, confirmAction, noticeTimer;
function resetState() {
  trips = JSON.parse(JSON.stringify(MOCK_TRIPS));
  selectedTripId = null; selectedDate = null; nextId = 1;
}
resetState();
const currentTrip = () => trips.find(t => t.id === selectedTripId);
// UTC calendar arithmetic avoids daylight-saving and timezone shifts.
const dayMillis = 86400000;
const dateValue = iso => new Date(iso + 'T00:00:00Z');
const dateFormat = options => new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', ...options });
const fullDate = iso => dateFormat({day:'numeric', month:'long', year:'numeric'}).format(dateValue(iso));
const dayLabel = iso => dateFormat({weekday:'long'}).format(dateValue(iso));
const shortDate = iso => dateFormat({day:'numeric', month:'short'}).format(dateValue(iso)).replace('.', '');
function dayCount(trip) { return Math.round((dateValue(trip.endDate) - dateValue(trip.startDate)) / dayMillis) + 1; }
function daysOf(trip) {
  const start = dateValue(trip.startDate).getTime();
  return Array.from({length: dayCount(trip)}, (_, i) => new Date(start + i * dayMillis).toISOString().slice(0,10));
}
function rangeLabel(trip) {
  if (trip.startDate === trip.endDate) return fullDate(trip.startDate);
  return `${fullDate(trip.startDate)} – ${fullDate(trip.endDate)}`;
}
const countLabel = (n, singular, plural) => `${n} ${n === 1 ? singular : plural}`;
function notify(message) {
  clearTimeout(noticeTimer);
  $('notice').innerHTML = `${icon('check')}<span>${esc(message)}</span>`;
  $('notice').classList.add('visible');
  noticeTimer = setTimeout(() => $('notice').classList.remove('visible'), 3200);
}
function goHome() { selectedTripId = null; selectedDate = null; render(); $('main').focus(); }
function openTrip(id) {
  const trip = trips.find(t => t.id === id);
  if (!trip) return;
  selectedTripId = id; selectedDate = trip.startDate; render(); $('main').focus();
}
// Decorative original vector motifs. No external image files or services.
function artwork(id) {
  const scene = id === 'trip-lisbon' ? `<circle cx="320" cy="38" r="23" fill="#f5cb79"/><path d="M0 104Q75 51 149 96T302 89T440 91V154H0Z" fill="#a2c8bc"/><path d="M0 119Q106 87 209 117T440 105V154H0Z" fill="#6aa6a1"/><g fill="#f6e8cd" stroke="#e1bc8e" stroke-width="1"><path d="M36 113V72l32-21 32 21v41z"/><path d="M104 116V65l35-22 35 22v51z"/><path d="M179 117V82l28-18 28 18v35z"/></g><g fill="#b97860"><path d="M31 73l37-26 37 26z"/><path d="M99 66l40-27 40 27z"/><path d="M174 83l33-24 33 24z"/></g><g fill="#5b8985"><path d="M53 82h11v15H53zm20 0h11v15H73zm45-6h13v17h-13zm27 0h13v17h-13zm48 15h11v14h-11zm17 0h11v14h-11z"/></g><path d="M0 126Q110 111 220 130T440 121V154H0Z" fill="#367c7d"/><path d="M293 103h74l-14 9h-47zM329 76v26h-22z" fill="#fff0d6"/>` : id === 'trip-madrid' ? `<circle cx="330" cy="37" r="23" fill="#f5cf94"/><path d="M0 105Q100 67 200 102T440 91V154H0Z" fill="#c9c4d9"/><g fill="#e6dfec"><path d="M36 123V75h65v48zM116 123V57h75v66zM204 123V80h68v43zM284 123V66h84v57z"/></g><g fill="#918aa9"><path d="M30 75h77l-38-19zM110 57h87l-43-25zM198 80h80l-40-18zM278 66h96l-48-23z"/></g><g fill="#9c97b4">${[52,76,132,161,219,244,300,328,350].map((x,i)=>`<rect x="${x}" y="${i===2||i===3?70:87}" width="9" height="17" rx="2"/>`).join('')}</g><path d="M0 123Q100 113 210 128T440 117V154H0Z" fill="#8b9b91"/><g fill="#637f78"><circle cx="25" cy="116" r="17"/><circle cx="392" cy="112" r="25"/><circle cx="425" cy="124" r="21"/></g>` : `<circle cx="323" cy="40" r="24" fill="#f3d399"/><path d="M0 123 99 53l65 52 68-70 118 91 90-48v76H0z" fill="#a6c8c0"/><path d="m0 132 83-45 75 37 74-56 103 66 105-37v57H0z" fill="#6da5a2"/><path d="M0 144q110-24 220-4t220-5v19H0z" fill="#397d7b"/>`;
  return `<svg class="trip-art ${id==='trip-madrid'?'art-purple':''}" viewBox="0 0 440 154" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene}</svg>`;
}
function renderHome() {
  document.title = 'Mis viajes | TripPlanner';
  $('nav-trips').setAttribute('aria-current','page');
  $('main').innerHTML = `<section class="page-heading"><div><p class="eyebrow">Tu espacio de planificación</p><h1>Mis viajes</h1><p class="subtitle">Organiza tus próximas aventuras, un día a la vez.</p></div><button class="button primary" data-action="new-trip">${icon('plus')} Nuevo viaje</button></section>
  <div class="section-heading"><h2>Todos los viajes</h2><span class="muted">${countLabel(trips.length,'viaje','viajes')}</span></div>
  <div class="trip-grid">${trips.map(trip => `<article class="trip-card">${artwork(trip.id)}<div class="trip-card-body"><h3>${esc(trip.name)}</h3><p class="date-line">${icon('calendar')}<span>${esc(rangeLabel(trip))}</span></p><div class="trip-meta"><span>${icon('calendar')}${countLabel(dayCount(trip),'día','días')}</span><span>${icon('list')}${countLabel(trip.activities.length,'actividad','actividades')}</span></div><button type="button" class="trip-link" data-action="open-trip" data-id="${esc(trip.id)}" aria-label="Ver itinerario de ${esc(trip.name)}">Ver itinerario ${icon('arrow')}</button></div></article>`).join('')}</div>`;
}
function renderItinerary() {
  const trip = currentTrip();
  document.title = `${trip.name} | TripPlanner`;
  $('nav-trips').removeAttribute('aria-current');
  const days = daysOf(trip);
  const activities = trip.activities.filter(a=>a.date===selectedDate).sort((a,b)=>a.startTime.localeCompare(b.startTime));
  $('main').innerHTML = `<button type="button" class="back-link" data-action="home">${icon('back')} Mis viajes</button>
  <section class="page-heading detail-heading"><div><p class="eyebrow">Itinerario de viaje</p><h1>${esc(trip.name)}</h1><p class="date-line detail-date">${icon('calendar')}<span>${esc(rangeLabel(trip))}</span></p></div><div class="detail-stats"><span><strong>${dayCount(trip)}</strong>${dayCount(trip)===1?'día':'días'}</span><span><strong>${trip.activities.length}</strong>${trip.activities.length===1?'actividad':'actividades'}</span></div></section>
  <section class="day-section" aria-labelledby="days-heading"><div class="section-heading"><h2 id="days-heading">Días del viaje</h2><span class="muted">Selecciona un día</span></div><div class="day-strip" role="group" aria-label="Días del viaje">${days.map((date,i)=>`<button type="button" class="day-button ${date===selectedDate?'selected':''}" data-action="select-day" data-date="${date}" aria-pressed="${date===selectedDate}"><span class="day-index">Día ${i+1} · ${esc(dayLabel(date))}</span><strong>${esc(shortDate(date))}</strong><span class="day-count">${countLabel(trip.activities.filter(a=>a.date===date).length,'actividad','actividades')}</span></button>`).join('')}</div></section>
  <section class="itinerary-panel" aria-labelledby="itinerary-heading"><div class="panel-header"><div><p class="eyebrow">${esc(dayLabel(selectedDate))}, ${esc(fullDate(selectedDate))}</p><h2 id="itinerary-heading">Itinerario del día</h2><p class="muted">${countLabel(activities.length,'actividad programada','actividades programadas')}</p></div><button type="button" class="button primary" data-action="new-activity">${icon('plus')} Añadir actividad</button></div>
  ${activities.length ? `<ol class="activity-list">${activities.map(a=>`<li class="activity-row"><div class="activity-time"><strong>${esc(a.startTime)}</strong><span>${esc(a.endTime)}</span></div><div class="timeline-mark" aria-hidden="true"></div><div class="activity-info"><h3>${esc(a.title)}</h3><span>${icon('clock')} ${esc(a.startTime)} – ${esc(a.endTime)}</span></div><div class="activity-actions"><button type="button" class="icon-button" data-action="edit-activity" data-id="${esc(a.id)}" aria-label="Editar ${esc(a.title)}" title="Editar actividad">${icon('edit')}</button><button type="button" class="icon-button delete-button" data-action="delete-activity" data-id="${esc(a.id)}" aria-label="Eliminar ${esc(a.title)}" title="Eliminar actividad">${icon('trash')}</button></div></li>`).join('')}</ol>` : `<div class="empty-state"><div class="empty-icon">${icon('calendar')}</div><h3>Aún no hay actividades</h3><p>Añade una actividad para empezar a planificar este día.</p></div>`}</section>`;
  const selected = $('main').querySelector('.day-button.selected');
  if(selected) selected.scrollIntoView({block:'nearest',inline:'nearest'});
}
function render() { if (currentTrip()) renderItinerary(); else renderHome(); }
function showEditor(kind, activity) {
  const trip = currentTrip();
  editorState = {kind, activityId: activity?.id};
  $('form-error').hidden = true;
  const isTrip = kind === 'trip';
  $('editor-title').textContent = isTrip ? 'Nuevo viaje' : activity ? 'Editar actividad' : 'Nueva actividad';
  $('editor-context').textContent = isTrip ? 'Mis viajes' : trip.name;
  $('editor-submit').textContent = isTrip ? 'Crear viaje' : 'Guardar actividad';
  $('editor-fields').innerHTML = isTrip ? `<label>Nombre del viaje<input name="name" type="text" placeholder="Ej. Escapada a Valencia" maxlength="100" required autofocus></label><div class="form-grid"><label>Fecha de inicio<input name="startDate" type="date" min="0001-01-01" max="9999-12-31" required></label><label>Fecha de finalización<input name="endDate" type="date" min="0001-01-01" max="9999-12-31" required></label></div>` : `<label>Nombre de la actividad<input name="title" type="text" maxlength="120" required autofocus value="${esc(activity?.title || '')}" placeholder="Ej. Visita al museo"></label><label><span id="activity-date-label">Día</span><select name="date" aria-labelledby="activity-date-label" required>${daysOf(trip).map(date=>`<option value="${date}" ${date===(activity?.date || selectedDate)?'selected':''}>${esc(fullDate(date))}</option>`).join('')}</select></label><div class="form-grid"><label>Hora de inicio<input name="startTime" type="time" required value="${esc(activity?.startTime || '')}"></label><label>Hora de finalización<input name="endTime" type="time" required value="${esc(activity?.endTime || '')}"></label></div>`;
  $('editor').showModal();
}
function formError(message) { $('form-error').textContent = message; $('form-error').hidden = false; }
$('editor-form').addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.currentTarget));
  if (editorState.kind === 'trip') {
    const name = values.name.trim();
    if (!name) return formError('Introduce un nombre para el viaje.');
    if (values.endDate < values.startDate) return formError('La fecha de finalización no puede ser anterior a la de inicio.');
    const trip = {id:`trip-new-${nextId++}`, name, startDate:values.startDate, endDate:values.endDate, activities:[]};
    // The local demo renders a button per day; guard against accidental massive ranges.
    if (dayCount(trip) > 3660) return formError('Para esta demo, el viaje no puede superar 3660 días.');
    trips.push(trip); $('editor').close(); openTrip(trip.id); notify('Viaje creado correctamente.');
  } else {
    const trip = currentTrip(); const title = values.title.trim();
    if (!title) return formError('Introduce un nombre para la actividad.');
    if (values.date < trip.startDate || values.date > trip.endDate) return formError('El día debe pertenecer al viaje.');
    if (values.endTime <= values.startTime) return formError('La hora de finalización debe ser posterior a la de inicio.');
    const existing = trip.activities.find(a=>a.id===editorState.activityId);
    const data = {title, date:values.date, startTime:values.startTime, endTime:values.endTime};
    if(existing) Object.assign(existing,data); else trip.activities.push({id:`activity-new-${nextId++}`,...data});
    selectedDate = data.date; $('editor').close(); render(); $('main').focus(); notify(existing?'Actividad modificada.':'Actividad añadida.');
  }
});
function askConfirmation(title, message, label, action) {
  $('confirm-title').textContent=title; $('confirm-text').textContent=message;
  $('confirm-accept').textContent=label; confirmAction=action; $('confirmation').showModal();
}
$('confirm-accept').addEventListener('click',()=>{ const action=confirmAction; $('confirmation').close(); if(action) action(); });
$('confirmation').addEventListener('close',()=>{confirmAction=null;});
$('confirm-cancel').addEventListener('click',()=>$('confirmation').close());
$('editor-close').addEventListener('click',()=>$('editor').close());
$('editor-cancel').addEventListener('click',()=>$('editor').close());
$('home').addEventListener('click',goHome);
$('nav-trips').addEventListener('click',goHome);
$('reset').addEventListener('click',()=>askConfirmation('Restablecer datos de demostración','Se perderán los cambios de esta sesión y se recuperarán los viajes y actividades iniciales.','Restablecer',()=>{resetState();render();$('main').focus();notify('Datos de demostración restablecidos.');}));
$('main').addEventListener('click',event=>{
  const button=event.target.closest('button[data-action]'); if(!button) return;
  const {action,id,date}=button.dataset;
  switch(action){
    case 'home': goHome(); break;
    case 'new-trip': showEditor('trip'); break;
    case 'open-trip': openTrip(id); break;
    case 'select-day': selectedDate=date; render(); $('main').querySelector('.day-button.selected')?.focus({preventScroll:true}); break;
    case 'new-activity': showEditor('activity'); break;
    case 'edit-activity': { const activity=currentTrip().activities.find(a=>a.id===id); if(activity) showEditor('activity',activity); break; }
    case 'delete-activity': { const trip=currentTrip(); const activity=trip.activities.find(a=>a.id===id); if(activity) askConfirmation('Eliminar actividad',`¿Quieres eliminar «${activity.title}» del itinerario?`,'Eliminar',()=>{trip.activities=trip.activities.filter(a=>a.id!==id);render();$('main').focus();notify('Actividad eliminada.');}); break; }
  }
});
render();

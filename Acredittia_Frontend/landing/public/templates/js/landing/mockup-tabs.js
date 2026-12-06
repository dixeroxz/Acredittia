/* =================== MOCKUP TABS =================== */
function showMock(id, el) {
  document.querySelectorAll('.mock-screen').forEach(s => s.classList.remove('show'));
  document.querySelectorAll('.mock-tab').forEach(t => t.classList.remove('active'));
  const screen = document.getElementById('mock-' + id);
  if (screen) screen.classList.add('show');
  if (el) el.classList.add('active');
}



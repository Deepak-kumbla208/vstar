// VSTAR site script: phone menu, Services dropdown, header shadow, job steps and the Contact page form. Everything works without it.
(function () {
  var toggle = document.querySelector('.menu-toggle');
  var panel = document.getElementById('mobile-nav');
  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      panel.classList.toggle('is-open', !open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) {
        toggle.setAttribute('aria-expanded', 'false');
        panel.classList.remove('is-open');
        toggle.focus();
      }
    });
  }

  var dropdown = document.querySelector('.dropdown');
  if (dropdown) {
    document.addEventListener('click', function (e) {
      if (dropdown.open && !dropdown.contains(e.target)) dropdown.open = false;
    });
    dropdown.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dropdown.open) {
        dropdown.open = false;
        dropdown.querySelector('summary').focus();
      }
    });
  }

  // Header gets a soft shadow once the page is scrolled
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // "How a job works": light up the steps when they come into view
  var steps = document.querySelectorAll('.steps');
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); seen.unobserve(entry.target); }
      });
    }, { threshold: 0.35 });
    steps.forEach(function (el) { seen.observe(el); });
  } else {
    steps.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Contact page: turn the form into a WhatsApp message. Nothing is sent until the visitor presses send in WhatsApp.
  var form = document.getElementById('enquiry-form');
  if (form) {
    var message = '';
    var val = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var status = document.getElementById('enquiry-status');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = ['Hi VSTAR,', '', 'I need: ' + (val('f-need') || 'Not sure')];
      if (val('f-item')) lines.push('For: ' + val('f-item'));
      if (document.getElementById('f-urgent').checked) lines.push('Urgent: yes');
      lines.push('Name: ' + val('f-name'));
      if (val('f-company')) lines.push('Company: ' + val('f-company'));
      lines.push('Location: ' + val('f-location'), '', val('f-details'));
      message = lines.join(String.fromCharCode(10));

      var url = form.getAttribute('action') + '?text=' + encodeURIComponent(message);
      document.getElementById('enquiry-wa').href = url;
      document.getElementById('enquiry-mail').href = 'mailto:' + form.getAttribute('data-email') +
        '?subject=' + encodeURIComponent('Enquiry from the website') + '&body=' + encodeURIComponent(message);
      status.textContent = '';
      var result = document.getElementById('enquiry-result');
      result.hidden = false;
      var win = window.open(url, '_blank');
      if (win) { try { win.opener = null; } catch (err) { /* ignore */ } }
      result.focus();
    });

    document.getElementById('enquiry-copy').addEventListener('click', function () {
      var done = function () { status.textContent = 'Copied. Paste it into WhatsApp or an email.'; };
      var fail = function () { status.textContent = "Copying didn't work here. Use the WhatsApp or email link instead."; };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(message).then(done, fail);
      else fail();
    });
  }
})();

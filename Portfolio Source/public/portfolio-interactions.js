
(() => {
  'use strict';

  // The Worker keeps the API key, system prompt, and profile knowledge server-side.
  // Chat contract: POST {messages: [{role, content}]} -> {reply: "..."}.
  const API_ENDPOINT = 'https://chetan-portfolio-chat.chetan-visualwork.workers.dev/';
  const EMAILJS_SERVICE_ID = 'service_wyquax4';
  const EMAILJS_TEMPLATE_ID = 'template_v6mrarf';
  const EMAILJS_PUBLIC_KEY = '3rPWB5Nl2Oy8py53-';

  const fields = [
    ['fullName', 'Full Name', 'text', 'name', true],
    ['contactNumber', 'Contact Number', 'tel', 'tel', false],
    ['emailAddress', 'Email Address', 'email', 'email', true],
    ['companyName', 'Company Name', 'text', 'organization', true],
    ['designation', 'Vacancy', 'text', 'organization-title', true],
    ['location', 'Location', 'text', 'address-level2', false],
    ['workMode', 'Work Mode', 'select', '', false],
  ];

  let emailJsLoader;
  function loadEmailJs() {
    if (window.emailjs) return Promise.resolve(window.emailjs);
    if (!emailJsLoader) emailJsLoader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
      script.onload = () => window.emailjs ? resolve(window.emailjs) : reject(new Error('EmailJS did not load'));
      script.onerror = () => reject(new Error('EmailJS could not load'));
      document.head.append(script);
    });
    return emailJsLoader;
  }

  function addBooking(main, email) {
    const section = document.createElement('dialog');
    section.className = 'portfolio-booking';
    section.id = 'booking';
    section.setAttribute('aria-labelledby', 'booking-title');
    section.innerHTML = '<div class="booking-header"><h2 id="booking-title">Schedule interview</h2><button type="button" class="booking-close" aria-label="Close booking">×</button></div><form><div class="booking-fields"></div><button type="submit">Submit</button><p class="booking-status" role="status"></p><p class="booking-note" id="booking-note">Fields marked * are required. Other details are optional.</p></form>';
    const form = section.querySelector('form');
    form.setAttribute('aria-describedby', 'booking-note');
    const grid = form.querySelector('.booking-fields');
    for (const [name, title, type, autocomplete, required] of fields) {
      const label = document.createElement('label');
      label.textContent = title + (required ? ' *' : '');
      const input = type === 'select' ? document.createElement('select') : document.createElement('input');
      if (type === 'select') {
        input.add(new Option('Choose work mode', ''));
        for (const option of ['WFM', 'WFO', 'Hybrid']) input.add(new Option(option, option));
      }
      Object.assign(input, {name, required, ...(type === 'select' ? {} : {type, autocomplete, maxLength: 150})});
      label.append(input);
      grid.append(label);
    }
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('.booking-status');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitted = new FormData(form);
      const details = Object.fromEntries(fields.map(([name]) => [name, String(submitted.get(name) || '').trim()]));
      button.disabled = true;
      status.textContent = 'Sending interview request…';
      try {
        const emailjs = await loadEmailJs();
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
          ...details,
          name: details.fullName,
          title: details.designation || 'Portfolio enquiry',
          message: [
            `Name: ${details.fullName}`,
            `Email address: ${details.emailAddress}`,
            `Contact number: ${details.contactNumber || 'Not provided'}`,
            `Company name: ${details.companyName}`,
            `Vacancy: ${details.designation}`,
            `Location: ${details.location || 'Not provided'}`,
            `Work mode: ${details.workMode || 'Not provided'}`,
          ].join('\n'),
          full_name: details.fullName,
          contact_number: details.contactNumber || 'Not provided',
          email: details.emailAddress,
          email_address: details.emailAddress,
          company: details.companyName,
          company_name: details.companyName,
          vacancy: details.designation,
          location: details.location || 'Not provided',
          work_mode: details.workMode || 'Not provided',
          subject: 'Schedule interview',
        }, {publicKey: EMAILJS_PUBLIC_KEY});
        status.textContent = 'Interview request sent successfully.';
        form.reset();
      } catch {
        status.textContent = 'Your request could not be sent. Please try again or contact me by email.';
      } finally {
        button.disabled = false;
      }
    });
    const actions = main.querySelector('#home .actions');
    if (!actions) return;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'button outline portfolio-booking-trigger';
    trigger.textContent = 'Schedule Interview';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', section.id);
    const work = actions.querySelector('a[href="#projects"]');
    if (work) work.after(trigger);
    else actions.append(trigger);
    document.body.append(section);
    trigger.addEventListener('click', () => section.showModal());
    section.querySelector('.booking-close').addEventListener('click', () => section.close());
    section.addEventListener('click', (event) => {
      if (event.target !== section) return;
      const rect = section.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) section.close();
    });
    section.addEventListener('close', () => trigger.focus());
  }

  function addChat() {
    const widget = document.createElement('aside');
    widget.className = 'portfolio-chat';
    widget.setAttribute('aria-label', 'Portfolio chat');
    widget.innerHTML = '<section class="chat-window" id="portfolio-chat-window" aria-labelledby="portfolio-chat-title" hidden><div class="chat-header"><h2 id="portfolio-chat-title">Portfolio Chat</h2><button type="button" class="chat-close" aria-label="Close chat">×</button></div><div class="chat-history" role="log" aria-label="Messages" aria-live="polite"></div><form class="chat-form"><label class="chat-sr-only" for="portfolio-chat-input">Your message</label><input id="portfolio-chat-input" name="message" placeholder="Type a message…" maxlength="1000" required autocomplete="off"><button type="submit">Send</button></form></section><button class="chat-toggle" type="button" aria-expanded="false" aria-controls="portfolio-chat-window">Chat</button>';
    document.body.append(widget);
    const toggle = widget.querySelector('.chat-toggle');
    const panel = widget.querySelector('.chat-window');
    const history = widget.querySelector('.chat-history');
    const form = widget.querySelector('.chat-form');
    const input = form.elements.message;
    const send = form.querySelector('button');
    const messages = [];
    document.querySelectorAll('.talk').forEach(link => link.addEventListener('click', event => {
      event.preventDefault();
      if (panel.hidden) setOpen(true);
      input.focus();
    }));
    const connected = Boolean(API_ENDPOINT);

    function addMessage(role, content) {
      const bubble = document.createElement('p');
      bubble.className = 'chat-message chat-' + role;
      bubble.textContent = content;
      history.append(bubble);
      if (history.children.length > 60) history.firstElementChild.remove();
      history.scrollTop = history.scrollHeight;
    }
    function setOpen(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) { input.focus(); history.scrollTop = history.scrollHeight; }
      else toggle.focus();
    }
    function localReply(message) {
      if (/\b(can you|can i|able to|capable|how well|experience|specific task|hire)\b/i.test(message)) return 'Yes, I can take on creative work across graphic design, video editing, motion graphics, and AI-assisted content. I have over 12 years of multimedia experience, foundational UI/UX knowledge, and practical experience with prompting and AI-assisted coding. Tell me about the project and I can suggest suitable deliverables.';
      if (/\b(interview|booking|book|enquiry|contact|hire)\b/i.test(message)) return 'Use the Schedule Interview form or the contact details in About Me.';
      if (/\b(projects?|portfolio|work|showreel)\b/i.test(message)) return 'Featured Projects contains links to the project folders and showreel.';
      if (/\b(skills?|software|tools?|services?|ai|prompt|ui\/?ux|coding|design|editing|motion)\b/i.test(message)) return 'I’m a multimedia creative with 12+ years of experience in graphic design, video editing, motion graphics, branding, and visual storytelling. I’m certified in AI tools and use prompt engineering and generative AI to create and refine content. I also have foundational UI/UX knowledge, basic HTML, CSS, and JavaScript knowledge for minor edits, and can use AI-assisted coding tools for basic coding tasks. My experience includes storyboarding, creative research, social and print design, video production, animation, and coordinating with creative and development teams. I can confidently contribute to a specific project within these areas; tell me the brief and I’ll explain what I can deliver.';
      return 'I can point you to projects, skills, or interview enquiries. Ask about one of those.';
    }
    addMessage('assistant', connected ? 'Hi! Ask me about this portfolio.' : 'Hi! Portfolio guide mode can help you find projects, skills, and interview enquiries.');
    toggle.addEventListener('click', () => setOpen(panel.hidden));
    widget.querySelector('.chat-close').addEventListener('click', () => setOpen(false));
    widget.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !panel.hidden) setOpen(false);
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const content = input.value.trim();
      if (!content || send.disabled) return;
      input.value = '';
      addMessage('user', content);
      if (!connected) { addMessage('assistant', localReply(content)); return; }
      messages.push({role: 'user', content});
      send.disabled = true;
      try {
        const response = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({messages: messages.slice(-20)}),
        });
        if (!response.ok) throw new Error('Chat request failed');
        const {reply} = await response.json();
        if (typeof reply !== 'string' || !reply.trim()) throw new Error('Empty response');
        messages.push({role: 'assistant', content: reply});
        if (messages.length > 20) messages.splice(0, messages.length - 20);
        addMessage('assistant', reply);
      } catch {
        messages.pop();
        addMessage('assistant', 'The chat service did not respond. Please try again.');
      } finally {
        send.disabled = false;
      }
    });
  }

  function addReveals(main) {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = '.skill-group, .job';
    const items = main.querySelectorAll('.panel:not(#home, #skills, #experience), ' + cards + ', #skills > h2, #experience > h2, .freelance');
    let lastScroll = window.scrollY;
    let scrollingUp = false;
    window.addEventListener('scroll', () => {
      const current = window.scrollY;
      if (current !== lastScroll) scrollingUp = current < lastScroll;
      lastScroll = current;
    }, {passive: true});

    const observer = new IntersectionObserver((entries) => {
      for (const {target, isIntersecting, boundingClientRect} of entries) {
        if (isIntersecting) {
          target.classList.remove('reveal-fade');
          target.classList.add('reveal-visible');
        } else {
          const leavingDownward = boundingClientRect.top >= window.innerHeight - 24;
          target.classList.toggle('reveal-fade', scrollingUp && leavingDownward);
          target.classList.remove('reveal-visible');
        }
      }
    }, {rootMargin: '0px 0px -20px 0px'});

    function alignCards() {
      for (const card of main.querySelectorAll(cards)) {
        const width = card.parentElement.clientWidth;
        const center = card.offsetLeft - card.parentElement.offsetLeft + card.offsetWidth / 2;
        const offset = center - width / 2;
        const paired = card.offsetWidth < width * .85 && Math.abs(offset) > 24;
        card.style.setProperty('--reveal-x', paired ? (offset < 0 ? '-28px' : '28px') : '0px');
        card.style.setProperty('--reveal-y', paired ? '0px' : '18px');
      }
    }
    alignCards();
    window.addEventListener('resize', alignCards, {passive: true});
    for (const item of items) {
      const bounds = item.getBoundingClientRect();
      item.classList.add('portfolio-reveal');
      if (bounds.bottom > 0 && bounds.top < window.innerHeight) item.classList.add('reveal-visible');
      observer.observe(item);
    }
  }

  function init(main) {
    addBooking(main, main.querySelector('a[href^="mailto:"]')?.getAttribute('href'));
    addChat();
    addReveals(main);
  }

  const main = document.querySelector('#root main');
  if (main) init(main);
  else {
    const root = document.getElementById('root');
    if (!root) return;
    const observer = new MutationObserver(() => {
      const rendered = root.querySelector('main');
      if (!rendered) return;
      observer.disconnect();
      init(rendered);
    });
    observer.observe(root, {childList: true, subtree: true});
  }
})();

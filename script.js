(function () {
  'use strict';

  // 연도 자동 표시
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 모바일 메뉴 토글
  const toggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('icon-open');
  const iconClose = document.getElementById('icon-close');

  function setMenu(open) {
    if (!toggle || !mobileMenu) return;
    mobileMenu.classList.toggle('hidden', !open);
    iconOpen.classList.toggle('hidden', open);
    iconClose.classList.toggle('hidden', !open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(mobileMenu.classList.contains('hidden'));
    });
  }

  // 모바일 메뉴 링크 클릭 시 닫기
  document.querySelectorAll('.mobile-link').forEach(function (link) {
    link.addEventListener('click', function () {
      setMenu(false);
    });
  });

  // 헤더 스크롤 그림자
  const header = document.getElementById('header');
  function onScrollHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // 스크롤 위치에 따른 네비 활성 표시
  const navLinks = document.querySelectorAll('.nav-link');
  const sectionIds = Array.from(navLinks).map(function (a) {
    return a.getAttribute('href').slice(1);
  });
  const sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  const navObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
        });
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  sections.forEach(function (section) { navObserver.observe(section); });

  // 섹션 fade-in (.reveal 요소)
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // 연락처 이메일 타이핑 효과 (한 번만 실행)
  const typedEl = document.getElementById('typed-email');
  if (typedEl) {
    const fullText = typedEl.dataset.text || typedEl.textContent;
    const cursor = typedEl.parentElement.querySelector('.typed-cursor');
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function hideCursor() {
      if (cursor) cursor.classList.add('is-done');
    }

    function typeText() {
      let i = 0;
      typedEl.textContent = '';
      const timer = setInterval(function () {
        i += 1;
        typedEl.textContent = fullText.slice(0, i);
        if (i >= fullText.length) {
          clearInterval(timer);
          hideCursor();
        }
      }, 80);
    }

    if (reduceMotion || !('IntersectionObserver' in window)) {
      typedEl.textContent = fullText;
      hideCursor();
    } else {
      typedEl.textContent = '';
      const typeObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              observer.disconnect();
              typeText();
            }
          });
        },
        { threshold: 0.5 }
      );
      typeObserver.observe(typedEl);
    }
  }

  // 이메일 복사 + 토스트
  const copyBtn = document.getElementById('copy-email');
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-4');
    toast.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'translate-y-4');
    }, 2000);
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const email = copyBtn.dataset.email;
      const done = function () { showToast('이메일 주소가 복사되었습니다'); };
      const fail = function () { showToast('복사에 실패했습니다. 직접 복사해 주세요'); };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done, function () {
          fallbackCopy(email) ? done() : fail();
        });
      } else {
        fallbackCopy(email) ? done() : fail();
      }
    });
  }
})();

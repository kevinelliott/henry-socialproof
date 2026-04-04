import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params
  const origin = req.nextUrl.origin

  const script = generateEmbedScript(key, origin)

  return new NextResponse(script, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'Access-Control-Allow-Origin': '*',
    },
  })
}

function generateEmbedScript(siteKey: string, origin: string): string {
  return `(function() {
  'use strict';
  var SP_KEY = '${siteKey}';
  var SP_ORIGIN = '${origin}';
  var SESSION_KEY = 'sp_shown_' + SP_KEY;
  var MAX_PER_SESSION = 20;
  var config = null;
  var events = [];
  var eventIndex = 0;
  var notifEl = null;
  var hideTimer = null;
  var nextTimer = null;
  var sessionCount = 0;

  function getShownCount() {
    try { return parseInt(sessionStorage.getItem(SESSION_KEY) || '0', 10); } catch(e) { return 0; }
  }
  function incShownCount() {
    try { sessionStorage.setItem(SESSION_KEY, String(getShownCount() + 1)); } catch(e) {}
  }

  function timeAgo(iso) {
    var diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff / 60) + ' min ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    return Math.floor(diff / 86400) + 'd ago';
  }

  function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(function(n) { return n[0]; }).join('').toUpperCase().slice(0, 2);
  }

  var AVATAR_COLORS = ['#10b981','#3b82f6','#8b5cf6','#f59e0b','#ec4899','#06b6d4'];
  function avatarColor(name) {
    if (!name) return AVATAR_COLORS[0];
    return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
  }

  function buildNotifHTML(evt) {
    var style = (config && config.style) || 'rounded';
    var primary = (config && config.primaryColor) || '#10b981';

    var wrapStyle = '';
    if (style === 'minimal') {
      wrapStyle = 'background:#1e293b;border:1px solid #334155;border-radius:10px;color:#fff;';
    } else if (style === 'card') {
      wrapStyle = 'background:#fff;border:1px solid #e5e7eb;border-radius:10px;color:#111;box-shadow:0 4px 20px rgba(0,0,0,0.12);';
    } else {
      wrapStyle = 'background:#fff;border:1px solid #f3f4f6;border-radius:16px;color:#111;box-shadow:0 8px 30px rgba(0,0,0,0.15);';
    }

    var textColor = (style === 'minimal') ? '#fff' : '#111827';
    var subColor = (style === 'minimal') ? '#94a3b8' : '#6b7280';
    var accentColor = (style === 'minimal') ? primary : '#059669';

    var avatarHTML = '';
    var contentHTML = '';

    if (evt.type === 'visitor') {
      avatarHTML = '<div style="width:40px;height:40px;background:#3b82f6;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;">'
        + '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>'
        + '</div>';
      contentHTML = '<div><p style="margin:0;font-size:13px;font-weight:600;color:' + textColor + ';">'
        + '<span style="color:#3b82f6;font-weight:700;">' + (evt.count || Math.floor(Math.random() * 100) + 50) + '</span> people viewing</p>'
        + '<p style="margin:2px 0 0;font-size:11px;color:' + subColor + ';">this page right now</p></div>';
    } else if (evt.type === 'review') {
      var stars = '';
      for (var i = 0; i < (evt.rating || 5); i++) stars += '★';
      avatarHTML = '<div style="width:40px;height:40px;background:' + avatarColor(evt.name) + ';border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:12px;font-weight:700;color:#fff;">' + getInitials(evt.name) + '</div>';
      contentHTML = '<div><p style="margin:0;font-size:13px;font-weight:600;color:' + textColor + ';">' + (evt.name || 'Someone') + '</p>'
        + '<p style="margin:2px 0 0;font-size:11px;color:' + subColor + ';">from ' + (evt.location || 'Somewhere') + '</p>'
        + '<p style="margin:2px 0 0;font-size:13px;color:#f59e0b;">' + stars + '</p></div>';
    } else {
      var action = evt.type === 'signup' ? 'just signed up' : 'just purchased';
      avatarHTML = '<div style="width:40px;height:40px;background:' + avatarColor(evt.name) + ';border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:12px;font-weight:700;color:#fff;">' + getInitials(evt.name) + '</div>';
      contentHTML = '<div style="min-width:0;flex:1;">'
        + '<p style="margin:0;font-size:13px;font-weight:600;color:' + textColor + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (evt.name || 'Someone') + '</p>'
        + '<p style="margin:2px 0 0;font-size:11px;color:' + subColor + ';">from ' + (evt.location || 'Somewhere') + ' ' + action + '</p>'
        + (evt.product ? '<p style="margin:2px 0 0;font-size:11px;font-weight:600;color:' + accentColor + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + evt.product + '</p>' : '')
        + '</div>'
        + '<div style="width:8px;height:8px;background:' + primary + ';border-radius:50%;flex-shrink:0;margin-left:6px;"></div>';
    }

    var timeStr = evt.created_at ? timeAgo(evt.created_at) : 'just now';

    return '<div style="display:flex;align-items:center;gap:10px;">' + avatarHTML + contentHTML + '</div>'
      + '<p style="margin:6px 0 0;font-size:10px;color:' + subColor + ';text-align:right;">' + timeStr + '</p>';
  }

  function getPosition() {
    var pos = (config && config.position) || 'bottom-left';
    var style = 'position:fixed;z-index:2147483647;width:280px;max-width:calc(100vw - 24px);';
    if (pos === 'bottom-left') style += 'bottom:20px;left:20px;';
    else if (pos === 'bottom-right') style += 'bottom:20px;right:20px;';
    else if (pos === 'top-left') style += 'top:20px;left:20px;';
    else style += 'top:20px;right:20px;';
    return { style: style, isLeft: pos.includes('left') };
  }

  function showNotification(evt) {
    if (getShownCount() >= MAX_PER_SESSION) return;
    if (!evt) return;

    var posInfo = getPosition();
    var wrapStyle = '';
    var style = (config && config.style) || 'rounded';

    if (style === 'minimal') {
      wrapStyle = 'background:#1e293b;border:1px solid #334155;border-radius:10px;';
    } else if (style === 'card') {
      wrapStyle = 'background:#fff;border:1px solid #e5e7eb;border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,0.12);';
    } else {
      wrapStyle = 'background:#fff;border:1px solid #f3f4f6;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,0.15);';
    }

    if (!notifEl) {
      notifEl = document.createElement('div');
      document.body.appendChild(notifEl);
    }

    var fromDir = posInfo.isLeft ? '-110%' : '110%';
    notifEl.setAttribute('style',
      posInfo.style + wrapStyle
      + 'padding:12px;cursor:pointer;transition:transform 0.4s cubic-bezier(0.16,1,0.3,1),opacity 0.4s;'
      + 'transform:translateX(' + fromDir + ');opacity:0;'
    );
    notifEl.innerHTML = buildNotifHTML(evt);

    // Slide in
    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        notifEl.style.transform = 'translateX(0)';
        notifEl.style.opacity = '1';
      });
    });

    incShownCount();

    var duration = (config && config.duration) || 4000;

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(function() {
      notifEl.style.transform = 'translateX(' + fromDir + ')';
      notifEl.style.opacity = '0';
    }, duration);
  }

  function nextNotification() {
    if (getShownCount() >= MAX_PER_SESSION) return;
    if (!events || events.length === 0) return;

    var cfg = config || {};
    var types = cfg.types || ['purchase', 'signup', 'review', 'visitor'];
    var filtered = events.filter(function(e) { return types.indexOf(e.type) !== -1; });
    if (filtered.length === 0) return;

    eventIndex = (eventIndex + 1) % filtered.length;
    showNotification(filtered[eventIndex]);

    var interval = (config && config.interval) || 5000;
    var duration = (config && config.duration) || 4000;
    if (nextTimer) clearTimeout(nextTimer);
    nextTimer = setTimeout(nextNotification, interval + duration + 500);
  }

  function init() {
    if (getShownCount() >= MAX_PER_SESSION) return;

    var configUrl = SP_ORIGIN + '/api/sites/' + SP_KEY + '/config';
    var eventsUrl = SP_ORIGIN + '/api/sites/' + SP_KEY + '/events';

    fetch(configUrl)
      .then(function(r) { return r.json(); })
      .then(function(cfg) {
        config = cfg;
        return fetch(eventsUrl);
      })
      .then(function(r) { return r.json(); })
      .then(function(evts) {
        events = evts || [];
        if (events.length === 0) return;

        var cfg = config || {};
        var types = cfg.types || ['purchase', 'signup', 'review', 'visitor'];
        var filtered = events.filter(function(e) { return types.indexOf(e.type) !== -1; });
        if (filtered.length === 0) return;

        // Show first after 2s
        setTimeout(function() {
          showNotification(filtered[0]);
          var interval = (config && config.interval) || 5000;
          var duration = (config && config.duration) || 4000;
          nextTimer = setTimeout(nextNotification, interval + duration + 500);
        }, 2000);
      })
      .catch(function(e) { console.warn('[SocialProof] Failed to load:', e); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();`
}

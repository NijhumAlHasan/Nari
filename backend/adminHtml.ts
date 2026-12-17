export const ADMIN_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NARI — Full Admin Control Center</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #fff5f7; color: #1f1a24; margin: 0; padding: 24px; }
    .wrap { max-width: 1020px; margin: 0 auto; display: grid; gap: 18px; }
    .header { background: linear-gradient(135deg, #d81b60, #f87195); color: #fff; padding: 20px 24px; border-radius: 16px; display: flex; justify-content: space-between; align-items: center; }
    .card { background: #fff; border: 1px solid #f3d4de; border-radius: 14px; padding: 18px; }
    h1 { margin: 0; font-size: 22px; }
    h2 { margin: 0 0 12px; font-size: 16px; color: #d81b60; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; margin-bottom: 12px; }
    .toggle { display: flex; align-items: center; gap: 8px; background: #fff5f7; border: 1px solid #f3d4de; padding: 8px 10px; border-radius: 10px; font-size: 13px; font-weight: 600; }
    .row { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; align-items: center; }
    input, textarea, select { padding: 8px 10px; border: 1px solid #e5c3ce; border-radius: 8px; font-size: 13px; }
    button { background: #d81b60; color: #fff; border: none; border-radius: 8px; padding: 8px 13px; font-weight: 700; cursor: pointer; font-size: 13px; }
    button.sec { background: #16a34a; }
    button.del { background: #dc2626; }
    .item { border-top: 1px solid #f3d4de; padding: 10px 0; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .badge { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #ffe4ec; color: #d81b60; }
    .active { background: #fee2e2; color: #dc2626; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="header">
      <div>
        <h1>NARI Admin Control Center</h1>
        <small>Control every feature, alert, zone, helpline, volunteer, and post live</small>
      </div>
      <button onclick="loadAll()">Refresh</button>
    </div>

    <div class="card">
      <h2>1. App Feature Toggles & Remote Config</h2>
      <div class="grid" id="featureGrid"></div>
      <div class="row">
        <label><input type="checkbox" id="maintenanceMode" /> Maintenance Mode</label>
        <label>SOS Countdown (s): <input id="countdown" type="number" min="0" max="10" style="width:60px" /></label>
        <label>Instant (BDT): <input id="instantPrice" type="number" style="width:80px" /></label>
        <label>Plus (BDT): <input id="plusPrice" type="number" style="width:80px" /></label>
      </div>
      <div class="row">
        <input id="bannerMsg" placeholder="Global announcement banner shown on Home..." style="flex:1" />
        <button onclick="saveConfig()">Save All Controls</button>
      </div>
    </div>

    <div class="card">
      <h2>2. Live SOS Alerts</h2>
      <div id="sosList">Loading...</div>
    </div>

    <div class="card">
      <h2>3. Emergency Helplines</h2>
      <div class="row">
        <input id="helplineNum" placeholder="Number (e.g. 999)" style="width:120px" />
        <input id="helplineTitle" placeholder="Title" style="flex:1" />
        <input id="helplineDesc" placeholder="Description" style="flex:1" />
        <button onclick="addHelpline()">Add Helpline</button>
      </div>
      <div id="helplineList"></div>
    </div>

    <div class="card">
      <h2>4. Safe Map Zones & Incident Reports</h2>
      <div id="zonesList"></div>
      <h3 style="font-size:14px; margin:14px 0 6px;">Incident Reports</h3>
      <div id="reportsList"></div>
    </div>

    <div class="card">
      <h2>5. Peer Guard Volunteers</h2>
      <div class="row">
        <input id="peerName" placeholder="Volunteer Name" />
        <input id="peerLoc" placeholder="Location (e.g. Banani Rd 11)" style="flex:1" />
        <input id="peerDist" type="number" placeholder="Meters" style="width:90px" value="120" />
        <button onclick="addPeer()">Add Responder</button>
      </div>
      <div id="peersList"></div>
    </div>

    <div class="card">
      <h2>6. Community Posts ("Today's Update")</h2>
      <div class="row">
        <input id="postAuthor" placeholder="Author" value="NARI Safety Team" />
        <input id="postTag" placeholder="Tag" value="Alert" />
        <input id="postTitle" placeholder="Post Title" style="flex:1" />
      </div>
      <div class="row">
        <textarea id="postBody" placeholder="Post details..." style="flex:1; min-height:56px"></textarea>
        <button onclick="publishPost()">Publish</button>
      </div>
      <div id="postsList"></div>
    </div>
  </div>

  <script>
    const FEATURE_LABELS = {
      sirenOnSos: 'Siren on SOS',
      fakeCall: 'Fake Call',
      walkWithMe: 'Walk With Me',
      safeMap: 'Safe Map',
      peerGuard: 'Peer Guard',
      angelChat: 'Angel AI',
      discreetCalculator: 'Discreet Calculator',
      community: 'Community Feed',
    };

    async function loadAll() {
      const [cfg, sos, helplines, zones, reports, peers, posts] = await Promise.all([
        fetch('/api/config').then(r => r.json()),
        fetch('/api/sos/active').then(r => r.json()),
        fetch('/api/helplines').then(r => r.json()),
        fetch('/api/map/zones').then(r => r.json()),
        fetch('/api/map/reports').then(r => r.json()),
        fetch('/api/peer/nearby').then(r => r.json()),
        fetch('/api/community/posts').then(r => r.json()),
      ]);

      document.getElementById('featureGrid').innerHTML = Object.keys(FEATURE_LABELS).map(k => \`
        <label class="toggle">
          <input type="checkbox" id="feat_\${k}" \${cfg.features?.[k] !== false ? 'checked' : ''} />
          \${FEATURE_LABELS[k]}
        </label>
      \`).join('');

      document.getElementById('maintenanceMode').checked = !!cfg.maintenanceMode;
      document.getElementById('countdown').value = cfg.sosCountdownSec;
      document.getElementById('instantPrice').value = cfg.instantPriceBDT;
      document.getElementById('plusPrice').value = cfg.plusPriceBDT;
      document.getElementById('bannerMsg').value = cfg.bannerMessage || '';

      document.getElementById('sosList').innerHTML = sos.events.length ? sos.events.map(e => \`
        <div class="item">
          <div>
            <strong>\${e.userName}</strong> <span class="badge \${e.status === 'active' ? 'active' : ''}">\${e.status}</span>
            <div><small>\${e.createdAt} • GPS: \${e.latitude ?? 'N/A'}, \${e.longitude ?? 'N/A'}</small></div>
          </div>
          \${e.status === 'active' ? \`<button class="sec" onclick="resolveSos('\${e.id}')">Resolve</button>\` : ''}
        </div>
      \`).join('') : '<small>No SOS alerts recorded.</small>';

      document.getElementById('helplineList').innerHTML = helplines.helplines.map(h => \`
        <div class="item">
          <div><strong>\${h.number}</strong> — \${h.title} <small>(\${h.desc})</small></div>
          <button class="del" onclick="delHelpline('\${h.id}')">Remove</button>
        </div>
      \`).join('');

      document.getElementById('zonesList').innerHTML = zones.zones.map(z => \`
        <div class="item">
          <div><strong>\${z.name}</strong> <span class="badge">\${z.risk.toUpperCase()} • \${z.score}/100</span></div>
          <div class="row" style="margin:0">
            <button onclick="setZoneScore('\${z.id}', 85, 'safe')">Mark Safe</button>
            <button onclick="setZoneScore('\${z.id}', 55, 'caution')">Caution</button>
            <button class="del" onclick="setZoneScore('\${z.id}', 25, 'danger')">Danger</button>
          </div>
        </div>
      \`).join('');

      document.getElementById('reportsList').innerHTML = reports.reports.length ? reports.reports.map(r => \`
        <div class="item">
          <div><strong>\${r.description}</strong> <small>\${r.createdAt}</small></div>
          <button class="del" onclick="delReport('\${r.id}')">Delete</button>
        </div>
      \`).join('') : '<small>No incident reports.</small>';

      document.getElementById('peersList').innerHTML = peers.peers.map(p => \`
        <div class="item">
          <div><strong>\${p.name}</strong> <span class="badge">\${p.status}</span><div><small>\${p.distanceMeters}m • \${p.locationName || ''}</small></div></div>
          <div class="row" style="margin:0">
            <button onclick="togglePeer('\${p.id}', '\${p.status === 'online' ? 'offline' : 'online'}')">Toggle Status</button>
            <button class="del" onclick="delPeer('\${p.id}')">Remove</button>
          </div>
        </div>
      \`).join('');

      document.getElementById('postsList').innerHTML = posts.posts.map(p => \`
        <div class="item">
          <div><strong>\${p.title}</strong> <span class="badge">\${p.tag}</span><div><small>\${p.author} • \${p.publishedAt}</small></div></div>
          <button class="del" onclick="delPost('\${p.id}')">Delete</button>
        </div>
      \`).join('');
    }

    async function saveConfig() {
      const features = {};
      Object.keys(FEATURE_LABELS).forEach(k => {
        features[k] = document.getElementById('feat_' + k).checked;
      });
      await fetch('/api/config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          features,
          maintenanceMode: document.getElementById('maintenanceMode').checked,
          sosCountdownSec: Number(document.getElementById('countdown').value),
          instantPriceBDT: Number(document.getElementById('instantPrice').value),
          plusPriceBDT: Number(document.getElementById('plusPrice').value),
          bannerMessage: document.getElementById('bannerMsg').value,
        })
      });
      alert('Saved! App will reflect changes on next refresh/reload.');
    }

    async function resolveSos(id) { await fetch('/api/sos/' + id + '/resolve', { method: 'POST' }); loadAll(); }
    async function addHelpline() {
      const number = document.getElementById('helplineNum').value.trim();
      const title = document.getElementById('helplineTitle').value.trim();
      const desc = document.getElementById('helplineDesc').value.trim();
      if (!number || !title) return;
      await fetch('/api/helplines', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ number, title, desc }) });
      document.getElementById('helplineNum').value = '';
      document.getElementById('helplineTitle').value = '';
      document.getElementById('helplineDesc').value = '';
      loadAll();
    }
    async function delHelpline(id) { await fetch('/api/helplines/' + id, { method: 'DELETE' }); loadAll(); }
    async function setZoneScore(id, score, risk) {
      await fetch('/api/map/zones/' + id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ score, risk }) });
      loadAll();
    }
    async function delReport(id) { await fetch('/api/map/reports/' + id, { method: 'DELETE' }); loadAll(); }
    async function addPeer() {
      const name = document.getElementById('peerName').value.trim();
      const locationName = document.getElementById('peerLoc').value.trim();
      const distanceMeters = Number(document.getElementById('peerDist').value) || 120;
      if (!name) return;
      await fetch('/api/peer/volunteers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, locationName, distanceMeters }) });
      document.getElementById('peerName').value = '';
      loadAll();
    }
    async function togglePeer(id, status) {
      await fetch('/api/peer/volunteers/' + id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      loadAll();
    }
    async function delPeer(id) { await fetch('/api/peer/volunteers/' + id, { method: 'DELETE' }); loadAll(); }
    async function publishPost() {
      const title = document.getElementById('postTitle').value.trim();
      const body = document.getElementById('postBody').value.trim();
      if (!title || !body) return;
      await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author: document.getElementById('postAuthor').value, tag: document.getElementById('postTag').value, title, body })
      });
      document.getElementById('postTitle').value = '';
      document.getElementById('postBody').value = '';
      loadAll();
    }
    async function delPost(id) { await fetch('/api/community/posts/' + id, { method: 'DELETE' }); loadAll(); }

    loadAll();
  </script>
</body>
</html>`;

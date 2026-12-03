/* طباعة مباشرة للطابعات الحرارية (ESC/POS) بدون نافذة الطباعة: USB (WebUSB) أو بلوتوث/COM (Web Serial).
   يُرسم الإيصال كصورة (يدعم العربية) ثم يُرسل للطابعة. الإذن يُمنح مرة واحدة ويُحفظ في المتصفح. */
window.PRNDEV = (function () {
  const KEY = 'absir_prn';
  const cfg = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = o => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(cfg(), o))); } catch { } };
  const hasSerial = () => !!(navigator.serial), hasUsb = () => !!(navigator.usb);
  const enabled = () => !!cfg().devType && ((cfg().devType === 'usb' && hasUsb()) || (cfg().devType === 'serial' && hasSerial()));
  const W = { th58: 384, th80: 576 };

  /* HTML -> صورة أحادية اللون (عبر SVG foreignObject) */
  async function raster(html, cls) {
    const w = W[cls] || 576, fs = cls === 'th58' ? 21 : 24, dir = (document.documentElement.dir || 'rtl');
    const css = `<style>*{box-sizing:border-box}div,table,td,tr,b,small,span{font-family:Tahoma,Arial,sans-serif;color:#000}table{border-collapse:collapse;width:100%}td{padding:1px 0;vertical-align:top}hr{border:0;border-top:2px dashed #000;margin:6px 0}img{max-width:100%}small{font-size:.8em}</style>`;
    const body = `<div xmlns="http://www.w3.org/1999/xhtml" dir="${dir}" style="width:${w}px;padding:4px 6px;background:#fff;color:#000;font-size:${fs}px;line-height:1.35;font-weight:600">${css}${html.replace(/<br>/g, '<br/>').replace(/<hr>/g, '<hr/>').replace(/<img([^>]*?)(\/)?>/g, '<img$1/>')}</div>`;
    const meas = document.createElement('div'); meas.style.cssText = `position:fixed;left:-9999px;top:0;width:${w}px`; meas.innerHTML = body; document.body.appendChild(meas);
    const hgt = Math.max(40, Math.ceil(meas.firstElementChild.getBoundingClientRect().height) + 8); meas.remove();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hgt}"><foreignObject width="100%" height="100%">${body}</foreignObject></svg>`;
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('render')); });
    const c = document.createElement('canvas'); c.width = w; c.height = hgt; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, hgt); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, w, hgt).data, bpr = w / 8, out = new Uint8Array(bpr * hgt);
    for (let y = 0; y < hgt; y++) for (let b = 0; b < bpr; b++) { let v = 0; for (let k = 0; k < 8; k++) { const i = ((y * w) + b * 8 + k) * 4; const lum = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; if (d[i + 3] > 40 && lum < 150) v |= (0x80 >> k); } out[y * bpr + b] = v; }
    return { out, bpr, hgt };
  }
  function escpos(r) {
    const parts = [new Uint8Array([0x1B, 0x40])];
    for (let y = 0; y < r.hgt; y += 200) { const rows = Math.min(200, r.hgt - y); const head = new Uint8Array([0x1D, 0x76, 0x30, 0, r.bpr & 255, r.bpr >> 8, rows & 255, rows >> 8]); parts.push(head, r.out.subarray(y * r.bpr, (y + rows) * r.bpr)); }
    parts.push(new Uint8Array([0x1B, 0x64, 4, 0x1D, 0x56, 0x42, 0x00]));
    let n = 0; parts.forEach(p => n += p.length); const all = new Uint8Array(n); let o = 0; parts.forEach(p => { all.set(p, o); o += p.length; }); return all;
  }
  /* ---- الإرسال ---- */
  async function serialPort() { const ps = await navigator.serial.getPorts(); const c = cfg(); return ps.find(p => { const i = p.getInfo(); return !c.vid || (i.usbVendorId === c.vid && i.usbProductId === c.pid); }) || ps[0]; }
  async function sendSerial(bytes) {
    const p = await serialPort(); if (!p) throw new Error('noport');
    if (!p.readable && !p.writable) await p.open({ baudRate: cfg().baud || 115200 });
    const wr = p.writable.getWriter(); try { for (let i = 0; i < bytes.length; i += 1024) await wr.write(bytes.subarray(i, i + 1024)); } finally { wr.releaseLock(); }
    try { await p.close(); } catch { }
  }
  async function usbDev() { const ds = await navigator.usb.getDevices(); const c = cfg(); return ds.find(d => d.vendorId === c.vid && d.productId === c.pid) || ds[0]; }
  async function sendUsb(bytes) {
    const d = await usbDev(); if (!d) throw new Error('nodev'); if (!d.opened) await d.open(); if (!d.configuration) await d.selectConfiguration(1);
    let ep = null, ifn = null; for (const i of d.configuration.interfaces) for (const a of i.alternates) { if (a.interfaceClass === 7 || !ep) { const o = a.endpoints.find(e => e.direction === 'out'); if (o) { ep = o; ifn = i; if (a.interfaceClass === 7) break; } } }
    if (!ep) throw new Error('noep'); try { await d.claimInterface(ifn.interfaceNumber); } catch { }
    for (let i = 0; i < bytes.length; i += 4096) await d.transferOut(ep.endpointNumber, bytes.subarray(i, i + 4096));
    try { await d.releaseInterface(ifn.interfaceNumber); } catch { }
  }
  async function print(html, cls) {
    try { const r = await raster(html, cls === 'th58' ? 'th58' : (cfg().paper === 'th58' ? 'th58' : 'th80')); const b = escpos(r); if (cfg().devType === 'usb') await sendUsb(b); else await sendSerial(b); return true; }
    catch (e) { console.warn('direct print failed', e); return false; }
  }
  /* ---- الربط (من زر داخل الإعدادات: يحتاج نقرة المستخدم) ---- */
  async function connectUsb() { const d = await navigator.usb.requestDevice({ filters: [] }); save({ devType: 'usb', vid: d.vendorId, pid: d.productId, devName: d.productName || 'USB' }); return d; }
  async function connectSerial() { const p = await navigator.serial.requestPort(); const i = p.getInfo(); save({ devType: 'serial', vid: i.usbVendorId || 0, pid: i.usbProductId || 0, devName: i.usbVendorId ? 'USB-Serial' : 'Bluetooth/COM' }); return p; }
  function disconnect() { try { const c = cfg(); delete c.devType; delete c.vid; delete c.pid; delete c.devName; localStorage.setItem(KEY, JSON.stringify(c)); } catch { } }
  return { enabled, print, connectUsb, connectSerial, disconnect, hasSerial, hasUsb, name: () => cfg().devName || '' };
})();

// dc-lite: a tiny template engine that runs the page exported from the mockup.
// The template (in index.html, <template id="tpl">) uses:
//   {{path.to.value}}       values returned by Component.renderVals()
//   <sc-if value="{{x}}">   shown only while x is truthy (re-created each time, so CSS animations replay)
//   <sc-for list="{{xs}}" as="item">  repeated for each element of xs (items with a __key are re-created when the key changes)
//   onClick="{{fn}}" ...    event handlers, ref="{{fn}}" receives the element
// You normally never need to edit this file.

export class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch, cb) {
    const next = typeof patch === 'function' ? patch(this.state) : patch;
    Object.assign(this.state, next || {});
    this.__app && this.__app.schedule(cb);
  }
}

const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
const EVENTS = { onclick: 'click', onpointermove: 'pointermove', onpointerleave: 'pointerleave', onpointerdown: 'pointerdown', onpointerup: 'pointerup', onwheel: 'wheel', oninput: 'input', onchange: 'change', onkeydown: 'keydown' };

function lookup(expr, scope) {
  if (expr === 'true') return true;
  if (expr === 'false') return false;
  if (expr === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
  const parts = expr.split('.');
  let v = scope.get(parts[0]);
  for (let i = 1; i < parts.length && v != null; i++) v = v[parts[i]];
  return v;
}
function single(text) { const m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(text); return m ? m[1] : null; }
function interp(text, scope) { return text.replace(HOLE, (_, e) => { const v = lookup(e, scope); return v == null || v === false ? '' : String(v); }); }

class Scope {
  constructor(vals, locals = {}, parent = null) { this.vals = vals; this.locals = locals; this.parent = parent; }
  get(name) {
    if (name in this.locals) return this.locals[name];
    return this.parent ? this.parent.get(name) : this.vals[name];
  }
  child(locals) { return new Scope(this.vals, locals, this); }
}

// A block = a list of template nodes instantiated into the DOM before an anchor.
class Block {
  constructor(tplNodes, parent, anchor, scope) {
    this.nodes = []; this.bindings = [];
    for (const t of tplNodes) {
      const n = this.build(t, scope); if (!n) continue;
      if (n.nodeType === 11) this.nodes.push(...n.childNodes); else this.nodes.push(n);
      parent.insertBefore(n, anchor);
    }
    for (const b of this.bindings) if (b.kind === 'if' || b.kind === 'for') this.updateOne(b, scope);
  }
  build(t, scope) {
    if (t.nodeType === 3) {
      if (!t.nodeValue.includes('{{')) return document.createTextNode(t.nodeValue);
      const n = document.createTextNode('');
      const b = { kind: 'text', node: n, src: t.nodeValue, last: null };
      this.bindings.push(b); this.updateOne(b, scope); return n;
    }
    if (t.nodeType !== 1) return null;
    const tag = t.localName.toLowerCase();
    if (tag === 'sc-if' || tag === 'sc-for') {
      const anchor = document.createComment(tag);
      const frag = document.createDocumentFragment(); frag.appendChild(anchor);
      const kids = Array.from(t.childNodes);
      const b = tag === 'sc-if'
        ? { kind: 'if', anchor, kids, expr: single(t.getAttribute('value')), block: null }
        : { kind: 'for', anchor, kids, expr: single(t.getAttribute('list')), as: t.getAttribute('as') || 'item', blocks: [], keys: [] };
      this.bindings.push(b);
      return frag;
    }
    const el = t.namespaceURI === 'http://www.w3.org/2000/svg' ? document.createElementNS(t.namespaceURI, t.localName) : document.createElement(t.localName);
    for (const a of Array.from(t.attributes)) {
      const name = a.name, val = a.value;
      if (name.startsWith('hint-')) continue;
      if (!val.includes('{{')) { el.setAttribute(name, val); continue; }
      const ev = EVENTS[name.toLowerCase()];
      if (ev) {
        const b = { kind: 'event', el, expr: single(val), fn: null };
        el.addEventListener(ev, (e) => { if (b.fn) b.fn(e); }, ev === 'wheel' ? { passive: true } : undefined);
        this.bindings.push(b); this.updateOne(b, scope); continue;
      }
      if (name === 'ref') { const fn = lookup(single(val), scope); if (typeof fn === 'function') queueMicrotask(() => fn(el)); continue; }
      const b = { kind: 'attr', el, name, src: val, expr: single(val), last: undefined };
      this.bindings.push(b); this.updateOne(b, scope);
    }
    const kids = t.localName === 'template' ? Array.from(t.content.childNodes) : Array.from(t.childNodes);
    const inner = new Block(kids, el, null, scope);
    // on ne repasse dans cet élément au rendu suivant que s'il contient quelque chose qui peut changer
    if (inner.bindings.length) this.bindings.push({ kind: 'sub', block: inner });
    return el;
  }
  updateOne(b, scope) {
    switch (b.kind) {
      case 'text': { const s = interp(b.src, scope); if (s !== b.last) { b.node.nodeValue = s; b.last = s; } break; }
      case 'event': { b.fn = lookup(b.expr, scope); break; }
      case 'attr': {
        if (b.expr) {
          const v = lookup(b.expr, scope);
          if (v === b.last) break; b.last = v;
          if (v === false || v == null) { b.el.removeAttribute(b.name); if (b.name in b.el && typeof b.el[b.name] === 'boolean') b.el[b.name] = false; }
          else if (v === true) { b.el.setAttribute(b.name, ''); if (b.name in b.el && typeof b.el[b.name] === 'boolean') b.el[b.name] = true; }
          else b.el.setAttribute(b.name, String(v));
        } else { const s = interp(b.src, scope); if (s !== b.last) { b.el.setAttribute(b.name, s); b.last = s; } }
        break;
      }
      case 'sub': b.block.update(scope); break;
      case 'if': {
        const on = !!lookup(b.expr, scope);
        if (on && !b.block) b.block = new Block(b.kids, b.anchor.parentNode, b.anchor, scope);
        else if (on) b.block.update(scope);
        else if (!on && b.block) { b.block.remove(); b.block = null; }
        break;
      }
      case 'for': {
        const list = lookup(b.expr, scope) || [];
        let made = false;
        for (let i = 0; i < list.length; i++) {
          const item = list[i], key = item && item.__key !== undefined ? item.__key : i;
          const sc = scope.child({ [b.as]: item });
          if (b.blocks[i] && b.keys[i] !== key) { b.blocks[i].remove(); b.blocks[i] = null; }
          if (!b.blocks[i]) {
            const before = (b.blocks.slice(i + 1).find(Boolean) || { nodes: [b.anchor] }).nodes[0] || b.anchor;
            b.blocks[i] = new Block(b.kids, b.anchor.parentNode, before, sc); b.keys[i] = key; made = true;
          } else b.blocks[i].update(sc);
        }
        for (let i = list.length; i < b.blocks.length; i++) if (b.blocks[i]) b.blocks[i].remove();
        b.blocks.length = list.length; b.keys.length = list.length;
        // keep DOM order: move any trailing blocks before the anchor
        if (made) for (const blk of b.blocks) for (const n of blk.nodes) b.anchor.parentNode.insertBefore(n, b.anchor);
        break;
      }
    }
  }
  update(scope) { for (const b of this.bindings) this.updateOne(b, scope); }
  remove() {
    for (const b of this.bindings) { if (b.kind === 'if' && b.block) { b.block.remove(); b.block = null; } if (b.kind === 'for') { b.blocks.forEach((x) => x && x.remove()); b.blocks = []; b.keys = []; } }
    for (const n of this.nodes) n.parentNode && n.parentNode.removeChild(n); this.nodes = []; }
}

export function mount(ComponentClass, templateEl, container, props) {
  const comp = new ComponentClass(props || {});
  const tplNodes = Array.from(templateEl.content.childNodes);
  let root = null, queued = false, cbs = [];
  const render = () => {
    queued = false;
    const scope = new Scope(comp.renderVals());
    if (!root) root = new Block(tplNodes, container, null, scope);
    else root.update(scope);
    const run = cbs; cbs = []; run.forEach((f) => f());
  };
  comp.__app = { schedule(cb) { if (cb) cbs.push(cb); if (!queued) { queued = true; requestAnimationFrame(render); } } };
  render();
  if (comp.componentDidMount) comp.componentDidMount();
  return comp;
}

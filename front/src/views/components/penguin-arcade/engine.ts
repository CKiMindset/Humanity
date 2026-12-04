import { advanceKonami, approach, canShoot, clamp, firstHit, landingAt, statsFor, type GameMode, type GameStats, type GameTheme, type Platform, type Point, type Rect } from './model'

export const DEFAULT_TARGETS = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,pre,img,svg,video,button,a,hr,[data-penguin-target]'
const HIDDEN = 'penguin-arcade-destroyed', VICE = 'penguin-arcade-vice'
const IGNORE = '[data-penguin-ignore], input, textarea, select, [contenteditable]:not([contenteditable="false"]), iframe, canvas, script, style, [hidden], [inert]'
const MOVE = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyQ','KeyZ','Space'])
interface Block extends Platform { el: Element; color: string }
interface Bullet extends Point { vx: number; vy: number; life: number }
interface Particle extends Bullet { size: number; color: string; max: number }
interface Player extends Point { vx: number; vy: number; grounded: boolean; jumps: number; facing: number; run: number; held: number }
interface Callbacks { stats: (s: GameStats) => void; theme: (t: GameTheme) => void; exit: () => void }
interface Options { target: HTMLElement; canvas: HTMLCanvasElement; mode: GameMode; selector: string; maxTargets: number; callbacks: Callbacks }
const emptyPlayer = (): Player => ({x: 0,y: 0,vx: 0,vy: 0,grounded: false,jumps: 0,facing: 1,run: 0,held: 0})

export class PenguinEngine {
  private ctx: CanvasRenderingContext2D
  private root: HTMLElement
  private canvas: HTMLCanvasElement
  private callbacks: Callbacks
  private selector: string
  private maxTargets: number
  private blocks: Block[] = []
  private hidden = new Set<Element>()
  private bullets: Bullet[] = []
  private particles: Particle[] = []
  private keys = new Set<string>()
  private p = emptyPlayer()
  private mouse: Point = {x: 0,y: 0}
  private mouseDown = false
  private aimSet = false
  private bounds: Rect = {x:0,y:0,w:1,h:1}
  private frameId = 0
  private running = false
  private lastTime = 0
  private lastMeasure = 0
  private cooldown = 0
  private konami = 0
  private konamiAt = 0
  private dpr = 1
  private width = 1
  private height = 1
  private initialScroll: Point
  private ownsTheme = false
  private previousFocus: HTMLElement | null
  private mode: GameMode
  private theme: GameTheme = 'classic'
  private paused = false
  private dirty = true
  private observer: MutationObserver | null = null
  private resizeObserver: ResizeObserver | null = null

  constructor(options: Options) {
    this.root = options.target; this.canvas = options.canvas; this.callbacks = options.callbacks
    this.selector = options.selector; this.maxTargets = Math.max(1, Math.min(5000, Math.floor(options.maxTargets) || 1500)); this.mode = options.mode
    // Validate before touching the DOM.
    this.root.querySelectorAll(this.selector)
    const ctx = this.canvas.getContext('2d'); if (!ctx) throw new Error('Canvas 2D indisponible.')
    this.ctx = ctx; this.initialScroll = {x:window.scrollX,y:window.scrollY}
    this.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  }
  start(): void {
    if (this.running) return
    this.running = true; this.resize(); this.measure(); this.spawn()
    window.addEventListener('keydown', this.keyDown, true); window.addEventListener('keyup', this.keyUp, true)
    window.addEventListener('blur', this.clearInput); document.addEventListener('visibilitychange', this.clearInput)
    window.addEventListener('resize', this.resize); window.addEventListener('pointerup', this.pointerUp)
    window.addEventListener('pointercancel', this.pointerUp)
    this.canvas.addEventListener('pointermove', this.pointerMove); this.canvas.addEventListener('pointerdown', this.pointerDown)
    this.canvas.addEventListener('contextmenu', this.contextMenu)
    this.observer = new MutationObserver(() => { this.dirty = true })
    this.observer.observe(this.root, {childList:true,subtree:true,attributes:true,characterData:true})
    if (typeof ResizeObserver !== 'undefined') { this.resizeObserver = new ResizeObserver(() => {this.dirty = true}); this.resizeObserver.observe(this.root) }
    this.canvas.focus({preventScroll:true}); this.frameId = requestAnimationFrame(this.frame)
  }
  setMode(mode: GameMode): void { this.mode = mode; this.bullets = []; this.mouseDown = false; this.cooldown = 0; this.clearInput() }
  setPaused(paused: boolean): void { this.paused = paused; this.clearInput(); this.lastTime = 0 }
  setTheme(theme: GameTheme): void {
    if (theme === this.theme) return
    this.theme = theme
    if (theme === 'vice-city' && !this.root.classList.contains(VICE)) { this.root.classList.add(VICE); this.ownsTheme = true }
    if (theme === 'classic' && this.ownsTheme) { this.root.classList.remove(VICE); this.ownsTheme = false }
    this.dirty = true; this.callbacks.theme(theme)
  }
  reset(): void { this.restore(); this.blocks = []; this.bullets = []; this.particles = []; this.clearInput(); this.cooldown = 0; this.measure(); this.spawn() }
  dispose(): void {
    this.running = false; cancelAnimationFrame(this.frameId)
    window.removeEventListener('keydown', this.keyDown, true); window.removeEventListener('keyup', this.keyUp, true)
    window.removeEventListener('blur', this.clearInput); document.removeEventListener('visibilitychange', this.clearInput)
    window.removeEventListener('resize', this.resize); window.removeEventListener('pointerup', this.pointerUp); window.removeEventListener('pointercancel', this.pointerUp)
    this.canvas.removeEventListener('pointermove', this.pointerMove); this.canvas.removeEventListener('pointerdown', this.pointerDown); this.canvas.removeEventListener('contextmenu', this.contextMenu)
    this.observer?.disconnect(); this.resizeObserver?.disconnect(); this.restore()
    if (this.ownsTheme) this.root.classList.remove(VICE)
    this.ctx.clearRect(0,0,this.width,this.height); this.clearInput()
    window.scrollTo({left:this.initialScroll.x,top:this.initialScroll.y,behavior:'instant'})
    if (this.previousFocus?.isConnected) this.previousFocus.focus({preventScroll:true})
  }
  private restore(): void { for (const el of this.hidden) el.classList.remove(HIDDEN); this.hidden.clear() }
  private clearInput = (): void => { this.keys.clear(); this.mouseDown = false; this.p.held = 0 }
  private contextMenu = (e: MouseEvent): void => {e.preventDefault()}
  private pointerMove = (e: PointerEvent): void => { this.mouse = {x:e.clientX,y:e.clientY}; this.aimSet = true }
  private pointerDown = (e: PointerEvent): void => {
    if (e.button !== 0 || !canShoot(this.mode,this.paused)) return
    e.preventDefault(); this.canvas.focus({preventScroll:true}); this.pointerMove(e); this.mouseDown = true
    if (this.cooldown <= 0) this.fire()
  }
  private pointerUp = (): void => { this.mouseDown = false }
  private keyDown = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
    if (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) return
    if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); this.callbacks.exit(); return }
    // AZERTY: use logical letters; arrows and space remain layout-independent.
    const key = e.key.length === 1 && /^[a-z]$/i.test(e.key) ? `Key${e.key.toUpperCase()}` : e.code
    if (!e.repeat) {
      if (performance.now() - this.konamiAt > 5000) this.konami = 0
      this.konamiAt = performance.now()
      const k = advanceKonami(this.konami,key); this.konami = k.progress
      if (k.unlocked) { this.setTheme(this.theme === 'classic' ? 'vice-city' : 'classic'); this.clearInput(); e.preventDefault(); e.stopPropagation(); return }
    }
    if (this.paused || !MOVE.has(key) || (e.target instanceof Element && e.target.closest('button') && key === 'Space')) return
    e.preventDefault(); e.stopPropagation()
    if (!e.repeat && !this.keys.has(key) && ['ArrowUp','KeyW','KeyZ','Space'].includes(key)) this.jump()
    this.keys.add(key)
  }
  private keyUp = (e: KeyboardEvent): void => {
    const key = e.key.length === 1 && /^[a-z]$/i.test(e.key) ? `Key${e.key.toUpperCase()}` : e.code
    this.keys.delete(key)
    if (!this.down('ArrowUp','KeyW','KeyZ','Space')) this.p.held = 0
  }
  private down(...keys: string[]): boolean { return keys.some(k => this.keys.has(k)) }
  private resize = (): void => {
    this.width = window.innerWidth; this.height = window.innerHeight; this.dpr = Math.min(window.devicePixelRatio || 1,2)
    this.canvas.width = Math.round(this.width*this.dpr); this.canvas.height = Math.round(this.height*this.dpr)
    this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0); this.dirty = true
  }
  private measure(): void {
    const r = this.root.getBoundingClientRect()
    this.bounds = {x:r.left+window.scrollX,y:r.top+window.scrollY,w:Math.max(1,r.width),h:Math.max(1,r.height)}
    // The bottom is a permanent safety platform. No real nodes are deleted or wrapped.
    const candidates = Array.from(this.root.querySelectorAll(this.selector)).filter(el => !el.closest(IGNORE) && !el.closest('[data-penguin-overlay]') && !el.parentElement?.closest('svg'))
    const eligible = new Set<Element>()
    for (const el of candidates) {
      const r = el.getBoundingClientRect(), style = getComputedStyle(el)
      if (r.width < 5 || r.height < 5 || style.display === 'none' || (style.visibility === 'hidden' && !this.hidden.has(el)) || style.opacity === '0') continue
      if (el.classList.contains(HIDDEN) && !this.hidden.has(el)) continue
      if (this.hidden.has(el) && !el.classList.contains(HIDDEN)) el.classList.add(HIDDEN)
      eligible.add(el)
    }
    // Use the innermost matching block, avoiding duplicate parent/child hitboxes.
    const parents = new Set<Element>()
    for (const el of eligible) { let parent = el.parentElement; while (parent && parent !== this.root) { if (eligible.has(parent)) parents.add(parent); parent = parent.parentElement } }
    const next: Block[] = []
    for (const el of eligible) {
      if (parents.has(el)) continue
      if (next.length >= this.maxTargets) break
      const r = el.getBoundingClientRect(), css = getComputedStyle(el)
      next.push({el,x:r.left+window.scrollX,y:r.top+window.scrollY,w:r.width,h:r.height,alive:!this.hidden.has(el),color:css.color || '#74d8ff'})
    }
    // If Vue removes a destroyed node, clean our marker before forgetting it.
    for (const el of this.hidden) if (!this.root.contains(el)) { el.classList.remove(HIDDEN); this.hidden.delete(el) }
    const before = statsFor(this.blocks), after = statsFor(next)
    this.blocks = next; this.dirty = false
    if (before.total !== after.total || before.destroyed !== after.destroyed) this.callbacks.stats(after)
  }
  private floor(): number { return this.bounds.y + this.bounds.h }
  private spawn(): void {
    const left = this.bounds.x + 18, right = Math.max(left,this.bounds.x+this.bounds.w-18)
    const x = clamp(window.scrollX+this.width*0.25,left,right)
    const start = clamp(window.scrollY+Math.min(140,this.height*0.24),this.bounds.y+Math.min(44,this.bounds.h),this.floor())
    const y = landingAt(this.blocks,x,start,this.floor(),this.floor(),false) ?? this.floor()
    this.p = {...emptyPlayer(),x,y,grounded:true}; this.aimSet = false
    this.callbacks.stats(statsFor(this.blocks)); this.follow()
  }
  private jump(): void {
    if (this.p.grounded || this.p.jumps < 2) { this.p.vy = this.p.grounded ? -555 : -485; this.p.jumps = this.p.grounded ? 1 : this.p.jumps+1; this.p.grounded = false; this.p.held = 0 }
  }
  private update(dt: number): void {
    const p = this.p, direction = Number(this.down('ArrowRight','KeyD'))-Number(this.down('ArrowLeft','KeyA','KeyQ'))
    const dropping = this.down('ArrowDown','KeyS')
    p.vx = approach(p.vx,direction*265,dt*(p.grounded?2400:1400)); if (direction) p.facing = direction
    if (p.grounded && p.y < this.floor()-1 && (dropping || landingAt(this.blocks,p.x,p.y-2,p.y+2,this.floor(),false) === null)) { p.grounded = false; p.jumps = 1; if (dropping) p.y+=3 }
    if (this.down('ArrowUp','KeyW','KeyZ','Space') && !p.grounded) { p.held += dt; if (p.held > .22) { p.vy = Math.max(-390,p.vy-2700*dt); if (Math.random()<.55) this.particles.push({x:p.x,y:p.y-5,vx:(Math.random()-.5)*60,vy:160,life:.25,max:.25,size:4,color:'#68dcff'}) } }
    p.x = clamp(p.x+p.vx*dt,this.bounds.x+Math.min(14,this.bounds.w/2),this.bounds.x+Math.max(this.bounds.w-14,this.bounds.w/2))
    const previous = p.y
    if (!p.grounded) { p.vy = Math.min(1100,p.vy+1550*dt); p.y += p.vy*dt; const ceiling = Math.min(this.floor(),this.bounds.y+40); if (p.y < ceiling) {p.y=ceiling;p.vy=Math.max(0,p.vy)} }
    if (p.vy >= 0) { const land = landingAt(this.blocks,p.x,previous,p.y,this.floor(),dropping); if (land !== null) {p.y=land;p.grounded=true;p.vy=0;p.jumps=0} }
    if (p.y > this.floor()) {p.y=this.floor();p.vy=0;p.grounded=true;p.jumps=0}
    p.run += Math.abs(p.vx)*dt*.045
    this.cooldown = Math.max(0,this.cooldown-dt)
    if (this.mouseDown && this.cooldown === 0 && canShoot(this.mode,this.paused)) this.fire()
    for (const b of this.bullets) {
      if (b.life <= 0) continue
      const end = {x:b.x+b.vx*dt,y:b.y+b.vy*dt}, hit = firstHit(b,end,this.blocks)
      if (hit && this.mode === 'combat') { const x=b.x+(end.x-b.x)*hit.t,y=b.y+(end.y-b.y)*hit.t; this.destroy(hit.target,x,y); b.life=0 }
      else {b.x=end.x;b.y=end.y;b.life-=dt}
    }
    this.bullets = this.bullets.filter(b => b.life>0)
    for (const q of this.particles) {q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=430*dt;q.life-=dt}
    this.particles = this.particles.filter(q => q.life>0).slice(-600)
    this.follow()
  }
  private fire(): void {
    if (!canShoot(this.mode,this.paused) || !this.aimSet) return
    const p = this.p, target = {x:this.mouse.x+window.scrollX,y:this.mouse.y+window.scrollY}
    const a = Math.atan2(target.y-(p.y-21),target.x-p.x); p.facing = Math.cos(a)>=0?1:-1
    const dx=Math.cos(a),dy=Math.sin(a); this.cooldown=.18
    // Start just outside the character, not inside the platform below its feet.
    this.bullets.push({x:p.x+dx*18,y:p.y-21+dy*18,vx:dx*1250,vy:dy*1250,life:1.15})
    for(let i=0;i<5;i++) this.particles.push({x:p.x+dx*20,y:p.y-21+dy*20,vx:dx*90+(Math.random()-.5)*150,vy:dy*90+(Math.random()-.5)*150,life:.15,max:.15,size:3,color:'#ffdb75'})
  }
  private destroy(block: Block,x: number,y: number): void {
    if (this.mode !== 'combat' || !block.alive || !this.root.contains(block.el)) return
    block.alive=false; block.el.classList.add(HIDDEN); this.hidden.add(block.el)
    for(let i=0;i<24;i++) {const life=.35+Math.random()*.55;this.particles.push({x:clamp(x+(Math.random()-.5)*Math.min(block.w,110),block.x,block.x+block.w),y:clamp(y+(Math.random()-.5)*Math.min(block.h,55),block.y,block.y+block.h),vx:(Math.random()-.5)*480,vy:-40-Math.random()*260,size:3+Math.random()*7,life,max:life,color:i%3===0?'#ff9b50':block.color})}
    this.callbacks.stats(statsFor(this.blocks))
  }
  private follow(): void {
    const p = this.p, top=window.scrollY, left=window.scrollX
    let y=top,x=left
    if (p.y-top>this.height*.78) y=p.y-this.height*.78
    if (p.y-top<this.height*.24) y=p.y-this.height*.24
    if (p.x-left>this.width*.88) x=p.x-this.width*.88
    if (p.x-left<this.width*.12) x=p.x-this.width*.12
    if (Math.abs(y-top)>2 || Math.abs(x-left)>2) window.scrollTo({top:Math.max(0,y),left:Math.max(0,x),behavior:'instant'})
  }
  private frame = (time: number): void => {
    if (!this.running) return
    if (!this.root.isConnected) { this.callbacks.exit(); return }
    const dt = this.lastTime ? Math.min(.035,(time-this.lastTime)/1000) : 0; this.lastTime=time
    if (this.dirty || time-this.lastMeasure>350) {this.measure();this.lastMeasure=time}
    if (!this.paused) this.update(dt)
    this.render(); this.frameId=requestAnimationFrame(this.frame)
  }
  private render(): void {
    const g=this.ctx, sx=window.scrollX, sy=window.scrollY, p=this.p
    g.clearRect(0,0,this.width,this.height); g.save(); g.translate(-sx,-sy)
    for(const q of this.particles) {g.globalAlpha=clamp(q.life/q.max,0,1);g.fillStyle=q.color;g.fillRect(Math.round(q.x),Math.round(q.y),q.size,q.size)}
    g.globalAlpha=1
    for(const b of this.bullets) {g.strokeStyle=this.theme==='vice-city'?'#ff65b5':'#ffd05a';g.lineWidth=3;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-b.vx*.012,b.y-b.vy*.012);g.stroke()}
    this.drawPenguin(g,p);g.restore()
    if (canShoot(this.mode,this.paused)&&this.aimSet) {g.strokeStyle=this.theme==='vice-city'?'#ff42ab':'#243b53';g.lineWidth=2;const {x,y}=this.mouse;g.beginPath();g.arc(x,y,9,0,Math.PI*2);g.moveTo(x-15,y);g.lineTo(x-5,y);g.moveTo(x+5,y);g.lineTo(x+15,y);g.moveTo(x,y-15);g.lineTo(x,y-5);g.moveTo(x,y+5);g.lineTo(x,y+15);g.stroke()}
  }
  private drawPenguin(g: CanvasRenderingContext2D,p: Player): void {
    g.save();g.translate(Math.round(p.x),Math.round(p.y));g.scale(p.facing,1)
    // Original hand-drawn pixel sprite, no external artwork.
    const pixels = ['....KKKKKK....','...KKKKKKKK...','..KKKKKKKKKK..','..KKWWKKWWKK..','..KKWKKKWKKK..','..KKKKOOOOKK..','..KKKWWWWKKK..','.KKKWWWWWWKKK.','KKKWWWWWWWWKKK','KKKWWWWWWWWKKK','KK.KWWWWWWK.KK','...KWWWWWWK...','...KKWWWWKK...','....KKKKKK....']
    const palette:Record<string,string>={K:'#172433',W:'#f5fbff',O:'#ffb33f'}
    const step=p.grounded&&Math.abs(p.vx)>10?Math.round(Math.sin(p.run)*2):0
    g.fillStyle='rgba(12,21,35,.23)';g.beginPath();g.ellipse(0,1,16,3,0,0,Math.PI*2);g.fill()
    for(let y=0;y<pixels.length;y++)for(let x=0;x<pixels[y].length;x++){const c=palette[pixels[y][x]];if(c){g.fillStyle=c;g.fillRect(x*2.7-18.9,y*2.7-41,2.8,2.8)}}
    g.fillStyle='#ffae37';g.fillRect(-12+step,-5,11,5);g.fillRect(2-step,-5,12,5)
    if(this.mode==='combat') {g.restore();g.save();g.translate(p.x,p.y-21);const a=this.aimSet?Math.atan2(this.mouse.y+window.scrollY-(p.y-21),this.mouse.x+window.scrollX-p.x):(p.facing===1?0:Math.PI);g.rotate(a);g.fillStyle='#122035';g.fillRect(7,-5,24,10);g.fillStyle=this.theme==='vice-city'?'#ff5db9':'#62d4e5';g.fillRect(9,-3,19,4);g.fillStyle='#637b94';g.fillRect(28,-3,6,6);g.fillStyle='#122035';g.fillRect(11,4,5,6)}
    g.restore()
  }
}

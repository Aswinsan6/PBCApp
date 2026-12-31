import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, HostListener, signal, computed, effect } from '@angular/core';
import { warmUpApi } from '../core/warmup';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Title, Meta, DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthService } from '../core/auth.service';
import { SITE } from './site-content';

@Component({
  selector: 'app-website',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
  <div class="pbcsite" [style.--jersey]="'url(assets/images/jerseypbc.jpeg)'">

    <!-- ═════════ NAVBAR ═════════ -->
    <header class="nav" [class.scrolled]="scrolled()">
      <div class="wrap nav-in">
        <a class="brand" href="#top" (click)="go($event,'top')">
          <img src="assets/images/Logopbc-sm.jpg" alt="PBC logo" class="brand-logo">
          <span><b>POLLACHI</b><small>BASKETBALL CLUB</small></span>
        </a>

        <div class="scrim" [class.show]="menu()" (click)="menu.set(false)"></div>
        <nav class="links" [class.open]="menu()" aria-label="Main menu">
          <div class="drawer-head"><span>MENU</span></div>
          @for (l of navLinks; track l.id) {
            <a [href]="'#'+l.id" [class.active]="active()===l.id" (click)="go($event,l.id)">{{l.label}}</a>
          }
          <a class="btn btn-portal" [routerLink]="auth.isLoggedIn() ? '/dashboard' : '/login'" (click)="menu.set(false)">
            <span class="mi">sports_basketball</span> {{ auth.isLoggedIn() ? 'Open Portal' : 'Portal' }}
          </a>
        </nav>

        <button class="burger" aria-label="Menu" (click)="menu.set(!menu())">
          <span class="mi">{{ menu() ? 'close' : 'menu' }}</span>
        </button>
      </div>
    </header>

    <main id="top">

    <!-- ═════════ HERO CAROUSEL ═════════ -->
    <section class="hero" (mouseenter)="paused=true" (mouseleave)="paused=false"
             (touchstart)="touchX=$event.touches[0].clientX" (touchend)="swipe($event)">
      @for (s of slides; track $index) {
        <article class="slide" [class.on]="i()===$index" [attr.aria-hidden]="i()!==$index">
          <div class="slide-bg" [class.photo]="s.bg" [style.--bg]="s.bg ? 'url(' + s.bg + ')' : null"></div>
          <div class="wrap slide-in">
            <div class="slide-copy">
              <span class="eyebrow">{{s.eyebrow}}</span>
              <h1 class="hero-title">{{s.title}}</h1>
              <p>{{s.text}}</p>
              <div class="cta-row">
                <a class="btn btn-fire" [routerLink]="s.cta.link.startsWith('/') ? s.cta.link : null"
                   [href]="s.cta.link.startsWith('/') ? null : s.cta.link"
                   (click)="!s.cta.link.startsWith('/') && go($event, s.cta.link.slice(1))">{{s.cta.label}} <span class="mi">arrow_forward</span></a>
                <a class="btn btn-ghost" [href]="s.cta2.link" (click)="go($event, s.cta2.link.slice(1))">{{s.cta2.label}}</a>
              </div>
            </div>
            <div class="slide-art" aria-hidden="true" [class.none]="s.bg">
              @switch (s.art) {
                @case ('logo') { <div class="logo-orb"><img src="assets/images/Logopbc-sm.jpg" alt=""></div> }
                @case ('jersey') { <div class="jersey-crop float"></div> }
                @case ('court') {
                  <svg viewBox="0 0 300 300" class="court">
                    <rect x="10" y="10" width="280" height="280" rx="14"/><line x1="10" y1="150" x2="290" y2="150"/>
                    <circle cx="150" cy="150" r="38"/><path d="M60 10v70h180V10"/><circle cx="150" cy="80" r="30"/>
                    <path d="M60 290v-70h180v70"/><circle cx="150" cy="220" r="30"/><path d="M45 10c0 120 210 120 210 0" transform="translate(0 5)"/>
                  </svg>
                }
                @default { <ng-container *ngTemplateOutlet="ball"></ng-container> }
              }
            </div>
          </div>
        </article>
      }
      <button class="arrow left" aria-label="Previous slide" (click)="prev()"><span class="mi">chevron_left</span></button>
      <button class="arrow right" aria-label="Next slide" (click)="next()"><span class="mi">chevron_right</span></button>
      <div class="dots">
        @for (s of slides; track $index) { <button [class.on]="i()===$index" [attr.aria-label]="'Slide '+($index+1)" (click)="goTo($index)"></button> }
      </div>
      <a class="scroll-hint" href="#about" (click)="go($event,'about')"><span class="mi">keyboard_double_arrow_down</span></a>
    </section>

    <!-- ═════════ TICKER ═════════ -->
    <div class="ticker" aria-hidden="true">
      <div class="ticker-track">
        @for (n of [1,2,3,4]; track n) { <span>PLAY</span><i class="mi">sports_basketball</i><span>UNITE</span><i class="mi">sports_basketball</i><span>RISE</span><i class="mi">sports_basketball</i><span>POLLACHI BASKETBALL CLUB</span><i class="mi">sports_basketball</i> }
      </div>
    </div>

    <!-- ═════════ ABOUT ═════════ -->
    <section id="about" class="section">
      <div class="wrap about-grid">
        <div class="reveal about-art">
          <div class="jersey-crop"></div>
          <div class="badge-float"><img src="assets/images/Logopbc-sm.jpg" alt="PBC badge"></div>
        </div>
        <div class="reveal">
          <span class="kicker">About the club</span>
          <h2 class="h2">{{about.heading}}</h2>
          @for (p of about.paragraphs; track p) { <p class="lead">{{p}}</p> }
          <ul class="ticks">
            @for (pt of about.points; track pt) { <li><span class="mi">check_circle</span>{{pt}}</li> }
          </ul>
          <a class="btn btn-fire" routerLink="/register">Become a member <span class="mi">arrow_forward</span></a>
        </div>
      </div>
    </section>

    <!-- ═════════ HIGHLIGHT ═════════ -->
    <section id="highlights" class="section hl">
      <div class="wrap hl-grid">
        <div class="hl-photos reveal">
          <button class="hl-p p1" (click)="open(hl.photos[0].src)"><img [src]="thumbOf(hl.photos[0].src)" [alt]="hl.photos[0].alt" loading="lazy"></button>
          <button class="hl-p p2" (click)="open(hl.photos[1].src)"><img [src]="thumbOf(hl.photos[1].src)" [alt]="hl.photos[1].alt" loading="lazy"></button>
          <button class="hl-p p3" (click)="open(hl.photos[2].src)"><img [src]="thumbOf(hl.photos[2].src)" [alt]="hl.photos[2].alt" loading="lazy"></button>
          <div class="hl-stamp"><span class="mi">emoji_events</span><b>2nd</b><small>PRIZE</small></div>
        </div>
        <div class="reveal">
          <span class="kicker">{{hl.kicker}}</span>
          <h2 class="h2">{{hl.title}}</h2>
          <p class="lead">{{hl.text}}</p>
          <div class="badges">
            @for (b of hl.badges; track b.label) { <span><i class="mi">{{b.icon}}</i>{{b.label}}</span> }
          </div>
          <a class="btn btn-fire" href="#gallery" (click)="go($event,'gallery')">See the photos <span class="mi">arrow_forward</span></a>
        </div>
      </div>
    </section>

    <!-- ═════════ PODIUM FINISHES ═════════ -->
    <section class="podium">
      <div class="wrap">
        <div class="head reveal"><span class="kicker">On the podium</span><h2 class="h2">Recent results</h2></div>
        <div class="results">
          @for (r of results; track r.title) {
            <article class="result reveal">
              <button class="r-photo" (click)="open(r.full)" [attr.aria-label]="'View photo: '+r.title"><img [src]="r.photo" [alt]="r.title" loading="lazy"><span class="medal"><b>{{r.place}}</b><small>PRIZE</small></span></button>
              <div class="r-body"><h3>{{r.title}}</h3><p>{{r.sub}}</p><span class="r-prize"><i class="mi">emoji_events</i>{{r.prize}}</span></div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- ═════════ FACTS ═════════ -->
    <section class="facts" #facts>
      <div class="wrap facts-grid">
        @for (f of facts_; track f.label; let idx = $index) {
          <div class="fact reveal">
            <div class="num">{{ counts()[idx] }}<small>{{f.suffix}}</small></div>
            <div class="lbl">{{f.label}}</div>
          </div>
        }
      </div>
    </section>

    <!-- ═════════ PROGRAMS ═════════ -->
    <section id="programs" class="section dark">
      <div class="wrap">
        <div class="head reveal"><span class="kicker">What we do</span><h2 class="h2">Programs built for players</h2>
          <p class="lead">Everything you need to grow your game — in one club.</p></div>
        <div class="cards">
          @for (p of programs; track p.title; let k = $index) {
            <div class="card reveal" [style.transition-delay.ms]="k*70">
              <div class="ico"><span class="mi">{{p.icon}}</span></div>
              <h3>{{p.title}}</h3><p>{{p.text}}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ═════════ VALUES ═════════ -->
    <section class="values">
      <div class="wrap values-grid">
        @for (v of values; track v.word) {
          <div class="value reveal"><div class="word">{{v.word}}</div><p>{{v.text}}</p></div>
        }
      </div>
    </section>

    <!-- ═════════ KITS ═════════ -->
    <section id="kits" class="section dark kits">
      <div class="wrap">
        <div class="head reveal"><span class="kicker">The kit</span><h2 class="h2">Wear the PBC colours</h2>
          <p class="lead">Three looks, one identity. Pick a kit to see it up close.</p></div>
        <div class="kit-tabs reveal">
          @for (k of kits; track k.name; let n = $index) {
            <button [class.on]="kit()===n" (click)="kit.set(n)"><b>{{k.tag}}</b><span>{{k.name}}</span></button>
          }
        </div>
        <div class="kit-stage reveal">
          <div class="kit-view">
            @if (kits[kit()].img) { <img [src]="kits[kit()].img" [alt]="kits[kit()].name + ' — Pollachi Basketball Club'"> }
            @else { <div class="kit-red" role="img" aria-label="Crimson home jersey — Pollachi Basketball Club"></div> }
          </div>
          <div class="kit-info">
            <span class="kicker">{{kits[kit()].tag}} kit</span>
            <h3>{{kits[kit()].name}}</h3>
            <p>{{kits[kit()].text}}</p>
            <div class="kit-sponsor"><span class="mi">handshake</span><div><small>Kit partner</small><b>{{kits[kit()].sponsor}}</b></div></div>
            <div class="cta-row"><a class="btn btn-fire" routerLink="/register">Join the Club <span class="mi">arrow_forward</span></a></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═════════ TEAM ═════════ -->
    <section id="team" class="section">
      <div class="wrap">
        <div class="head reveal"><span class="kicker">The people</span><h2 class="h2">Meet the PBC family</h2></div>
        <div class="team">
          @for (m of team; track m.name; let k = $index) {
            <div class="member reveal" [style.transition-delay.ms]="k*70">
              <div class="avatar"><span class="mi">person</span></div>
              <h3>{{m.name}}</h3><div class="role">{{m.role}}</div><p>{{m.note}}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ═════════ GALLERY ═════════ -->
    <section id="gallery" class="section gallery-sec">
      <div class="wrap">
        <div class="head reveal"><span class="kicker">Gallery</span><h2 class="h2">Life at PBC</h2>
          <p class="lead">Moments from the court, the crowd and the club.</p></div>
        <div class="gal">
          @for (g of photos; track g.src; let k = $index) {
            <button class="tile photo reveal" [class.contain]="g.fit==='contain'" (click)="lightbox.set(k)" [attr.aria-label]="'View '+g.alt"><img [src]="g.thumb || g.src" [alt]="g.alt" loading="lazy"></button>
          }
          @for (t of fillers(); track $index) {
            <a class="tile ph reveal" [class]="'ph'+($index%4)" [routerLink]="t.link==='join' ? '/register' : null" [href]="t.link==='wa' ? wa(c.whatsapp) : null" [attr.target]="t.link==='wa' ? '_blank' : null" rel="noopener">
              <span class="mi">{{t.icon}}</span>@if (t.label) { <b>{{t.label}}</b> }
            </a>
          }
        </div>

        @if (ups().length) {
          <div class="more-head reveal">
            <h3>More from the club</h3>
            <div class="chips">
              <button [class.on]="upFilter() === null" (click)="setUpFilter(null)">All <small>{{ups().length}}</small></button>
              @for (t of upTournaments(); track t.id) { <button [class.on]="upFilter() === t.id" (click)="setUpFilter(t.id)">{{t.name}}</button> }
            </div>
          </div>
          <div class="up-grid">
            @for (u of upShown(); track u.id; let k = $index) {
              <button class="up-tile" (click)="upLb.set(k)" [attr.aria-label]="'View photo ' + (u.caption || '')">
                <img [src]="upUrl(u.id)" [alt]="u.caption || 'PBC photo'" loading="lazy" decoding="async">
                @if (u.caption || u.tournamentName) { <span>{{u.caption || u.tournamentName}}</span> }
              </button>
            }
          </div>
          @if (upShown().length < upFiltered().length) {
            <div style="text-align:center;margin-top:22px">
              <button class="btn btn-fire" (click)="upCount.set(upCount() + 12)">Load more photos <span class="mi">expand_more</span></button>
              <div class="up-count">Showing {{upShown().length}} of {{upFiltered().length}}</div>
            </div>
          }
        }
      </div>
    </section>

    @if (upLb() !== null && upShown()[upLb()!]; as cur) {
      <div class="lightbox up-lb" (click)="upLb.set(null)">
        <img [src]="upUrl(cur.id)" [alt]="cur.caption || ''" (click)="$event.stopPropagation()">
        <div class="up-cap" (click)="$event.stopPropagation()">@if (cur.caption) { <b>{{cur.caption}}</b> } <small>{{upLb()! + 1}} / {{upShown().length}}</small></div>
        <button class="lb-close" aria-label="Close"><span class="mi">close</span></button>
        <button class="lb-nav l" aria-label="Previous" (click)="upStep(-1); $event.stopPropagation()"><span class="mi">chevron_left</span></button>
        <button class="lb-nav r" aria-label="Next" (click)="upStep(1); $event.stopPropagation()"><span class="mi">chevron_right</span></button>
      </div>
    }

    @if (lightbox() !== null) {
      <div class="lightbox" (click)="lightbox.set(null)">
        <img [src]="photos[lightbox()!].src" [alt]="photos[lightbox()!].alt">
        <button class="lb-close" aria-label="Close"><span class="mi">close</span></button>
      </div>
    }

    <!-- ═════════ SPONSORS ═════════ -->
    <section id="sponsors" class="section dark">
      <div class="wrap">
        <div class="head reveal"><span class="kicker">Partners</span><h2 class="h2">Proudly supported by</h2></div>
        <div class="sponsors reveal">
          @for (s of sponsors; track s.name) {
            <div class="sponsor"><span class="mi">handshake</span><b>{{s.name}}</b><small>{{s.role}}</small></div>
          }
          <a class="sponsor become" href="#contact" (click)="go($event,'contact')"><span class="mi">add_circle</span><b>Your brand here</b><small>Become a sponsor</small></a>
        </div>
      </div>
    </section>

    <!-- ═════════ JOIN BANNER ═════════ -->
    <section class="join">
      <div class="wrap join-in reveal">
        <div><h2>Ready to lace up?</h2><p>Create your free account and become part of Pollachi's basketball family.</p></div>
        <div class="cta-row">
          <a class="btn btn-white" routerLink="/register">Join the Club</a>
          <a class="btn btn-ghost" routerLink="/login">Member Login</a>
        </div>
      </div>
    </section>

    <!-- ═════════ FAQ ═════════ -->
    <section id="faq" class="section">
      <div class="wrap narrow">
        <div class="head reveal"><span class="kicker">FAQ</span><h2 class="h2">Good to know</h2></div>
        @for (f of faqs; track f.q; let k = $index) {
          <div class="faq reveal" [class.open]="faqOpen()===k">
            <button (click)="faqOpen.set(faqOpen()===k ? -1 : k)"><span>{{f.q}}</span><span class="mi">{{faqOpen()===k ? 'remove' : 'add'}}</span></button>
            <div class="ans"><p>{{f.a}}</p></div>
          </div>
        }
      </div>
    </section>

    <!-- ═════════ CONTACT ═════════ -->
    <section id="contact" class="section contact-sec">
      <div class="wrap contact-grid">
        <div class="reveal">
          <span class="kicker">Get in touch</span>
          <h2 class="h2">Come play with us</h2>
          <p class="lead">Questions about joining, training or sponsorship? Reach out — we'd love to hear from you.</p>
          <ul class="info">
            <li><span class="mi">location_on</span><div><b>Find us</b>{{c.address}}</div></li>
            @if (c.phones.length) {
              <li><span class="mi">call</span><div><b>Call us</b>
                @for (p of c.phones; track p.number) {
                  <span class="phone-row"><a class="phone" [href]="'tel:+91'+p.number">{{p.label}}: +91 {{p.number}}</a>
                  <a class="wa-mini" [href]="wa(p.number)" target="_blank" rel="noopener" aria-label="WhatsApp {{p.number}}" title="Chat on WhatsApp">WhatsApp</a></span>
                }
              </div></li>
            }
            @if (c.email) { <li><span class="mi">mail</span><div><b>Email</b><a [href]="'mailto:'+c.email">{{c.email}}</a></div></li> }
          </ul>
          <div class="socials">
            @if (c.instagram) { <a [href]="c.instagram" target="_blank" rel="noopener" aria-label="Instagram">IG</a> }
            @if (c.facebook) { <a [href]="c.facebook" target="_blank" rel="noopener" aria-label="Facebook">FB</a> }
            @if (c.youtube) { <a [href]="c.youtube" target="_blank" rel="noopener" aria-label="YouTube">YT</a> }
          </div>
          <a class="btn btn-fire" routerLink="/register">Join online <span class="mi">arrow_forward</span></a>
        </div>
        <div class="map reveal">
          <iframe [src]="mapUrl" title="Pollachi map" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div>
      </div>
    </section>

    </main>

    <!-- ═════════ FOOTER ═════════ -->
    <footer class="foot">
      <div class="wrap foot-in">
        <div class="foot-brand">
          <img src="assets/images/Logopbc-sm.jpg" alt="PBC" class="brand-logo">
          <div><b>Pollachi Basketball Club</b><small>{{site.tagline}}</small></div>
        </div>
        <nav class="foot-links">
          @for (l of navLinks; track l.id) { <a [href]="'#'+l.id" (click)="go($event,l.id)">{{l.label}}</a> }
          <a routerLink="/login">Portal</a>
        </nav>
        <div class="copy">© {{year}} Pollachi Basketball Club. All rights reserved.</div>
      </div>
    </footer>

    @if (c.whatsapp) {
      <a class="wa-fab" [href]="wa(c.whatsapp)" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" title="Chat with us on WhatsApp">
        <span class="mi" style="font-size:28px">chat</span>
        <span>Chat with us</span>
      </a>
    }

    <button class="to-top" [class.show]="scrolled()" aria-label="Back to top" (click)="go($event,'top')"><span class="mi">keyboard_arrow_up</span></button>

    <!-- shared basketball artwork -->
    <ng-template #ball>
      <svg viewBox="0 0 200 200" class="ball spin">
        <defs><radialGradient id="bg" cx="35%" cy="30%"><stop offset="0" stop-color="#ff9a3c"/><stop offset="1" stop-color="#c2410c"/></radialGradient></defs>
        <circle cx="100" cy="100" r="92" fill="url(#bg)" stroke="#2b0d05" stroke-width="4"/>
        <g fill="none" stroke="#2b0d05" stroke-width="4">
          <path d="M100 8v184M8 100h184"/><path d="M26 34c44 30 44 102 0 132"/><path d="M174 34c-44 30-44 102 0 132"/>
        </g>
      </svg>
    </ng-template>
  </div>
  `
})
export class WebsiteComponent implements OnInit, AfterViewInit, OnDestroy {
  site = SITE; c = SITE.contact; about = SITE.about; slides = SITE.slides; programs = SITE.programs;
  values = SITE.values; team = SITE.team; sponsors = SITE.sponsors; faqs = SITE.faqs; facts_ = SITE.facts;
  // photos uploaded from the portal gallery (public feed)
  ups = signal<any[]>([]); upFilter = signal<number | null>(null); upCount = signal(12); upLb = signal<number | null>(null);
  upFiltered = computed(() => this.ups().filter(u => this.upFilter() === null || u.tournamentId === this.upFilter()));
  upShown = computed(() => this.upFiltered().slice(0, this.upCount()));
  upTournaments = computed(() => {
    const m = new Map<number, string>();
    this.ups().forEach(u => { if (u.tournamentId != null) m.set(u.tournamentId, u.tournamentName); });
    return [...m].map(([id, name]) => ({ id, name }));
  });
  upUrl(id: number) { return `${environment.apiUrl}/public/gallery/${id}/file`; }
  setUpFilter(id: number | null) { this.upFilter.set(id); this.upCount.set(12); }
  upStep(d: number) { const n = this.upShown().length; if (n) this.upLb.set((this.upLb()! + d + n) % n); }
  photos = SITE.gallery; kits = SITE.kits; kit = signal(0);
  hl = SITE.highlight; results = SITE.results;
  placeholders = [
    { icon: 'groups', label: 'Join the squad', link: 'join' }, { icon: 'photo_camera', label: 'Share your photos', link: 'wa' },
    { icon: 'sports_basketball', label: '', link: '' }, { icon: 'emoji_events', label: '', link: '' }
  ];
  year = new Date().getFullYear();

  navLinks = [
    { id: 'about', label: 'About' }, { id: 'programs', label: 'Programs' }, { id: 'kits', label: 'Kits' }, { id: 'team', label: 'Team' },
    { id: 'gallery', label: 'Gallery' }, { id: 'sponsors', label: 'Sponsors' }, { id: 'contact', label: 'Contact' }
  ];

  i = signal(0); menu = signal(false); scrolled = signal(false); active = signal('');
  faqOpen = signal(0); lightbox = signal<number | null>(null);
  counts = signal<number[]>(SITE.facts.map(() => 0));
  paused = false; touchX = 0;
  mapUrl: SafeResourceUrl;

  private timer?: any; private io?: IntersectionObserver; private counted = false;

  constructor(public auth: AuthService, private el: ElementRef<HTMLElement>,
              private title: Title, private meta: Meta, san: DomSanitizer, private http: HttpClient) {
    warmUpApi();
    // lock page scroll while the mobile menu is open
    effect(() => { document.body.style.overflow = this.menu() ? 'hidden' : ''; });
    this.mapUrl = san.bypassSecurityTrustResourceUrl(
      `https://www.google.com/maps?q=${encodeURIComponent(SITE.contact.mapQuery)}&output=embed`);
  }

  ngOnInit() {
    this.http.get<any>(`${environment.apiUrl}/public/gallery`).subscribe({
      next: r => this.ups.set(r?.data ?? r?.Data ?? []), error: () => {} });
    this.title.setTitle('Pollachi Basketball Club (PBC) – Play · Unite · Rise | Basketball in Pollachi');
    this.meta.updateTag({ name: 'description', content: 'Pollachi Basketball Club (PBC) — the home of basketball in Pollachi, Tamil Nadu. Join our training programs, tournaments and community.' });
    this.timer = setInterval(() => { if (!this.paused && !document.hidden) this.next(); }, 6500);
  }

  ngAfterViewInit() {
    this.io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('in');
        if (e.target.classList.contains('fact') && !this.counted) { this.counted = true; this.countUp(); }
        this.io?.unobserve(e.target);
      }
    }, { threshold: 0.15 });
    this.el.nativeElement.querySelectorAll('.reveal').forEach(n => this.io!.observe(n));
    this.onScroll();
  }

  ngOnDestroy() { clearInterval(this.timer); this.io?.disconnect(); document.body.style.overflow = ''; }

  wa(num: string) {
    const n = num.length === 10 ? '91' + num : num;
    return `https://wa.me/${n}?text=${encodeURIComponent(this.c.whatsappText)}`;
  }

  /** Colour tiles that pad the grid out to 10 so the layout never has holes. */
  fillers() { return this.placeholders.slice(0, Math.max(0, 10 - this.photos.length)); }
  thumbOf(src: string) { return src.replace('.jpg', '-thumb.jpg'); }
  open(src: string) { src = src.replace('-thumb','');  const k = this.photos.findIndex(p => p.src === src); if (k >= 0) this.lightbox.set(k); }

  next() { this.i.set((this.i() + 1) % this.slides.length); }
  prev() { this.i.set((this.i() - 1 + this.slides.length) % this.slides.length); }
  goTo(n: number) { this.i.set(n); }
  swipe(e: TouchEvent) {
    const dx = e.changedTouches[0].clientX - this.touchX;
    if (Math.abs(dx) > 50) dx < 0 ? this.next() : this.prev();
  }

  go(e: Event, id: string) {
    e.preventDefault(); this.menu.set(false);
    const t = id === 'top' ? document.body : document.getElementById(id);
    if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
    else t?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private countUp() {
    const targets = this.facts_.map(f => f.value), steps = 50;
    let s = 0;
    const t = setInterval(() => {
      s++; const k = 1 - Math.pow(1 - s / steps, 3);
      this.counts.set(targets.map(v => Math.round(v * k)));
      if (s >= steps) clearInterval(t);
    }, 30);
  }

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 40);
    let cur = '';
    for (const l of this.navLinks) {
      const n = document.getElementById(l.id);
      if (n && n.getBoundingClientRect().top < window.innerHeight * 0.4) cur = l.id;
    }
    this.active.set(cur);
  }

  @HostListener('document:keydown.escape') esc() { this.lightbox.set(null); this.upLb.set(null); this.menu.set(false); }
}

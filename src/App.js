import { useEffect, useState } from 'react';
import Bezel from './Bezel';
import { contact, stats, experience, credentials, work, marquee } from './data';

const sections = [
    { id: 'profile', label: 'Profile' },
    { id: 'experience', label: 'Experience' },
    { id: 'credentials', label: 'Credentials' },
    { id: 'work', label: 'Work' },
    { id: 'contact', label: 'Contact' },
];

function useReveal() {
    useEffect(() => {
        const items = document.querySelectorAll('[data-reveal]');
        if (!('IntersectionObserver' in window)) {
            items.forEach((el) => el.classList.add('is-visible'));
            return undefined;
        }
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        io.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
        );
        items.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);
}

function SplitWord({ text, delay = 0 }) {
    return (
        <span className="split" aria-label={text}>
            {text.split('').map((ch, i) => (
                <span
                    key={i}
                    className="split__char"
                    aria-hidden="true"
                    style={{ transitionDelay: `${delay + i * 0.045}s` }}
                >
                    {ch === ' ' ? ' ' : ch}
                </span>
            ))}
        </span>
    );
}

function SectionHead({ index, title, kicker }) {
    return (
        <header className="section-head" data-reveal>
            <span className="section-head__index">{index}</span>
            <h2 className="section-head__title">{title}</h2>
            {kicker && <p className="section-head__kicker">{kicker}</p>}
        </header>
    );
}

function Nav() {
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <nav className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
            <a href="#top" className="nav__mark" aria-label="Back to top">SA</a>
            <ul className="nav__links">
                {sections.map((s) => (
                    <li key={s.id}>
                        <a href={`#${s.id}`}>{s.label}</a>
                    </li>
                ))}
            </ul>
            <a href="#contact" className="nav__cta">Get in touch</a>
        </nav>
    );
}

function Marquee() {
    const row = [...marquee, ...marquee];
    return (
        <div className="marquee" aria-hidden="true">
            <div className="marquee__track">
                {row.map((item, i) => (
                    <span key={i} className="marquee__item">
                        {item}
                        <span className="marquee__dot">&#9670;</span>
                    </span>
                ))}
            </div>
        </div>
    );
}

export default function App() {
    const [loaded, setLoaded] = useState(false);
    useReveal();
    useEffect(() => {
        const t = setTimeout(() => setLoaded(true), 80);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className={`site ${loaded ? 'is-loaded' : ''}`} id="top">
            <div className="grain" aria-hidden="true" />
            <Nav />

            <section className="hero">
                <div className="hero__copy">
                    <p className="eyebrow hero__eyebrow">Dallas-Fort Worth, Texas</p>
                    <h1 className="hero__name">
                        <SplitWord text="Saf" delay={0.2} />
                        <br />
                        <span className="hero__name--italic">
                            <SplitWord text="Ahmed" delay={0.45} />
                        </span>
                    </h1>
                    <p className="hero__line">
                        Revenue cycle, partner sales, and the process in between.
                    </p>
                    <ul className="hero__meta">
                        <li>Records &amp; Revenue Cycle Specialist</li>
                        <li>PMP</li>
                        <li>Former Cybersecurity AE</li>
                    </ul>
                </div>
                <div className="hero__visual">
                    <Bezel />
                </div>
                <a href="#profile" className="hero__scroll">
                    <span>Scroll</span>
                    <span className="hero__scroll-line" />
                </a>
            </section>

            <Marquee />

            <section id="profile" className="section profile">
                <SectionHead index="01" title="Profile" />
                <div className="profile__grid">
                    <p className="profile__lead" data-reveal>
                        I work where healthcare revenue and enterprise sales meet.
                    </p>
                    <div className="profile__body" data-reveal>
                        <p>
                            Today I keep workers&rsquo; comp and motor vehicle accident revenue moving for six
                            facilities across three states: records, billing, AR escalations, EOBs and timely
                            filing, with attorneys, payers and an offshore billing team on the other end of
                            the line.
                        </p>
                        <p>
                            Before that I sold managed security for a Palo Alto Networks partner, and I still
                            build web apps on the side. I know where revenue gets lost in a provider&rsquo;s
                            workflow, and I know how to sell the fix.
                        </p>
                    </div>
                </div>
                <div className="stats">
                    {stats.map((s, i) => (
                        <div className="stat" key={s.label} data-reveal style={{ transitionDelay: `${i * 0.12}s` }}>
                            <span className="stat__value">{s.value}</span>
                            <span className="stat__label">{s.label}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section id="experience" className="section experience">
                <SectionHead index="02" title="Experience" />
                <ol className="timeline">
                    {experience.map((job) => (
                        <li className="timeline__item" key={job.company + job.role} data-reveal>
                            <span className="timeline__years">{job.years}</span>
                            <div className="timeline__main">
                                <h3 className="timeline__role">{job.role}</h3>
                                <p className="timeline__company">{job.company}</p>
                                <ul className="timeline__points">
                                    {job.points.map((p) => (
                                        <li key={p}>{p}</li>
                                    ))}
                                </ul>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <section id="credentials" className="section credentials">
                <SectionHead index="03" title="Credentials" />
                <ul className="creds">
                    {credentials.map((c, i) => (
                        <li className="cred" key={c.name} data-reveal style={{ transitionDelay: `${i * 0.08}s` }}>
                            <span className="cred__year">{c.year}</span>
                            <span className="cred__name">{c.name}</span>
                            <span className="cred__issuer">{c.issuer}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section id="work" className="section work">
                <SectionHead index="04" title="Selected Work" kicker="Things I've built" />
                <div className="work__grid">
                    {work.map((w, i) => (
                        <article className="card" key={w.name} data-reveal style={{ transitionDelay: `${(i % 3) * 0.1}s` }}>
                            <div className="card__media">
                                <img src={w.image} alt={`${w.name} screenshot`} loading="lazy" />
                            </div>
                            <div className="card__body">
                                <span className="card__num">{String(i + 1).padStart(2, '0')}</span>
                                <h3 className="card__name">{w.name}</h3>
                                <p className="card__kind">{w.kind}</p>
                                <div className="card__links">
                                    {w.live && (
                                        <a href={w.live} target="_blank" rel="noreferrer">{w.liveLabel || 'View'}</a>
                                    )}
                                    <a href={w.code} target="_blank" rel="noreferrer">Code</a>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section id="contact" className="section contact">
                <SectionHead index="05" title="Contact" />
                <h2 className="contact__big" data-reveal>
                    Let&rsquo;s <em>talk.</em>
                </h2>
                <div className="contact__links" data-reveal>
                    <a href={`mailto:${contact.email}`} className="contact__link">
                        <span>Email</span>
                        <span>{contact.email}</span>
                    </a>
                    <a href={contact.linkedin} target="_blank" rel="noreferrer" className="contact__link">
                        <span>LinkedIn</span>
                        <span>Safwaan (Saf) Ahmed</span>
                    </a>
                    <a href={contact.github} target="_blank" rel="noreferrer" className="contact__link">
                        <span>GitHub</span>
                        <span>safwaan41</span>
                    </a>
                </div>
            </section>

            <footer className="footer">
                <span>&copy; {new Date().getFullYear()} Saf Ahmed</span>
                <a href="#top">Back to top &uarr;</a>
            </footer>
        </div>
    );
}

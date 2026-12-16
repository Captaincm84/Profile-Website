import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig, motion} from 'framer-motion'
import {BriefcaseBusiness, ChevronDown, GraduationCap, Mail, MapPin, Menu, Phone, Play, Printer, Send, X} from 'lucide-react'
import {clients, courses, education, email, jobs, location, phones, projects, skillGroups} from './content'
import './style.css'

const nav = [['Home','home'], ['About','about'], ['Education','education'], ['Skills','skills'], ['Projects','projects'], ['Experience','experience'], ['Contact','contact']]
const skillArtwork = ["skill-ai-tools.jpg","interface.webp","social.webp","motion.webp","branding.webp","editing.webp","branding.webp","skill-3d-vfx.jpg","skill-audio.jpg","branding.webp","interface.webp"]
const asset = (name) => globalThis.portfolioPreviewAssets?.[name] ?? import.meta.env.BASE_URL + name

function Heading({children, icon: Icon}) {
  return <h2>{Icon && <Icon size={20} aria-hidden="true"/>}{children}</h2>
}


function Projects() {
  const track = useRef(null)
  const [edges, setEdges] = useState({start: true, end: false})

  function syncEdges() {
    const list = track.current
    const start = list.scrollLeft < 2
    const end = list.scrollWidth - list.clientWidth - list.scrollLeft < 2
    setEdges(current => current.start === start && current.end === end ? current : {start, end})
  }

  useEffect(() => {
    const observer = new ResizeObserver(syncEdges)
    observer.observe(track.current)
    return () => observer.disconnect()
  }, [])

  function move(direction) {
    const list = track.current
    const [first, second] = list.children
    list.scrollBy({left: direction * (second.offsetLeft - first.offsetLeft)})
  }

  return <section id="projects" className="panel" aria-labelledby="projects-title">
    <div className="project-heading">
      <h2 id="projects-title">Featured Projects</h2>
      <div className="project-controls" role="group" aria-label="Project carousel controls">
        <button type="button" aria-label="Previous projects" aria-controls="project-track" disabled={edges.start} onClick={() => move(-1)}>‹</button>
        <button type="button" aria-label="Next projects" aria-controls="project-track" disabled={edges.end} onClick={() => move(1)}>›</button>
      </div>
    </div>
    <ul id="project-track" className="project-track" ref={track} onScroll={syncEdges} aria-label="Project folders">
      {projects.map(([name, file, folder]) => <li className="project" key={folder}>
        <a href={`https://drive.google.com/drive/folders/${folder}?usp=sharing`} target="_blank" rel="noopener noreferrer" aria-label={`${name} on Google Drive (opens in a new tab)`}>
          <img className="project-cover" src={asset(file + '.webp')} width="768" height="512" loading="lazy" alt="" />
          <div className="project-info"><h3>{name}</h3><span>Google Drive ↗</span></div>
        </a>
      </li>)}
    </ul>
  </section>
}

function Contacts() {
  return <address id="contact" className="contacts" tabIndex={-1}>
    <div><MapPin/><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(location)}>{location}</a></div>
    <div><Mail/><a href={'mailto:'+email}>{email}</a></div>
    <div><Phone/><span>{phones.map(([label, value]) => <a key={value} href={'tel:'+value}>{label}</a>)}</span></div>
    <div><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1"/><path d="M8 11v5M12 16v-5m0 2a2 2 0 0 1 4 0v3"/></svg><a href="https://www.linkedin.com/in/cm-visualwork/" target="_blank" rel="noopener noreferrer">in/cm-visualwork/</a></div>
  </address>
}

function App() {
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState('home')
  const menuButton = useRef(null)

  useEffect(() => {
    const sync = () => {
      const start = window.scrollY + 145
      const current = [...nav].reverse().find(([, id]) => id !== 'contact' && document.getElementById(id).offsetTop <= start)
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      setActive(atBottom ? 'experience' : current?.[1] || 'home')
    }
    const desktop = matchMedia('(min-width: 1050px)')
    const resetMenu = () => setMenu(false)
    window.addEventListener('scroll', sync, {passive:true})
    window.addEventListener('resize', sync)
    desktop.addEventListener('change', resetMenu)
    sync()
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      desktop.removeEventListener('change', resetMenu)
    }
  }, [])

  return <MotionConfig reducedMotion="user">
    <a className="skip" href="#main">Skip to content</a>
    <div className="nav-shell"><header className="top" onKeyDown={(event) => {
      if (menu && event.key === 'Escape') {
        setMenu(false)
        requestAnimationFrame(() => menuButton.current?.focus({preventScroll:true}))
      }
    }}>
      <a className="identity" href="#home" aria-label="Chetan Mahajan, home"><span className="logo" aria-hidden="true">CM</span><span>Chetan Mahajan</span></a>
      <button ref={menuButton} type="button" className="menu" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
      <nav id="navigation" aria-label="Main navigation" className={menu ? 'open' : ''}>
        {nav.map(([label,id]) => <a key={id} className={active === id ? 'active' : ''} aria-current={active === id ? 'location' : undefined} href={'#'+id} onClick={() => setMenu(false)}>{label}</a>)}
      </nav>
      <a className="button primary talk" href="#contact"><Send size={16}/>Let’s Talk</a>
    </header></div>

    <main id="main" tabIndex={-1}>
      <section className="hero" id="home">
        <motion.div className="hero-copy" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.4}}>
          <p className="hello">Hello, I’m</p>
          <h1>Chetan Mahajan</h1>
          <p className="roles">Graphic Designer <span>|</span> Video Editor <span>|</span> Motion Graphics Artist <span>|</span> Generative Artist <span>|</span> AI Assisted UI/UX Designer</p>
          <p className="intro">Turning ideas into stunning visuals through creativity, technology, and storytelling.</p>
          <div className="actions">
            <button className="button primary" onClick={() => window.print()}><Printer size={18}/> Print CV</button>
            <a className="button outline" href="#projects">View My Work <Play size={15} fill="currentColor"/></a>
          </div>
          <dl className="stats">
            {[['12+', 'Years of experience'], ['10+', 'Technical skills'], ['100%', 'Dedication']].map(([value,label]) => <div key={label}><dd>{value}</dd><dt>{label}</dt></div>)}
          </dl>
        </motion.div>
        <div className="portrait"><div className="orb"/><div className="beam"/><div className="avatar-figure"><img src={asset('portrait.webp')} width="309" height="446" alt="Stylized 3D portrait of Chetan Mahajan wearing thin framed spectacles"/><svg className="avatar-glasses" viewBox="0 0 309 446" aria-hidden="true"><g fill="none" stroke="#292735" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity=".92"><path d="M99 90 Q101 86 107 86 H137 Q144 87 145 94 L143 108 Q142 114 136 115 H111 Q105 114 103 109 L99 96 Q98 93 99 90Z"/><path d="M164 94 Q165 87 172 86 H202 Q208 86 210 90 L210 96 L206 109 Q204 114 198 115 H173 Q167 114 166 108Z"/><path d="M144 97 Q154 93 165 97"/><path d="M99 93 L91 90"/><path d="M210 93 L219 90"/></g><g fill="none" stroke="#e6dfff" strokeWidth=".7" strokeLinecap="round" opacity=".55"><path d="M102 91 Q104 88 109 88 H135"/><path d="M169 91 Q171 88 175 88 H199"/></g></svg></div></div>
      </section>

      <section id="about" className="panel about grid gap-6 md:grid-cols-[1.7fr_1fr]">
        <div><Heading>About Me</Heading><p>I’m a multimedia professional who enjoys turning ideas into meaningful digital experiences. I work across graphic design, motion graphics, video editing, and UI/UX to build clean, modern, engaging content.</p></div>
        <Contacts/>
      </section>

      <section id="education" className="panel">
        <Heading icon={GraduationCap}>Education & Training</Heading>
        <ol className="education">{education.map(([year,title,school]) => <li key={title}><time>{year}</time><h3>{title}</h3>{school && <p>{school}</p>}</li>)}</ol>
        <div className="cert-card cert-timeline">
          <h3>Certifications</h3>
            <p>Google AI Essentials · Coursera</p>
            <time className="cert-year" dateTime="2026">2026</time>
            <ul className="certifications">
              {courses.map(([title]) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
        </div>
      </section>

      <section id="skills" className="panel">
        <Heading>Skills &amp; Software</Heading>
        <div className="skill-groups">
          {skillGroups.map(([category, skills], index) => (
            <details className="skill-group skill-card" key={category}>
              <summary>
                <img src={asset(skillArtwork[index])} alt="" loading="lazy" />
                <h3>{category}</h3>
              </summary>
              <ul className="skill-tags">{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
            </details>
          ))}
        </div>
      </section>

      <Projects />

      <section id="experience" className="panel">
        <Heading icon={BriefcaseBusiness}>Work Experience</Heading>
        <div className="jobs grid grid-cols-1 md:grid-cols-2">
          {jobs.map(({company, location, role, period, responsibilities, work, workLabel}) => <article className="job" key={company}>
            <div className="job-meta"><span>{period}</span><span>{location}</span></div>
            <h3>{company}</h3><p className="job-role">{role}</p>
            <h4>Responsibilities</h4>
            <ul>{responsibilities.map(item => <li key={item}>{item}</li>)}</ul>
            <h4>{workLabel || 'Deliverables'}</h4>
            <p className="deliverables">{work.join(' · ')}</p>
          </article>)}
        </div>
        <div className="freelance"><h3>Freelance Clients <span>2018–2026</span></h3><ul>{clients.map(client => <li key={client}>{client}</li>)}</ul></div>
      </section>

      <section id="languages" className="panel">
        <Heading>Languages</Heading>
        <ul className="language-list">
          {['Marathi', 'Hindi', 'English'].map(language => <li key={language}>{language}</li>)}
        </ul>
      </section>

      <section id="summary" className="panel summary">
        <Heading>Professional Summary</Heading>
        <p>I combine creative thinking, technical understanding, and strategic problem-solving to help brands build a strong and consistent digital presence. With knowledge of <strong>HTML</strong>, <strong>CSS</strong>, and <strong>JavaScript</strong>, I understand the fundamentals of web design and digital experiences.</p>
          <p>My strengths include <strong>storyboarding</strong>, <strong>visual storytelling</strong>, <strong>typography</strong>, <strong>branding</strong>, and <strong>creative research</strong>. I can analyze a brand’s digital presence, understand its visual communication, identify improvement opportunities, and develop creative solutions aligned with its business goals.</p>
          <p>I also bring strong <strong>client coordination</strong>, <strong>project management</strong>, and collaboration skills, supported by a dedicated, responsible, adaptable, and detail-oriented approach to every project. I believe in taking ownership, maintaining quality, meeting commitments, and continuously improving my work.</p>
          <p>I <strong>supervised video production</strong> for <strong>government projects</strong>, including a <strong>major nationwide course</strong>, and helped <strong>teach production software</strong> to junior team members.</p>
      </section>
    </main>
    <footer><span>© 2026 Chetan Mahajan</span><a href="#home" className="back-to-top">Back to top <ChevronDown size={16} className="up"/></a></footer>
  </MotionConfig>
}

createRoot(document.getElementById('root')).render(<App/>)



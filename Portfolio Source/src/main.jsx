import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig, motion} from 'framer-motion'
import {BriefcaseBusiness, Check, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, GraduationCap, Mail, MapPin, Menu, Phone, Play, Printer, Send, X} from 'lucide-react'
import {aiSkills, aiTools, clients, education, email, jobs, location, phones, projects, software, summary} from './content'
import './style.css'

const nav = [['Home','home'], ['About','about'], ['Skills','skills'], ['Projects','projects'], ['Education','education'], ['Experience','experience'], ['Contact','contact']]
const asset = (name) => globalThis.portfolioPreviewAssets?.[name] ?? import.meta.env.BASE_URL + name

function Heading({children, icon: Icon}) {
  return <h2>{Icon && <Icon size={20} aria-hidden="true"/>}{children}</h2>
}

function Contacts() {
  return <address id="contact" className="contacts" tabIndex={-1}>
    <div><MapPin/><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(location)}>{location}</a></div>
    <div><Mail/><a href={'mailto:'+email}>{email}</a></div>
    <div><Phone/><span>{phones.map(([label, value]) => <a key={value} href={'tel:'+value}>{label}</a>)}</span></div>
  </address>
}

function FeaturedProjects() {
  const trackRef = useRef(null)
  const [edges, setEdges] = useState({start:true, end:false})

  function syncEdges() {
    const track = trackRef.current
    const start = track.scrollLeft < 2
    const end = track.scrollWidth - track.clientWidth - track.scrollLeft < 2
    setEdges(previous => previous.start === start && previous.end === end ? previous : {start, end})
  }

  useEffect(() => {
    const observer = new ResizeObserver(syncEdges)
    observer.observe(trackRef.current)
    return () => observer.disconnect()
  }, [])

  function slide(direction) {
    if (direction < 0 ? edges.start : edges.end) return
    const track = trackRef.current
    const [first, second] = track.children
    const step = second.offsetLeft - first.offsetLeft
    track.scrollBy({left: direction * step})
  }

  return <section id="projects" className="panel" aria-labelledby="projects-title">
    <div className="project-heading">
      <h2 id="projects-title">Featured Projects</h2>
      <div className="project-controls" role="group" aria-label="Project carousel controls">
        <button type="button" aria-label="Previous projects" aria-controls="project-track" aria-disabled={edges.start} onClick={() => slide(-1)}><ChevronLeft aria-hidden="true" size={20}/></button>
        <button type="button" aria-label="Next projects" aria-controls="project-track" aria-disabled={edges.end} onClick={() => slide(1)}><ChevronRight aria-hidden="true" size={20}/></button>
      </div>
    </div>
    <ul id="project-track" className="project-track" ref={trackRef} onScroll={syncEdges} aria-label="Project folders">
      {projects.map(({name, file, url}) => <li className="project" key={url}>
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={name + ' on Google Drive (opens in a new tab)'}>
          <img className="project-cover" src={asset(file+'.webp')} width="768" height="512" loading="lazy" alt=""/>
          <div className="project-info">
            <h3>{name}</h3>
            <span>Google Drive <ExternalLink size={13} aria-hidden="true"/></span>
          </div>
        </a>
      </li>)}
    </ul>
  </section>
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
          <p className="roles">Graphic Designer <span>|</span> Video Editor <span>|</span> Motion Graphics Artist</p>
          <p className="intro">Turning ideas into stunning visuals through creativity, technology, and storytelling.</p>
          <div className="actions">
            <button className="button primary" onClick={() => window.print()}><Printer size={18}/> Print CV</button>
            <a className="button outline" href="#projects">View My Work <Play size={15} fill="currentColor"/></a>
          </div>
          <dl className="stats">
            {[['12+', 'Years of experience'], ['100+', 'Projects completed'], ['100%', 'Dedication']].map(([value,label]) => <div key={label}><dd>{value}</dd><dt>{label}</dt></div>)}
          </dl>
        </motion.div>
        <div className="portrait"><div className="orb"/><div className="beam"/><img src={asset('portrait.webp')} width="309" height="446" alt="Original stylized 3D portrait of Chetan Mahajan"/></div>
      </section>

      <section id="about" className="panel about grid gap-6 md:grid-cols-[1.7fr_1fr]">
        <div><Heading>About Me</Heading><p>I’m a multimedia professional who enjoys turning ideas into meaningful digital experiences. I work across graphic design, motion graphics, video editing, and UI/UX to build clean, modern, engaging content.</p></div>
        <Contacts/>
      </section>

      <section id="skills" className="panel">
        <Heading>Software Proficiency</Heading>
        <div className="software">
          {software.map(([mark, name, score, color]) => <div className="tool" key={name}>
            <span className="mark" aria-hidden="true" style={{'--mark':color}}>{mark}</span>
            <div id={'skill-'+mark} className="tool-name">{name}</div>
            <div className="meter" role="meter" aria-labelledby={'skill-'+mark} aria-valuemin={0} aria-valuemax={100} aria-valuenow={score}><span style={{width:score+'%'}}/></div>
            <span className="score" aria-hidden="true">{score}%</span>
          </div>)}
        </div>
        <div className="ai">
          <h3>AI Skills</h3>
          <div className="ai-grid">{aiSkills.map(skill => <div key={skill}><Check size={17}/><span>{skill}<small>Intermediate</small></span></div>)}</div>
          <p className="ai-tools">{aiTools.join(' · ')}</p>
        </div>
      </section>

      <FeaturedProjects/>

      <section id="education" className="panel">
        <Heading icon={GraduationCap}>Education & Training</Heading>
        <ol className="education">{education.map(([year,title,school]) => <li key={title}><time>{year}</time><h3>{title}</h3>{school && <p>{school}</p>}</li>)}</ol>
      </section>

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

      <section id="summary" className="panel summary">
        <Heading>Professional Summary</Heading>
        {summary.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </section>
    </main>
    <footer><span>© 2026 Chetan Mahajan</span><a href="#home">Back to top <ChevronDown size={16} className="up"/></a></footer>
  </MotionConfig>
}

createRoot(document.getElementById('root')).render(<App/>)



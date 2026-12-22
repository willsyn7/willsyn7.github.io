import { Link } from 'react-router'
import { line, symbol, symbolCircle, symbolDiamond } from 'd3-shape'
import { useLayoutEffect, useRef, useState } from 'react'
import { projects } from '../data/projects'
import { education } from '../data/education'
import { portfolioRoutes } from '../data/routes'

const osAnalytics = projects.find((project) => project.id === 'project-1')
const drawRail = line<[number, number]>()
const markers = {
  ongoing: symbol().type(symbolCircle).size(105)() ?? undefined,
  milestone: symbol().type(symbolDiamond).size(80)() ?? undefined,
}
type Marker = keyof typeof markers

export default function ExperienceTimeline() {
  const timeline = useRef<HTMLDivElement>(null)
  const [points, setPoints] = useState<{ marker: Marker; position: [number, number] }[]>([])

  useLayoutEffect(() => {
    const container = timeline.current
    if (!container) return

    const anchors = Array.from(container.querySelectorAll<HTMLElement>('[data-timeline-marker]'))
    const measureMarkers = () => {
      const bounds = container.getBoundingClientRect()
      setPoints(anchors.map((anchor) => {
        const { x, y, width, height } = anchor.getBoundingClientRect()
        return {
          marker: anchor.dataset.timelineMarker === 'ongoing' ? 'ongoing' : 'milestone',
          position: [x + width / 2 - bounds.x, y + height / 2 - bounds.y],
        }
      }))
    }

    measureMarkers()
    const observer = new ResizeObserver(measureMarkers)
    observer.observe(container)
    container.querySelectorAll('li').forEach((entry) => observer.observe(entry))
    return () => observer.disconnect()
  }, [])

  return (
    <section aria-labelledby="experience-title">
      <h2 id="experience-title">Experience &amp; Education</h2>
      <div ref={timeline} className="experience-timeline">
        <svg className="experience-rail" aria-hidden="true" focusable="false">
          {points.length > 1 && (
            <path className="experience-rail-line" d={drawRail(points.map(({ position }) => position)) ?? undefined} />
          )}
          {points.map(({ marker, position: [x, y] }) => (
            <path
              key={marker}
              className={`experience-marker experience-marker--${marker}`}
              d={markers[marker]}
              transform={`translate(${x}, ${y})`}
            />
          ))}
        </svg>
        <ol role="list">
          {osAnalytics && (
            <li>
              <div className="experience-date">
                <time dateTime="2024-05">May 2024</time> – Present
              </div>
              <span className="experience-marker-anchor" data-timeline-marker="ongoing" aria-hidden="true" />
              <div className="experience-entry">
                <h3>{osAnalytics.name}</h3>
                <p>Software Engineer · United States (Remote)</p>
                <p className="experience-summary">{osAnalytics.description}</p>
                <Link className="portfolio-feature-link" to={portfolioRoutes['os-analytics']}>View system architecture</Link>
              </div>
            </li>
          )}
          <li>
            <time className="experience-date" dateTime={education.graduation}>Graduated in {education.graduation}</time>
            <span className="experience-marker-anchor" data-timeline-marker="milestone" aria-hidden="true" />
            <div className="experience-entry">
              <h3>{education.university}</h3>
              <p>{education.school} · {education.location}</p>
              <p>{education.degree}</p>
              <Link className="portfolio-feature-link" to={portfolioRoutes.education}>View education</Link>
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}

import { CardExperience } from '../../components/cardExperience'
import { Carousel } from '../../components/carousel'
import { CardMyProject } from '../../components/cardMyProjects'
import { Footer } from '../../components/footer'
import { Header } from '../../components/header'
import { CONTACT_EMAIL, LINKEDIN_URL } from '../../data/contact'
import { GITHUB_PROFILE_URL, githubProjects } from '../../data/github-projects'
import { escapeHtml as esc } from '../../utils/escapeHtml'
import { toCardProject } from './toCardProject'
import {
  fetchEducation,
  fetchExperience,
  fetchUser,
  splitExperience,
} from './homeData'

import './styles.css'

/** Usados quando o Firebase não responde. */
const FALLBACK_SURNAME = 'Gregg'
const FALLBACK_UNIVERSITY = 'UNAMA'

export async function Home() {
  const [user, education, experience] = await Promise.all([
    fetchUser(),
    fetchEducation(),
    fetchExperience(),
  ])
  const { jobs } = splitExperience(experience)

  // Sem o Firebase a apresentação continua com sentido, em vez de "Eu sou o ,"
  const universities =
    (Array.isArray(education)
      ? education.map((item) => item.universityShortName).join(', ')
      : '') || FALLBACK_UNIVERSITY
  const surname = user?.surname || FALLBACK_SURNAME
  const currentJob = jobs[0]

  return `
    ${Header()}
    <main id="conteudo" class="home-container">
      <section class="brief">
        <div class="container brief-wrapper">
          <img src="/svg/hero.svg" alt=""/>

          <div class="brief-text">
            <h1 class="brief-title">
              Olá!
              <br/>
              Eu sou o ${esc(surname)},
              <br/>
              <span class="gradient-text">dev front-end</span> aficionado por projetos web e&nbsp;Mobile.
            </h1>
            <p>Analista de sistemas formado pela <span>
              <a href="https://www.unama.br/" target="_blank" rel="noopener noreferrer">${esc(universities)}</a>
            </span></p>
            ${user?.profession ? `<p>Futuro especialista em <strong>${esc(user.profession)}</strong></p>` : ''}
            ${
              currentJob
                ? `<p>Atualmente, parte da equipe de trabalho da <a href="https://www.lanlink.com.br/" target="_blank" rel="noopener noreferrer">${esc(currentJob.companyShortName)}</a></p>`
                : ''
            }

            <div class="actions">
              <a class="button button-primary" href="/#projetos">Ver projetos</a>
              <a class="button button-outline" href="/resume">Ver currículo</a>
            </div>
          </div>
        </div>
      </section>

      <section id="experiencia" class="section work" aria-labelledby="experiencia-titulo">
        <div class="container">
          <div class="section-header">
            <h2 id="experiencia-titulo" class="section-title">Experiência Profissional</h2>
          </div>

          ${Carousel({
            label: 'Carrossel de experiências',
            items: jobs.map((job) => CardExperience(job)),
          })}
        </div>
      </section>

      <section id="projetos" class="section" aria-labelledby="projetos-titulo">
        <div class="container">
          <div class="section-header">
            <h2 id="projetos-titulo" class="section-title">Projetos</h2>
            <p>
              Trabalhos para clientes (código fechado) e os repositórios que
              mantenho fixados no meu
              <a class="section-link" href="${GITHUB_PROFILE_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
            </p>
          </div>

          <div id="my-projects" class="project-list">
            ${githubProjects.map((project) => CardMyProject(toCardProject(project))).join(' ')}
          </div>
        </div>
      </section>

      <section id="contato" class="section contact" aria-labelledby="contato-titulo">
        <div class="container contact-layout">
          <div class="contact-text">
            <h2 id="contato-titulo" class="section-title">Contato</h2>
            <p>Tem um projeto ou uma vaga em mente? Escreva para mim.</p>
          </div>

          <div class="contact-details">
            <a class="contact-mail" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>

            <div class="actions">
              <a class="button button-primary" href="mailto:${CONTACT_EMAIL}">Enviar e-mail</a>
              <a class="button button-outline button-outline-light" href="${LINKEDIN_URL}" target="_blank" rel="noopener noreferrer">Ver LinkedIn</a>
            </div>
          </div>
        </div>
      </section>
    </main>
    ${Footer()}
  `
}

"use client";

import { ReactNode } from "react";
import { LangProvider, LangToggle, T, useLang } from "./lang";
import { SECTIONS, BIG_QUESTIONS } from "./content";
import InfrastructureField from "./InfrastructureField";
import ServiceLadder from "./ServiceLadder";
import InfrastructureGrid from "./InfrastructureGrid";
import StateCapacityLab from "./StateCapacityLab";
import LaborMap from "./LaborMap";
import HumanDevelopmentDashboard from "./HumanDevelopmentDashboard";
import TrustFabric from "./TrustFabric";
import DigitalGovernanceConsole from "./DigitalGovernanceConsole";
import ResilienceSim from "./ResilienceSim";
import PlanetaryCoordination from "./PlanetaryCoordination";
import CoordinationScale from "./CoordinationScale";
import StabilityModel from "./StabilityModel";
import ServiceRecursionSim from "./ServiceRecursionSim";

const VIS: Record<string, ReactNode> = {
  origin: <ServiceLadder />,
  infrastructure: <InfrastructureGrid />,
  governance: <StateCapacityLab />,
  labor: <LaborMap />,
  humandev: <HumanDevelopmentDashboard />,
  trust: <TrustFabric />,
  digital: <DigitalGovernanceConsole />,
  resilience: <ResilienceSim />,
  planetary: <PlanetaryCoordination />,
  unified: (
    <div className="space-y-8">
      <CoordinationScale />
      <QuestionsGrid />
    </div>
  ),
};

function SealMark({ className }: { className?: string }) {
  // a civic node-and-network seal: a hub serving a ring of dependents
  return (
    <svg viewBox="0 0 32 32" className={className}>
      <g stroke="#4f93f5" strokeWidth="1" opacity="0.85">
        <line x1="16" y1="16" x2="16" y2="5" />
        <line x1="16" y1="16" x2="25.5" y2="10.5" />
        <line x1="16" y1="16" x2="25.5" y2="21.5" />
        <line x1="16" y1="16" x2="16" y2="27" />
        <line x1="16" y1="16" x2="6.5" y2="21.5" />
        <line x1="16" y1="16" x2="6.5" y2="10.5" />
      </g>
      <g fill="#7fb3ff">
        <circle cx="16" cy="5" r="1.7" />
        <circle cx="25.5" cy="10.5" r="1.7" />
        <circle cx="25.5" cy="21.5" r="1.7" />
        <circle cx="16" cy="27" r="1.7" />
        <circle cx="6.5" cy="21.5" r="1.7" />
        <circle cx="6.5" cy="10.5" r="1.7" />
      </g>
      <circle cx="16" cy="16" r="3.2" fill="#070b15" stroke="#36d2e0" strokeWidth="1.3" />
      <circle cx="16" cy="16" r="1.2" fill="#f0bd5c" />
    </svg>
  );
}

function Header() {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between border-b border-azure-500/12 bg-ink-950/80 px-5 py-3 backdrop-blur md:px-9">
      <div className="flex items-center gap-3">
        <SealMark className="h-8 w-8" />
        <div className="leading-tight">
          <div className="display text-base text-ghost-50">Service Engine</div>
          <div className="zh text-[0.6rem] text-ghost-500">服务引擎</div>
        </div>
      </div>
      <nav className="hidden gap-5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-ghost-500 xl:flex">
        <a href="#origin" className="hover:text-azure-400">Origin</a>
        <a href="#infrastructure" className="hover:text-azure-400">Infrastructure</a>
        <a href="#governance" className="hover:text-azure-400">Capacity</a>
        <a href="#labor" className="hover:text-azure-400">Labor</a>
        <a href="#humandev" className="hover:text-azure-400">Development</a>
        <a href="#trust" className="hover:text-azure-400">Trust</a>
        <a href="#digital" className="hover:text-azure-400">Digital</a>
        <a href="#resilience" className="hover:text-azure-400">Resilience</a>
        <a href="#planetary" className="hover:text-azure-400">Planetary</a>
      </nav>
      <div className="flex items-center gap-3">
        <LangToggle />
        <a href="https://psyverse.fun" className="hidden font-mono text-[0.58rem] uppercase tracking-[0.18em] text-azure-400 hover:text-teal-400 sm:block">← Psyverse</a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-24">
      <div className="absolute inset-0 z-0 opacity-90"><InfrastructureField /></div>
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-ink-950/30 via-transparent to-ink-950" />
      <div className="relative z-20 mx-auto w-full max-w-6xl px-6 md:px-12">
        <div className="label-mono">Psyverse · An atlas of public service & civilizational coordination</div>
        <div className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.3em] text-ghost-500">
          EN · 中文 · mutual aid → irrigation → bureaucracy → welfare → smart city → planetary
        </div>
        <h1 className="display mt-6 text-5xl leading-[1.0] text-ghost-50 md:text-7xl">
          Service <span className="azure-text">Engine</span>
        </h1>
        <h2 className="zh mt-3 text-3xl text-ghost-200 md:text-5xl">服务引擎</h2>

        <p className="mt-9 max-w-2xl text-lg leading-relaxed text-ghost-100 md:text-xl">
          <T v={{
            en: "A civilization is a vast distributed system: the effort, skill, and need of billions, scattered across space and time, where no person can build alone what each person depends on. Public service is the machinery that converts that dispersed effort into standing collective capacity — into the roads, water, hospitals, records, and reserves that sustain a population too large to sustain itself by goodwill alone. This is the story of that machine: how it scaled from the shared kill at the fire to the wired city and the planetary grid, what makes it hold, and where it is being rebuilt.",
            zh: "一个文明，是一套庞大的分布式系统：亿万人的努力、技能与需求，散落于空间与时间之中——而没有一个人，能独自建起每一个人所依赖之物。公共服务，就是那台机器——它把那分散的努力，转化为常设的集体能力：化为那些维系一个庞大到无法仅凭善意维系自身之人口的道路、水、医院、档案与储备。这，是关于那台机器的故事：它如何从火堆边那一份共享的猎物，放大到联网的城市与行星级的电网；是什么让它撑住；以及，它正在何处被重建。",
          }} />
        </p>

        <div className="mt-10 max-w-2xl holo rounded-lg p-6">
          <div className="label-mono">Central thesis · 核心论点</div>
          <p className="mt-3 text-xl leading-relaxed text-ghost-50 md:text-2xl">
            <T v={{
              en: "Serving the people is not merely a slogan. It is one of civilization's core operating principles — the continuous transformation of countless individual actions into systems that sustain collective survival.",
              zh: "为人民服务，并不仅仅是一句口号。它是文明的核心运行原则之一——把无数个体的行动，连续不断地，转化为维系集体存续的系统。",
            }} />
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-ghost-500">
          <span>10 systems · 十大系统</span>
          <span>live infrastructure-cascade map · 基础设施级联地图</span>
          <span>8-term stability model · resilience sim · recursive engine</span>
        </div>
      </div>
    </section>
  );
}

function SectionBlock({ num, id, title, sub, body, vis }: { num: string; id: string; title: any; sub: any; body: any; vis?: ReactNode }) {
  return (
    <section id={id} className="relative border-t border-azure-500/8 px-6 py-24 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-baseline gap-4">
          <span className="display text-5xl text-azure-500/25">{num}</span>
          <div>
            <h2 className="display text-3xl text-ghost-50 md:text-4xl"><T v={title} /></h2>
            <h3 className="mt-1 text-lg text-teal-400"><T v={sub} /></h3>
          </div>
        </div>
        <div className="mt-5 h-px rule-civic opacity-50" />
        <p className="mt-8 max-w-3xl text-lg leading-relaxed text-ghost-200"><T v={body} /></p>
        {vis && <div className="mt-12">{vis}</div>}
      </div>
    </section>
  );
}

function sectionProps(id: string) {
  const s = SECTIONS.find((x) => x.id === id)!;
  return { num: s.num, id: s.id, title: s.title, sub: s.sub, body: s.body };
}

/* ---- Section 10 : the open questions ---- */
function QuestionsGrid() {
  const { lang } = useLang();
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {BIG_QUESTIONS.map((q, i) => (
        <div key={i} className="holo flex gap-4 rounded-xl p-5">
          <span className="mono shrink-0 text-2xl text-teal-400/60">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <div className={`text-base leading-snug text-ghost-50 ${lang === "zh" ? "zh" : "display"}`}><T v={q.q} /></div>
            <p className="mt-2 font-mono text-[0.68rem] leading-relaxed text-teal-400/80"><T v={q.lens} /></p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Body() {
  const { lang } = useLang();
  return (
    <main className="relative bg-ink-950 text-ghost-100">
      <Header />
      <Hero />

      <div className="grid-bg border-y border-azure-500/12 bg-ink-900/60 py-2.5 overflow-hidden">
        <div className="whitespace-nowrap font-mono text-[0.65rem] uppercase tracking-[0.3em] text-azure-400/70 ticker inline-block">
          {(lang === "zh"
            ? "互助 · 灌溉 · 粮仓 · 户籍 · 赋税 · 书吏 · 官僚制 · 道路 · 引水渠 · 港口 · 供水 · 卫生 · 电网 · 物流 · 公共卫生 · 学校 · 医院 · 养老金 · 信任 · 合法性 · 韧性 · 储备 · 数字身份 · 智慧城市 · 算法治理 · 行星级协调 · "
            : "MUTUAL AID · IRRIGATION · GRANARY · CENSUS · TAX · SCRIBE · BUREAUCRACY · ROADS · AQUEDUCTS · PORTS · WATER · SANITATION · THE GRID · LOGISTICS · PUBLIC HEALTH · SCHOOLS · HOSPITALS · PENSIONS · TRUST · LEGITIMACY · RESILIENCE · RESERVES · DIGITAL ID · SMART CITY · ALGORITHMIC GOVERNANCE · PLANETARY COORDINATION · ").repeat(2)}
        </div>
      </div>

      {SECTIONS.map((s) => (
        <SectionBlock key={s.id} {...sectionProps(s.id)} vis={VIS[s.id]} />
      ))}

      {/* Meta-model */}
      <section id="model" className="relative border-t border-azure-500/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">Meta-model · 元模型</div>
          <h2 className="display mt-3 text-3xl text-ghost-50 md:text-4xl">
            <T v={{ en: "The eight terms of civilizational stability", zh: "文明稳定的八个项" }} />
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ghost-200">
            <T v={{
              en: "If public service is a coordination machine, it can be decomposed. Tribal mutual aid, an imperial bureaucracy, a modern welfare state, and a failing state are simply different weightings of the same eight terms. Compare their profiles and 'serving the people' resolves into something measurable: which collective capacities a society has managed to raise, and which it has let fall.",
              zh: "如果公共服务是一台协调机器，它便可以被分解。部落互助、帝国官僚制、现代福利国家，与一个失败的国家，不过是同样八个项的不同加权。比较它们的剖面，「为人民服务」便消解为某种可被测量之物：一个社会，已经设法立起哪几种集体能力，又任由哪几种坠落。",
            }} />
          </p>
          <p className="mt-6 max-w-3xl font-mono text-sm leading-relaxed text-teal-300/90">
            Civilizational Stability = Infrastructure + Public Trust + Institutional Capacity + Resource Coordination + Education + Healthcare + Crisis Resilience + Collective Participation
          </p>
          <div className="mt-12"><StabilityModel /></div>
        </div>
      </section>

      {/* Recursive engine */}
      <section id="recursion" className="relative border-t border-azure-500/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">Recursive engine · 递归引擎</div>
          <h2 className="display mt-3 text-3xl text-ghost-50 md:text-4xl">
            <T v={{ en: "Run the engine, scale by scale", zh: "逐尺度地，运行这台引擎" }} />
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ghost-200">
            <T v={{
              en: "The same move repeats from a band at a fire to a planetary civilization: take the dispersed effort of many hands and turn it into a standing system that sustains the whole. Each layer extends organized service to a larger, more complex scale — from the shared canal to the welfare state to the wired city to the global public good. Let it run.",
              zh: "同一个动作，从火堆边的一个群落，到一个行星级文明，不断重复：取来众手那分散的努力，并把它转化为一个支撑整体的、常设的系统。每一层，都把有组织的服务，伸展到更大、更复杂的尺度——从共享的沟渠，到福利国家，到联网的城市，再到全球性的公共物品。让它运行起来。",
            }} />
          </p>
          <div className="mt-12"><ServiceRecursionSim /></div>
        </div>
      </section>

      {/* Closing */}
      <section className="relative border-t border-azure-500/8 px-6 py-32 md:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="display text-3xl leading-snug text-ghost-50 md:text-5xl">
            <T v={{ en: "Serving the people is civilization's attempt to turn what each of us does into systems that keep all of us alive.", zh: "为人民服务，是文明的一次尝试——把我们每一个人所做之事，转化为让我们所有人活着的系统。" }} />
          </h2>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-ghost-300">
            <T v={{
              en: "From the shared kill at the fire to the planetary grid, the same project repeats: turn the dispersed effort of the many into standing capacity that serves them all. Public service is not merely altruism. It is the road that holds, the water that runs, the office that answers, the reserve that absorbs the shock — the conversion of individual labor into the infrastructure of collective survival. Its future may depend on one question: whether increasingly complex societies can keep building systems capable of serving billions fairly, efficiently, and sustainably, faster than complexity itself can grow.",
              zh: "从火堆边那一份共享的猎物，到行星级的电网，同一个工程不断重复：把众人那分散的努力，化为服务于他们所有人的、常设的能力。公共服务，并不仅仅是利他。它是那条撑得住的路、那道流淌的水、那间会回应的衙门、那笔吸收冲击的储备——是把个体的劳动，转化为集体存续之基础设施。它的未来，或许取决于一个问题：越来越复杂的社会，能否以快过复杂性本身增长的速度，持续建造出能够公平、高效、可持续地服务亿万之众的系统。",
            }} />
          </p>
          <div className="mx-auto mt-10 max-w-xl rounded-lg border border-teal-500/25 bg-ink-900/60 p-5">
            <p className="text-xs leading-relaxed text-ghost-500">
              <T v={{
                en: "An educational synthesis of political economy, systems engineering, public administration, sociology, logistics, and civilization theory. It analyzes public service structurally rather than ideologically, treats 'serving the people' as an operating logic rather than a slogan, states open questions as open, and treats every simulation as an illustrative model, not a verdict.",
                zh: "一份融合政治经济学、系统工程、公共行政、社会学、物流与文明理论的教育性综述。它从结构而非意识形态出发分析公共服务，把「为人民服务」视为一种运行逻辑、而非一句口号，把悬而未决的问题如实陈述为悬而未决，并把每一个模拟都视为示意性的模型，而非定论。",
              }} />
            </p>
          </div>
          <div className="mx-auto mt-12 h-px w-40 rule-civic" />
          <p className="mt-6 font-mono text-[0.6rem] uppercase tracking-[0.4em] text-azure-400/70">
            Service Engine · 服务引擎 · Psyverse · 2026
          </p>
        </div>
      </section>

      <footer className="border-t border-azure-500/12 bg-ink-950 px-6 py-16 md:px-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 md:grid-cols-3">
          <div>
            <div className="display text-xl text-ghost-50">Service Engine</div>
            <div className="zh mt-1 text-sm text-ghost-300">服务引擎</div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ghost-500">
              <T v={{ en: "The nature of serving the people, public systems, collective welfare, and the civilization-scale coordination that turns individual labor into the infrastructure of shared survival.", zh: "为人民服务、公共系统、集体福祉，以及那把个体劳动转化为共享存续之基础设施的、文明尺度的协调，之本质。" }} />
            </p>
          </div>
          <div>
            <div className="label-mono">Systems · 系统</div>
            <ul className="mt-4 space-y-1.5 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-ghost-500">
              {SECTIONS.slice(0, 6).map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="hover:text-azure-400">{s.num} · <T v={s.title} /></a></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="label-mono">Companion archives</div>
            <ul className="mt-4 space-y-1.5 text-sm text-ghost-300">
              <li><a href="https://democracy-engine.psyverse.fun" className="hover:text-teal-300">Democracy Engine · 民主引擎</a></li>
              <li><a href="https://rule-of-law-engine.psyverse.fun" className="hover:text-teal-300">Rule of Law Engine · 法治引擎</a></li>
              <li><a href="https://wealth-engine.psyverse.fun" className="hover:text-teal-300">Wealth Engine · 财富引擎</a></li>
              <li className="pt-3"><a href="https://psyverse.fun" className="text-azure-400 hover:text-teal-300">↩ All Psyverse archives</a></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-12 h-px max-w-7xl rule-civic" />
        <div className="mx-auto mt-6 flex max-w-7xl items-center justify-between text-[0.58rem] uppercase tracking-[0.3em] text-ghost-500">
          <div>© 2026 Gewenbo · Psyverse</div>
          <div>EN · 中文 · educational</div>
        </div>
      </footer>
    </main>
  );
}

export default function ServiceEngine() {
  return (
    <LangProvider>
      <Body />
    </LangProvider>
  );
}

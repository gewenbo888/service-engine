import { Bi } from "./lang";

/* ============================================================
   THE TEN SYSTEMS
   ============================================================ */
export type Section = { num: string; id: string; title: Bi; sub: Bi; body: Bi };

export const SECTIONS: Section[] = [
  {
    num: "01", id: "origin",
    title: { en: "The Origin of Organized Service", zh: "有组织服务的起源" },
    sub: { en: "From sharing food to administering an empire", zh: "从分食一餐，到治理一座帝国" },
    body: {
      en: "Long before there were ministries, there was the shared kill at the fire. A band that pooled food, watched each other's children, and tended each other's wounded out-survived one that did not — mutual aid was the first public good, held together by kinship, memory, and the certainty of being repaid. That does not scale. A few dozen can keep accounts in their heads; a city of strangers cannot. So humanity slowly externalized the act of caring-for-each-other into systems that outlive the people in them. The decisive leap came with water: a single farmer cannot dig and defend a canal, but a thousand coordinated ones can turn a flood plain into a breadbasket — and that coordination, once built, needed someone to schedule the labor, settle the disputes, store the surplus, and remember who owed what. From the irrigation overseer came the scribe, the granary, the census, the tax, and at last the bureaucracy: a standing apparatus whose only job is to keep the shared systems running. Service stopped being a favor between kin and became infrastructure between strangers.",
      zh: "在有各部委之前很久，先有了火堆边那一份共享的猎物。一个把食物聚拢、替彼此看顾孩子、替彼此照料伤者的群落，比一个不这样做的群落活得更久——互助，是第一种公共物品，由血缘、记忆，与「终会被回报」的笃定维系着。这无法放大规模。几十口人能把账记在脑子里；一座由陌生人组成的城市，却不能。于是人类缓慢地，把「相互照料」这一行为，外化成了那些比身处其中的人活得更久的系统。决定性的一跃，随水而来：一个农夫无法独自开掘并守护一条沟渠，但一千个被协调起来的农夫，却能把一片泛滥的河滩，变成一座粮仓——而那份协调，一经建成，便需要有人去排定劳役、了结纠纷、储存余粮，并记住谁欠了谁。从灌溉的监工，生出了书吏、粮仓、户籍、赋税，以及最终的官僚制：一套常设的机器，它唯一的职责，就是让那些共享的系统持续运转。服务，不再是血亲之间的一份人情，而成了陌生人之间的基础设施。",
    },
  },
  {
    num: "02", id: "infrastructure",
    title: { en: "Infrastructure & the Maintenance of Civilization", zh: "基础设施与文明的维护" },
    sub: { en: "The hidden systems you only notice when they fail", zh: "那些只在失灵时才被注意到的隐藏系统" },
    body: {
      en: "A modern person can live a long life without ever seeing the systems that keep them alive. Water arrives clean at a tap; waste leaves and never returns; power flows on demand; a truck delivers food grown a thousand miles away; a signal carries a voice across an ocean. Each of these is a vast coordinated machine — pipes, grids, ports, roads, treatment plants, cables — built by generations and maintained by people most of us never meet. Infrastructure is service made physical: the conversion of organized labor and capital into a substrate on which ordinary life can simply assume that the lights will turn on. Its defining feature is invisibility. We notice roads only in the pothole, water only in the outage, sanitation only in the epidemic. This is why it is chronically underfunded: the reward for perfect maintenance is that nothing happens, and nothing happening wins no votes and earns no headlines. Yet the deepest truth of a civilization is written in what it keeps running without being asked. A society is not its monuments but its working sewers, its standing bridges, its uninterrupted grid — the quiet, expensive, unglamorous labor of keeping the substrate intact.",
      zh: "一个现代人，可以活过漫长的一生，却从未见过那些维系他活着的系统。水，洁净地抵达龙头；污物，离去且永不返回；电力，应需而流；一辆卡车，送来一千英里外种出的粮食；一段信号，载着一个声音越过大洋。这其中每一样，都是一台庞大的、被协调起来的机器——管道、电网、港口、道路、处理厂、电缆——由数代人建成，由我们大多数人素未谋面的人维护着。基础设施，是被化作实体的服务：把有组织的劳动与资本，转化为一层基底，让寻常的生活，可以仅仅去假定——灯，会亮起来。它的根本特征，是隐形。我们只在坑洼里注意到道路，只在停水时注意到供水，只在疫病中注意到卫生系统。这正是它长期资金不足的缘由：完美维护的回报，是「什么都不发生」，而「什么都不发生」，赢不来选票，也登不上头条。然而，一个文明最深的真相，恰恰写在它不待被催促便持续运转之物里。一个社会，不是它的纪念碑，而是它仍在工作的下水道、它仍然挺立的桥梁、它从不中断的电网——那份维持基底完整的、安静、昂贵而不起眼的劳作。",
    },
  },
  {
    num: "03", id: "governance",
    title: { en: "Governance, Bureaucracy & State Capacity", zh: "治理、官僚制与国家能力" },
    sub: { en: "The difference between a state that can and one that only commands", zh: "「能做成事的国家」与「只会发号施令的国家」之别" },
    body: {
      en: "A government can pass any law it likes; whether anything actually happens is a separate and harder question. State capacity is the difference — the standing ability to reach into a vast territory and reliably do a thing: count the population, collect the tax, deliver the vaccine, build the road, enforce the contract, answer the emergency. It is built from unglamorous parts: a professional civil service recruited on merit rather than loyalty, records that survive a change of ruler, a treasury that can borrow and spend, courts that mostly mean what they say, and a chain of command that does not dissolve into theft at every level. Civilizations solved this differently — China built a meritocratic bureaucracy selected by examination a thousand years before Europe; Rome ran a continent on roads, law, and citizenship; hydraulic empires organized around the canal; modern states around the file and the form. The lesson that recurs is that institutions outperform individuals: a competent office staffed by ordinary people, bound by rules and records, can do what no brilliant ruler can, because it persists, scales, and remembers. Weak states are not those without leaders but those without working machinery beneath the leaders — where the order is given and simply does not arrive.",
      zh: "一个政府，可以通过它喜欢的任何法律；而是否真有什么事情发生，则是一个分离的、也更艰难的问题。国家能力，就是那道差别——一种常设的能力：伸入一片广袤的疆域，并可靠地把一件事做成：清点人口、征收赋税、送达疫苗、修筑道路、强制履约、回应急难。它由一些不起眼的部件构成：一个凭才能而非忠诚招募的专业文官系统、能在改朝换代中幸存的档案、一个能借能支的国库、大体言出必行的法院，以及一条不会在每一层级都消融为贪墨的指挥链。各文明以不同的方式解决了它——中国早在欧洲千年之前，便建起一套由科举择优选拔的官僚制；罗马以道路、法律与公民权，治理了一整片大陆；水利帝国，围绕沟渠而组织；现代国家，则围绕卷宗与表格。一再重现的教训是：制度，胜过个人——一个由寻常人充任、被规则与档案所约束的能干衙门，能做成任何天才统治者都做不成之事，因为它持存、放大，且记得。孱弱的国家，并非那些没有领袖的国家，而是那些在领袖之下没有可运转机器的国家——在那里，命令被下达，却仅仅，不会抵达。",
    },
  },
  {
    num: "04", id: "labor",
    title: { en: "Labor, Contribution & Collective Value", zh: "劳动、贡献与集体价值" },
    sub: { en: "Civilization as accumulated, organized work", zh: "文明，作为被累积、被组织起来的劳作" },
    body: {
      en: "Everything that holds a society up was made by someone, and most of it is being remade right now. The road you drove on, the water you drank, the teacher who taught your doctor, the clerk who processed the permit, the worker who patched the line at 3 a.m. — civilization is the accumulated, organized labor of the living and the dead, congealed into systems that let each new person start far above the ground. The deep move of public service is the conversion of private effort into shared capacity: one person's day of work, multiplied across millions and coordinated through institutions, becomes a hospital that no one of them could build. Much of this labor is invisible by design — the work of maintenance, of care, of administration, of keeping things from breaking is noticed only in its absence, and rewarded accordingly. A society that honors only the founder and the inventor, and forgets the maintainer and the carer, slowly stops being able to keep its own systems running. The question of who serves, who is seen to serve, and how that service is valued is not a sentimental one. It decides which labor a civilization can still summon when it needs roads built, sick healed, children taught, and order kept — and which it has quietly allowed to wither.",
      zh: "一切支撑着社会之物，都由某个人造出，而其中的大部分，此刻正在被重新造出。你行驶过的道路、你饮下的水、教过你医生的那位老师、办理了那张许可证的那名职员、凌晨三点抢修了线路的那个工人——文明，是生者与死者被累积、被组织起来的劳动，凝结成了一个个系统，让每一个新人，得以从远高于地面之处起步。公共服务那深层的动作，是把私人的努力，转化为共享的能力：一个人的一天工作，经由千百万人相乘、并透过制度被协调，便成了一座他们中任何一人都建不起的医院。这劳动的大部分，是被设计为隐形的——维护的、照料的、行政的、让事物免于损坏的工作，只在它缺席时才被注意到，并被相应地酬报。一个只尊崇创始者与发明家、却遗忘了维护者与照料者的社会，会慢慢地，不再有能力让它自己的系统持续运转。「谁在服务、谁被看见在服务、以及那份服务如何被估价」，并非一个伤感的问题。它决定了：当一个文明需要修路、治病、教孩子、守秩序时，它还能召唤起哪一种劳动——以及，它已悄然任由哪一种枯萎。",
    },
  },
  {
    num: "05", id: "humandev",
    title: { en: "Education, Health & Human Development", zh: "教育、健康与人的发展" },
    sub: { en: "When a civilization invests in its own population", zh: "当一个文明，投资于它自己的人口" },
    body: {
      en: "The most consequential thing a society can build is not a road or a dam but a healthy, educated person — because that person then builds everything else. Schools, hospitals, clean water, vaccination, nutrition, and basic research are not consumption but investment: they compound. A child who survives infancy, learns to read, and reaches adulthood healthy becomes a worker, a parent, a taxpayer, and a maker of the next generation's systems, and the returns run for decades. This is why public health and mass education, once luxuries, became the quiet engines of the modern world — literacy turned a population into a network that could be coordinated by writing; vaccination turned epidemics from fate into policy; universal schooling turned raw human potential into trained capacity at civilizational scale. There is an uncomfortable corollary: civilizations increasingly compete not on territory or even raw resources but on the cultivated capability of their people — on how much of their human potential they manage to develop rather than waste. A society that lets talent die in poverty, or minds go untrained, is burning its most renewable resource. To develop a person is the longest-term and highest-return form of public service there is — and the one most easily deferred, because the payoff arrives long after the budget that funded it.",
      zh: "一个社会所能建造的、最具影响的东西，不是一条路或一座坝，而是一个健康、受过教育的人——因为那个人，随后会建造其余的一切。学校、医院、洁净的水、疫苗接种、营养，与基础研究，不是消费，而是投资：它们会复利。一个熬过婴儿期、学会阅读、并健康地长大成人的孩子，会成为一名劳动者、一位父母、一个纳税人，以及下一代系统的缔造者，而其回报，绵延数十年。这正是为何公共卫生与大众教育，曾是奢侈品，却成了现代世界那安静的引擎——识字，把一个人口变成了一张可以靠书写来协调的网络；疫苗接种，把疫病从命运变成了政策；普及教育，把原始的人之潜能，在文明的尺度上，转化为受过训练的能力。这里有一个令人不安的推论：各文明所竞争的，越来越不是领土、甚至不是原始资源，而是其人民被培育出的能力——是它们设法发展、而非浪费了多大比例的人之潜能。一个任由才华在贫困中死去、任由心智不受训练的社会，正在燃烧它最可再生的资源。发展一个人，是一切公共服务中，回报期最长、回报率也最高的一种——也是最容易被推迟的一种，因为它的收益，远在资助它的那笔预算之后，才会抵达。",
    },
  },
  {
    num: "06", id: "trust",
    title: { en: "Trust, Legitimacy & Social Stability", zh: "信任、合法性与社会稳定" },
    sub: { en: "The invisible glue that makes coordination cheap", zh: "那让协调变得廉价的、隐形的胶" },
    body: {
      en: "Trust is the cheapest infrastructure a society can have and the most expensive to rebuild once lost. Where people expect institutions to be fair, contracts to be honored, and officials to be honest, an enormous amount of friction simply disappears: you can leave your goods unwatched, take a stranger's check, obey a rule you dislike because you assume others will too. Where that expectation collapses, every transaction must be guarded, verified, and enforced — and the cost of that guarding, multiplied across a whole economy, is staggering. This is why high-trust societies tend to be rich and stable and low-trust ones tend to be poor and brittle, almost regardless of their formal laws: the law on paper is only as strong as the shared belief that it will be applied. Corruption, then, is not merely theft; it is the slow poisoning of that belief. Each official who sells what should be free, each rule enforced only against the weak, each connection that beats merit, teaches everyone watching that the system is a game rigged for insiders — and once enough people believe that, they act accordingly, and the belief makes itself true. Legitimacy is the same glue seen from above: a state obeyed because it is thought rightful spends little holding itself up; a state obeyed only when watching must watch everyone, forever, and eventually cannot afford to.",
      zh: "信任，是一个社会所能拥有的、最廉价的基础设施，也是一旦失去便最昂贵的、需要重建的东西。在人们预期制度公正、契约被信守、官员诚实之处，巨量的摩擦，就这样消失了：你可以把货物搁着无人看管，收下一个陌生人的支票，遵守一条你不喜欢的规则——因为你假定，旁人也会如此。在那份预期坍塌之处，每一桩交易，都必须被看守、被核验、被强制执行——而那看守的成本，在整个经济中相乘，是骇人听闻的。这正是为何高信任的社会，往往富裕而稳定，低信任的社会，往往贫穷而脆弱，几乎与它们成文的法律无关：纸面上的法律，其强度，至多等于「它将被施行」这一共享信念的强度。那么，腐败，便不仅仅是盗窃；它是对那份信念的、缓慢的投毒。每一个出售本应免费之物的官员，每一条只对弱者施行的规则，每一段胜过才能的关系，都在教导每一个旁观者：这套系统，是一场为内部人做了手脚的游戏——而一旦有足够多的人如此相信，他们便会照此行事，于是那信念，把自己变成了真的。合法性，是同一种胶，从上方看去：一个因被认为正当而被服从的国家，几乎无需花费便能撑起自己；一个只在盯着时才被服从的国家，就必须永远地，盯住每一个人——而它终将，盯不起。",
    },
  },
  {
    num: "07", id: "digital",
    title: { en: "Digital Governance & AI Public Systems", zh: "数字治理与人工智能公共系统" },
    sub: { en: "When the bureaucracy becomes code", zh: "当官僚制，变成了代码" },
    body: {
      en: "For most of history, the binding constraint on public service was the cost of administration: every benefit paid, permit issued, and citizen counted required a human in an office, and so states could only do so much before the paperwork crushed them. Software is collapsing that cost. A digital identity lets a government recognize a person instantly; an instant-payment rail lets it send money to millions in an afternoon; a register lets a service that once took a month happen in seconds. Built well, this 'digital public infrastructure' is the modern equivalent of the road and the canal — a shared, public substrate on which countless private and public services can run, reaching people the old paper state never could. Above it sits something newer and stranger: cities wired with sensors that route traffic and water in real time, systems that forecast where the next outbreak or blackout will fall, and AI that can read a million case files, translate every language, and model a policy's effects before it is enacted. The promise is a state that is faster, cheaper, more responsive, and more even-handed than any clerk. The peril is the mirror image. The same identity system that includes can exclude; the same algorithm that allocates fairly can encode old biases at machine speed and scale; the same sensors that optimize a city can surveil it. The question is never whether public service becomes digital — it already is — but who writes the code, who can audit it, whether a human can still be appealed to, and whether the system serves the public or merely watches it.",
      zh: "在历史的大部分时间里，公共服务那个约束一切的瓶颈，是行政的成本：每一笔发放的福利、每一张签发的许可、每一个被清点的公民，都需要一个人坐在一间办公室里——于是，在文书把国家压垮之前，它所能做的，终归有限。软件，正在压垮那份成本。一个数字身份，让政府得以即刻辨认一个人；一条即时支付的轨道，让它得以在一个下午之内，把钱送给千百万人；一份登记册，让一项曾耗时一月的服务，在数秒内发生。建得好，这套「数字公共基础设施」，便是道路与沟渠的现代等价物——一层共享的、公共的基底，无数私人与公共的服务得以在其上运行，触及那张旧的纸面国家从未能触及的人群。在它之上，坐着某种更新、也更陌生之物：布满传感器、实时调度交通与供水的城市；预测下一场疫情或停电将落在何处的系统；以及，能读完一百万份案卷、翻译每一种语言、并在一项政策被颁布之前就模拟其效果的人工智能。它的允诺，是一个比任何职员都更快、更省、更灵敏、也更一视同仁的国家。它的凶险，是那镜像的另一面。同一套能纳入的身份系统，也能排斥；同一个能公平配置的算法，也能以机器的速度与规模，把陈旧的偏见编码进去；同一批能优化一座城市的传感器，也能监视它。问题从不在于公共服务是否会变得数字化——它早已如此——而在于：谁来写那段代码，谁能审计它，一个人是否仍能向另一个人申诉，以及——这套系统，是在服务公众，还是仅仅在盯着它。",
    },
  },
  {
    num: "08", id: "resilience",
    title: { en: "Disaster Response & Civilizational Resilience", zh: "灾害响应与文明韧性" },
    sub: { en: "What public systems are really for", zh: "公共系统，真正的用途所在" },
    body: {
      en: "The true test of a society's systems is not the ordinary day but the catastrophe — the pandemic, the flood, the war, the financial panic, the grid going dark. On the ordinary day, slack looks like waste: the empty hospital bed, the stockpile that expires, the redundant route no one uses, the reserve that earns nothing. In the catastrophe, that same slack is the only thing standing between a shock and a collapse. Resilience is the capacity to absorb a blow and keep functioning, and it is built precisely from the things efficiency tells you to cut — redundancy, reserves, surge capacity, and the dense web of trust and coordination that lets strangers cooperate when the normal rules break. A brittle system, optimized to the bone, runs beautifully until the day it doesn't, and then fails all at once, because everything was load-bearing and nothing was spare. The cruel politics of preparedness is that its rewards are invisible: the disaster prevented, the death that did not happen, the panic that never spread. A society that has just been spared a catastrophe by good systems is strongly tempted to conclude that the systems were unnecessary, and to cut them — until the next shock arrives to teach the lesson again. Civilizations do not fall only from being attacked; they fall from having quietly dismantled, in the long calm, the capacity to respond.",
      zh: "对一个社会之系统的真正考验，不是寻常的那一天，而是大祸——疫情、洪水、战争、金融的恐慌、电网的熄灭。在寻常的那一天，冗余，看起来像是浪费：那张空着的病床、那批会过期的储备、那条无人使用的备用路线、那笔不生分文的预备金。而在大祸中，正是那同一份冗余，是横亘在「冲击」与「崩溃」之间的、唯一之物。韧性，是吸收一记打击、并继续运转的能力，而它恰恰由那些「效率」叫你砍掉之物构成——冗余、储备、激增的产能，以及那张让陌生人在常规失效时仍能协作的、稠密的信任与协调之网。一个被优化到只剩骨头的脆弱系统，运行得漂亮，直到它不再如此的那一天，随即一举崩溃——因为一切都在承重，而没有一样是富余的。备灾那残酷的政治在于：它的回报，是隐形的——被防住的灾难、未曾发生的死亡、从未蔓延的恐慌。一个刚刚因良好的系统而幸免于大祸的社会，会被强烈地诱惑去得出结论：那些系统是不必要的，并去削减它们——直到下一记冲击降临，再一次，把那教训重新教过。文明的倾覆，并不只因被攻击；它们的倾覆，源于在那漫长的平静中，悄然拆除了「响应」的能力。",
    },
  },
  {
    num: "09", id: "planetary",
    title: { en: "Planetary Coordination & the Future of Service", zh: "行星级协调与服务的未来" },
    sub: { en: "Serving billions across every border", zh: "跨越每一道边界，服务亿万之众" },
    body: {
      en: "The scale of the things that must be coordinated has outgrown the institutions built to coordinate them. A stable climate, a contained pandemic, a functioning financial system, the governance of artificial intelligence itself — these are global public goods, and a public good that spans every border has no single government responsible for providing it. We have a planet's worth of shared problems and only a nation's worth of legitimate machinery to address them, and the gap between the two is where much of this century's danger lives. The future of public service is therefore partly a problem of scale: extending the same ancient move — turn distributed effort into a system that sustains the whole — upward past the nation to the species, without a world-state to enforce it and without crushing the local. New forms are being prototyped from below and above at once: shared digital standards that let systems interoperate across countries, treaties with real teeth, universal basic systems that guarantee a floor of provision, and AI-assisted coordination that could, in principle, model and manage planetary flows of energy, food, and risk in real time. The deep questions return in larger clothes. How do you make a planetary system legitimate without a planetary people to consent to it? How do you keep it serving the served, rather than the few who own the infrastructure? The history of civilization is the history of stretching coordinated service to a larger scale than seemed possible. The next stretch is the hardest, and may be the one that decides everything.",
      zh: "那些必须被协调之物的尺度，已经长得超过了为协调它们而建的制度。一个稳定的气候、一场被遏制的疫情、一套运转的金融系统、对人工智能本身的治理——这些，都是全球性的公共物品，而一种跨越每一道边界的公共物品，没有任何单一的政府，对提供它负责。我们拥有一颗行星之多的共享难题，却只有一个民族之多的、合法的机器去应对它们——而这二者之间的鸿沟，正是这个世纪大半凶险的栖身之所。因此，公共服务的未来，部分是一个尺度的问题：把那同一个古老的动作——把分散的努力，转化为一个支撑整体的系统——向上伸展，越过民族，抵达物种，却没有一个世界国家去强制它，也不去碾碎那地方性的东西。新的形态，正同时从底层与高处被试制出来：让各国系统得以互操作的共享数字标准、真正有牙齿的条约、保障一条供给底线的「普遍基本系统」，以及——原则上——能实时地模拟并管理能源、食物与风险之行星级流动的、AI 辅助的协调。那些深层的问题，换上更大的衣裳，重新归来。没有一个行星级的人民去同意它，你如何让一个行星级的系统具有合法性？你如何让它持续服务于「被服务者」，而非那拥有基础设施的少数？文明的历史，就是一部把被协调的服务，伸展到比看似可能更大的尺度之上的历史。下一次伸展，是最艰难的一次——也或许，是那决定一切的一次。",
    },
  },
  {
    num: "10", id: "unified",
    title: { en: "The Unified Service Model", zh: "统一的服务模型" },
    sub: { en: "Serving the people as the operating logic of civilization", zh: "为人民服务，作为文明的运行逻辑" },
    body: {
      en: "Step back far enough and the thousand forms of public service resolve into a single function. A civilization is a vast distributed system in which the effort, skill, and need of billions are scattered across space and time, and no person can build alone what each person depends on. Public service is the machinery that converts that dispersed individual effort into standing collective capacity — that takes a day of one person's labor, multiplies it across millions, routes it through institutions, and returns it to everyone as a road that holds, a hospital that heals, a grid that stays lit, a system that catches you when you fall. Seen this way, infrastructure, bureaucracy, welfare, education, public health, trust, and resilience are not separate kindnesses but components of one engine for sustaining a population too large to sustain itself by goodwill alone. Its failure modes are equally legible: too little infrastructure and life grows precarious; too little trust and every exchange grows expensive; too little institutional capacity and orders never arrive; too little resilience and one shock becomes a collapse; too little participation and the system serves its keepers instead of the served. 'Serving the people,' on this reading, is neither slogan nor sentiment. It is the operating logic of any society large enough that its members can no longer survive on their own — the continuous, civilization-scale labor of turning what each of us does into systems that keep all of us alive.",
      zh: "退后足够远，那千百种公共服务的形态，便消解为单一的一个功能。一个文明，是一套庞大的分布式系统：亿万人的努力、技能与需求，散落于空间与时间之中，而没有一个人，能独自建起每一个人所依赖之物。公共服务，就是那台机器——它把分散的个体努力，转化为常设的集体能力：它取来一个人一天的劳动，把它在千百万人中相乘，让它穿过制度，再把它作为这些东西归还给每一个人：一条撑得住的路、一所治得了病的医院、一张始终亮着的电网、一个在你跌倒时接住你的系统。如此看来，基础设施、官僚制、福利、教育、公共卫生、信任与韧性，并非一桩桩分立的善意，而是同一台引擎的部件——一台用以维系一个庞大到无法仅凭善意维系自身的人口的引擎。它的失败模式同样清晰可读：基础设施太少，生活便变得朝不保夕；信任太少，每一次交换便变得昂贵；制度能力太少，命令便永不抵达；韧性太少，一记冲击便成了崩溃；参与太少，系统便服务于它的看守者，而非「被服务者」。「为人民服务」，在这一读法下，既非口号，亦非感伤。它是任何一个庞大到其成员无法再独自存活的社会的、运行逻辑——那把「我们每一个人所做之事」，转化为「让我们所有人活着的系统」的、连续不断的、文明尺度的劳作。",
    },
  },
];

/* ============================================================
   SECTION 1 — ServiceLadder (SERVICE_EPOCHS)
   how the act of organized caring-for-each-other externalized and scaled
   ============================================================ */
export type ServiceEpoch = { key: string; era: Bi; name: Bi; gain: Bi; accent: string };
export const SERVICE_EPOCHS: ServiceEpoch[] = [
  { key: "aid", era: { en: "Prehistory", zh: "史前" }, name: { en: "Mutual aid", zh: "互助" }, gain: { en: "A band pools food, watches the children, tends the wounded — the first public good, held by kinship and memory.", zh: "群落聚拢食物、看顾孩子、照料伤者——第一种公共物品，由血缘与记忆维系。" }, accent: "#6b7a99" },
  { key: "irrigation", era: { en: "~6000 BCE →", zh: "约公元前6000年 →" }, name: { en: "Irrigation civilization", zh: "灌溉文明" }, gain: { en: "A thousand coordinated farmers turn a flood plain into a breadbasket — shared works no one could build alone.", zh: "一千个被协调起来的农夫，把泛滥的河滩变成粮仓——无人能独建的共享工程。" }, accent: "#36d2e0" },
  { key: "bureaucracy", era: { en: "~3000 BCE →", zh: "约公元前3000年 →" }, name: { en: "Imperial bureaucracy", zh: "帝国官僚制" }, gain: { en: "Scribe, granary, census, and tax: a standing apparatus whose only job is to keep the shared systems running.", zh: "书吏、粮仓、户籍、赋税：一套唯一职责便是让共享系统持续运转的常设机器。" }, accent: "#4f93f5" },
  { key: "publicworks", era: { en: "~500 BCE →", zh: "约公元前500年 →" }, name: { en: "Public works", zh: "公共工程" }, gain: { en: "Roads, aqueducts, ports, and law bind a continent — service made physical at imperial scale.", zh: "道路、引水渠、港口与法律，把一片大陆绑在一起——在帝国尺度上被化作实体的服务。" }, accent: "#7fb3ff" },
  { key: "welfare", era: { en: "1880s →", zh: "1880年代 →" }, name: { en: "The welfare state", zh: "福利国家" }, gain: { en: "Pensions, public health, and mass schooling: the state insures its people against age, illness, and ignorance.", zh: "养老金、公共卫生与普及教育：国家为人民承保，抵御衰老、疾病与无知。" }, accent: "#f0bd5c" },
  { key: "dpi", era: { en: "2010s →", zh: "2010年代 →" }, name: { en: "Digital public infrastructure", zh: "数字公共基础设施" }, gain: { en: "Identity, payments, and registers collapse the cost of administration; a month's service happens in seconds.", zh: "身份、支付与登记册，压垮行政的成本；一月的服务，在数秒内发生。" }, accent: "#73e4ec" },
  { key: "ai", era: { en: "Now →", zh: "当下 →" }, name: { en: "AI-assisted coordination", zh: "AI 辅助协调" }, gain: { en: "Sensors, forecasts, and models route a city in real time — and begin to manage planetary flows of risk.", zh: "传感器、预测与模型，实时调度一座城市——并开始管理风险的行星级流动。" }, accent: "#a8f0f4" },
];

/* ============================================================
   SECTION 2 — InfrastructureGrid (INFRA_LAYERS) — FLAGSHIP
   the hidden support systems of a city/civilization; the sim toggles
   a layer off and shows the cascade of what stops working.
   ============================================================ */
export type InfraLayer = { key: string; name: Bi; role: Bi; ifFails: Bi; load: number; accent: string };
export const INFRA_LAYERS: InfraLayer[] = [
  { key: "water", name: { en: "Water & sanitation", zh: "供水与卫生" }, role: { en: "Delivers clean water and carries waste away — the foundation of urban public health.", zh: "送来洁净的水、运走污物——城市公共卫生的地基。" }, ifFails: { en: "Disease spreads within days; the city becomes uninhabitable faster than any other failure.", zh: "疫病数日内蔓延；城市比任何其他失灵都更快地变得不宜居住。" }, load: 92, accent: "#36d2e0" },
  { key: "energy", name: { en: "Energy & power", zh: "能源与电力" }, role: { en: "Powers everything else — pumps, hospitals, cold chains, signals, light.", zh: "为其余一切供能——水泵、医院、冷链、信号、照明。" }, ifFails: { en: "Every other system degrades at once; the blackout cascades through water, food, health, and comms.", zh: "其余每个系统同时退化；停电的级联，穿过供水、食物、健康与通讯。" }, load: 96, accent: "#f0bd5c" },
  { key: "transport", name: { en: "Transport & roads", zh: "交通与道路" }, role: { en: "Moves people, goods, and emergency response across the territory.", zh: "在疆域内运送人、货物与应急响应。" }, ifFails: { en: "Supply lines seize; food and medicine cannot reach where they are needed.", zh: "供应线卡死；食物与药品无法抵达所需之处。" }, load: 84, accent: "#7fb3ff" },
  { key: "food", name: { en: "Food logistics", zh: "食物物流" }, role: { en: "Grows, stores, and distributes calories for a population that no longer farms.", zh: "为一个不再务农的人口，种植、储存并分配热量。" }, ifFails: { en: "Cities hold only days of food; shortage turns to unrest within a week.", zh: "城市只存有数日的食物；短缺，一周内转为动荡。" }, load: 80, accent: "#4f93f5" },
  { key: "comms", name: { en: "Communication networks", zh: "通讯网络" }, role: { en: "Carries the signals that coordinate every other system and every emergency.", zh: "载着协调其余每个系统、与每一场急难的信号。" }, ifFails: { en: "Coordination collapses to line-of-sight; the modern state goes blind and deaf.", zh: "协调坍缩到目力所及；现代国家，变得又盲又聋。" }, load: 88, accent: "#a8f0f4" },
  { key: "health", name: { en: "Health system", zh: "卫生系统" }, role: { en: "Treats the sick and injured and holds the line against epidemics.", zh: "诊治病患与伤者，并守住抵御疫病的防线。" }, ifFails: { en: "Routine illness becomes fatal; a single outbreak can overwhelm a society.", zh: "寻常的疾病变得致命；一场疫情，便能压垮一个社会。" }, load: 78, accent: "#73e4ec" },
  { key: "waste", name: { en: "Waste & environment", zh: "废物与环境" }, role: { en: "Removes refuse and keeps the air, water, and soil livable.", zh: "清除废物，并让空气、水与土壤维持宜居。" }, ifFails: { en: "Filth accumulates; the slow poisoning of the commons begins.", zh: "污秽堆积；对公地的缓慢投毒，由此开始。" }, load: 70, accent: "#8b9ab8" },
  { key: "finance", name: { en: "Money & payments", zh: "货币与支付" }, role: { en: "The trusted ledger that lets strangers exchange value without barter.", zh: "那本受信任的账本，让陌生人无需以物易物地交换价值。" }, ifFails: { en: "Exchange seizes; people cannot be paid and supply chains stop settling.", zh: "交换卡死；人们无法领到酬劳，供应链停止结算。" }, load: 86, accent: "#aecdff" },
];

/* ============================================================
   SECTION 3 — StateCapacityLab (GOV_TRADITIONS + CAPACITY_LEVERS)
   compare governance traditions on state capacity; levers feed a
   "what actually gets done" throughput meter.
   ============================================================ */
export const CAPACITY_AXES: Bi[] = [
  { en: "Administrative reach", zh: "行政的触及" },
  { en: "Fiscal capacity", zh: "财政能力" },
  { en: "Meritocratic staffing", zh: "择优用人" },
  { en: "Rule-following", zh: "依规行事" },
  { en: "Information & records", zh: "信息与档案" },
  { en: "Service delivery", zh: "服务交付" },
];

export type GovTradition = { key: string; name: Bi; basis: Bi; axes: number[]; accent: string };
export const GOV_TRADITIONS: GovTradition[] = [
  { key: "hydraulic", name: { en: "Hydraulic empire", zh: "水利帝国" }, basis: { en: "Power organized around the canal — mass labor mobilized to build and maintain the waterworks.", zh: "围绕沟渠而组织的权力——动员大规模劳役，去建造并维护水利工程。" }, axes: [55, 45, 30, 50, 40, 55], accent: "#36d2e0" },
  { key: "roman", name: { en: "Roman administration", zh: "罗马行政" }, basis: { en: "A continent run on roads, law, citizenship, and a professional army and tax system.", zh: "靠道路、法律、公民权，与一支专业军队及税制治理的大陆。" }, axes: [70, 65, 50, 75, 60, 65], accent: "#7fb3ff" },
  { key: "imperial-china", name: { en: "Imperial China", zh: "帝制中国" }, basis: { en: "A meritocratic bureaucracy selected by examination, with census, granaries, and standardized records.", zh: "一套由科举择优选拔的官僚制，配以户籍、粮仓与标准化的档案。" }, axes: [75, 70, 88, 72, 85, 70], accent: "#f0bd5c" },
  { key: "feudal", name: { en: "Feudal / decentralized", zh: "封建／分权" }, basis: { en: "Authority parceled out to local lords; the center is weak and reach is shallow.", zh: "权威被分封给地方领主；中央孱弱，触及浅薄。" }, axes: [25, 20, 25, 35, 20, 30], accent: "#6b7a99" },
  { key: "modern", name: { en: "Modern bureaucratic state", zh: "现代官僚国家" }, basis: { en: "Professional civil service, universal records, broad taxation, and rule-bound delivery at scale.", zh: "专业文官系统、普遍的档案、广泛的税收，与受规则约束的、大规模的交付。" }, axes: [90, 92, 80, 85, 88, 88], accent: "#4f93f5" },
  { key: "fragile", name: { en: "Fragile / captured state", zh: "脆弱／被俘获的国家" }, basis: { en: "The forms of a state exist, but corruption and patronage hollow out delivery.", zh: "国家的形式存在，但腐败与裙带，掏空了交付。" }, axes: [35, 30, 20, 25, 30, 22], accent: "#d9a23e" },
];

// levers (0-1) the visitor can tune; the component derives a throughput score
export type CapacityLever = { key: string; name: Bi; note: Bi };
export const CAPACITY_LEVERS: CapacityLever[] = [
  { key: "reach", name: { en: "Administrative reach", zh: "行政触及" }, note: { en: "How far into the territory the state can reliably act.", zh: "国家能可靠地行动，伸入疆域多深。" } },
  { key: "fiscal", name: { en: "Fiscal capacity", zh: "财政能力" }, note: { en: "How much revenue it can raise and spend without collapse.", zh: "它能在不崩溃的前提下，筹集并支出多少财政收入。" } },
  { key: "merit", name: { en: "Meritocracy", zh: "择优" }, note: { en: "Whether offices are filled by competence or by loyalty and connection.", zh: "官职是凭才能、还是凭忠诚与关系来充任。" } },
  { key: "rules", name: { en: "Rule of law", zh: "法治" }, note: { en: "Whether rules bind officials, or bend to power and bribe.", zh: "规则是约束官员、还是向权力与贿赂弯折。" } },
];

/* ============================================================
   SECTION 4 — LaborMap (SERVICE_LABOR)
   how individual labor accumulates into public systems; much of it
   invisible "maintenance" work.
   ============================================================ */
export type ServiceLabor = { key: string; name: Bi; builds: Bi; visible: boolean; accent: string };
export const SERVICE_LABOR: ServiceLabor[] = [
  { key: "build", name: { en: "Building", zh: "建造" }, builds: { en: "Roads, housing, grids, ports — the physical substrate, mostly noticed only when new.", zh: "道路、住房、电网、港口——物理的基底，大多只在崭新时被注意到。" }, visible: true, accent: "#7fb3ff" },
  { key: "maintain", name: { en: "Maintaining", zh: "维护" }, builds: { en: "Keeping the substrate from breaking — the largest, least seen, least rewarded labor of all.", zh: "让那基底免于损坏——一切劳动中最庞大、最不被看见、也最不被酬报的一种。" }, visible: false, accent: "#36d2e0" },
  { key: "care", name: { en: "Caring", zh: "照料" }, builds: { en: "Tending the young, the old, the sick — reproducing the workforce itself, often unpaid.", zh: "照看幼者、老者、病者——再生产劳动力本身，常无报酬。" }, visible: false, accent: "#f0bd5c" },
  { key: "teach", name: { en: "Teaching", zh: "教导" }, builds: { en: "Turning raw potential into trained capacity, one generation handing the next its tools.", zh: "把原始的潜能，化为受训的能力，一代人把工具递给下一代。" }, visible: true, accent: "#aecdff" },
  { key: "heal", name: { en: "Healing", zh: "治愈" }, builds: { en: "Returning people to health and work; holding the line against illness and injury.", zh: "让人重归健康与劳作；守住抵御疾病与伤患的防线。" }, visible: true, accent: "#73e4ec" },
  { key: "administer", name: { en: "Administering", zh: "行政" }, builds: { en: "Routing effort through institutions — the paperwork that turns intention into delivery.", zh: "让努力穿过制度——把意图转化为交付的那些文书。" }, visible: false, accent: "#8b9ab8" },
  { key: "protect", name: { en: "Protecting", zh: "守护" }, builds: { en: "Security, fire, defense, emergency response — the systems that catch the worst days.", zh: "治安、消防、防卫、应急响应——接住最坏那些日子的系统。" }, visible: true, accent: "#d9a23e" },
  { key: "research", name: { en: "Researching", zh: "研究" }, builds: { en: "Discovering what works; the long-deferred labor whose payoff arrives decades later.", zh: "发现何者有效；那回报数十年后才抵达的、被长久推迟的劳动。" }, visible: false, accent: "#a8f0f4" },
];

/* ============================================================
   SECTION 5 — HumanDevelopmentDashboard (DEV_INDICATORS + DEV_STAGES)
   education + health as compounding civilization investment.
   ============================================================ */
export type DevIndicator = { key: string; name: Bi; compounds: Bi; accent: string };
export const DEV_INDICATORS: DevIndicator[] = [
  { key: "survival", name: { en: "Child survival", zh: "儿童存活" }, compounds: { en: "A child who survives infancy becomes decades of capacity — the first and highest-return investment.", zh: "一个熬过婴儿期的孩子，成为数十年的能力——第一笔、也是回报最高的投资。" }, accent: "#f0bd5c" },
  { key: "literacy", name: { en: "Literacy", zh: "识字" }, compounds: { en: "Turns a population into a network that can be coordinated, taught, and reached by writing.", zh: "把一个人口，变成一张可以靠书写来协调、教导、触及的网络。" }, accent: "#4f93f5" },
  { key: "vaccination", name: { en: "Vaccination", zh: "疫苗接种" }, compounds: { en: "Turns epidemics from fate into policy; protects even those who never receive it.", zh: "把疫病从命运变成政策；甚至保护了那些从未接种之人。" }, accent: "#36d2e0" },
  { key: "schooling", name: { en: "Universal schooling", zh: "普及教育" }, compounds: { en: "Converts raw human potential into trained capacity at civilizational scale.", zh: "把原始的人之潜能，在文明的尺度上，转化为受训的能力。" }, accent: "#7fb3ff" },
  { key: "research", name: { en: "Higher education & research", zh: "高等教育与研究" }, compounds: { en: "Creates the knowledge and the people who build the next generation's systems.", zh: "创造出知识、与那些建造下一代系统的人。" }, accent: "#a8f0f4" },
  { key: "mobility", name: { en: "Social mobility", zh: "社会流动" }, compounds: { en: "Lets talent rise from anywhere; a society that wastes no minds compounds fastest.", zh: "让才华从任何地方升起；一个不浪费心智的社会，复利最快。" }, accent: "#fbe3b3" },
];

// rough developmental stages of a society's human-capital base
export type DevStage = { key: string; name: Bi; mark: Bi; level: number; accent: string };
export const DEV_STAGES: DevStage[] = [
  { key: "subsistence", name: { en: "Subsistence", zh: "维生" }, mark: { en: "High child mortality, near-universal illiteracy, knowledge held orally.", zh: "高儿童死亡率、近乎普遍的文盲、靠口耳相传的知识。" }, level: 18, accent: "#6b7a99" },
  { key: "basic", name: { en: "Basic public health", zh: "基础公共卫生" }, mark: { en: "Clean water and vaccination cut mortality; population and lifespan begin to rise.", zh: "洁净的水与疫苗削减死亡率；人口与寿命开始上升。" }, level: 40, accent: "#36d2e0" },
  { key: "mass", name: { en: "Mass schooling", zh: "大众教育" }, mark: { en: "Universal literacy and secondary education turn potential into a trained workforce.", zh: "普遍识字与中等教育，把潜能转化为受训的劳动力。" }, level: 66, accent: "#4f93f5" },
  { key: "knowledge", name: { en: "Knowledge economy", zh: "知识经济" }, mark: { en: "Higher education, research, and mobility make human capability the central resource.", zh: "高等教育、研究与流动，让人的能力成为核心资源。" }, level: 90, accent: "#f0bd5c" },
];

/* ============================================================
   SECTION 6 — TrustFabric (TRUST_REGIMES + TRUST_FORCES)
   trust as the cheapest infrastructure; corruption as its slow poison.
   ============================================================ */
export type TrustRegime = { key: string; name: Bi; desc: Bi; trust: number; transparency: number; fairness: number; accent: string };
export const TRUST_REGIMES: TrustRegime[] = [
  { key: "high", name: { en: "High-trust society", zh: "高信任社会" }, desc: { en: "Institutions are fair, officials honest, rules applied evenly — friction disappears and cooperation is cheap.", zh: "制度公正、官员诚实、规则被均等地施行——摩擦消失，协作变得廉价。" }, trust: 0.85, transparency: 0.8, fairness: 0.85, accent: "#36d2e0" },
  { key: "rule", name: { en: "Rule-bound state", zh: "依规之国" }, desc: { en: "Mostly fair, with pockets of capture; trust holds but must be guarded.", zh: "大体公正，间有被俘获的角落；信任尚存，却须被看守。" }, trust: 0.62, transparency: 0.6, fairness: 0.6, accent: "#4f93f5" },
  { key: "clientelist", name: { en: "Clientelist order", zh: "庇护主义秩序" }, desc: { en: "Connections beat merit; the rule is enforced against the weak and bent for the strong.", zh: "关系胜过才能；规则对弱者施行、为强者弯折。" }, trust: 0.38, transparency: 0.35, fairness: 0.3, accent: "#d9a23e" },
  { key: "lowtrust", name: { en: "Low-trust / corrupt", zh: "低信任／腐败" }, desc: { en: "Every transaction must be guarded and verified; the system is seen as a game rigged for insiders.", zh: "每一桩交易都须被看守、核验；系统被视为一场为内部人做了手脚的游戏。" }, trust: 0.15, transparency: 0.15, fairness: 0.12, accent: "#6b7a99" },
];

export type TrustForce = { key: string; name: Bi; effect: Bi; good: boolean };
export const TRUST_FORCES: TrustForce[] = [
  { key: "fairness", name: { en: "Even-handed rules", zh: "一视同仁的规则" }, effect: { en: "When the law applies to everyone, people obey it freely and watch each other less.", zh: "当法律适用于每一个人，人们便自由地服从、也更少相互提防。" }, good: true },
  { key: "transparency", name: { en: "Transparency", zh: "透明" }, effect: { en: "Open records and audits make cheating visible and so make it rarer.", zh: "公开的记录与审计，让作弊可见，于是让它更罕见。" }, good: true },
  { key: "reliability", name: { en: "Institutional reliability", zh: "制度可靠性" }, effect: { en: "Services that work as promised teach people the system can be relied on.", zh: "如约运转的服务，教会人们：这套系统是可以依靠的。" }, good: true },
  { key: "corruption", name: { en: "Corruption", zh: "腐败" }, effect: { en: "Selling what should be free poisons the belief that the system is fair.", zh: "出售本应免费之物，毒害「系统是公正的」这一信念。" }, good: false },
  { key: "inequality", name: { en: "Extreme inequality", zh: "极端不平等" }, effect: { en: "When the rules visibly favor a few, the many stop believing in them.", zh: "当规则明显偏袒少数，多数便不再相信它们。" }, good: false },
  { key: "dysfunction", name: { en: "Dysfunction", zh: "失灵" }, effect: { en: "Services that fail teach people to expect failure and to defect first.", zh: "失灵的服务，教会人们去预期失灵、并抢先背叛。" }, good: false },
];

/* ============================================================
   SECTION 7 — DigitalGovernanceConsole (DIGITAL_CONCEPTS + GOV_MODES)
   ============================================================ */
export type DigitalConcept = { key: string; name: Bi; gloss: Bi; tension: Bi; accent: string };
export const DIGITAL_CONCEPTS: DigitalConcept[] = [
  { key: "id", name: { en: "Digital identity", zh: "数字身份" }, gloss: { en: "Lets the state recognize a person instantly and deliver services without paperwork.", zh: "让国家得以即刻辨认一个人，并无需文书地交付服务。" }, tension: { en: "Inclusion vs. surveillance & exclusion", zh: "普惠 vs. 监控与排斥" }, accent: "#4f93f5" },
  { key: "payments", name: { en: "Instant payment rails", zh: "即时支付轨道" }, gloss: { en: "Sends money to millions in an afternoon — relief, wages, and benefits without delay.", zh: "在一个下午之内把钱送给千百万人——救济、工资与福利，再无延迟。" }, tension: { en: "Reach vs. control over how people transact", zh: "触及 vs. 对人们如何交易的掌控" }, accent: "#36d2e0" },
  { key: "egov", name: { en: "E-government", zh: "电子政务" }, gloss: { en: "A service that once took a month happens in seconds, the same way for everyone.", zh: "一项曾耗时一月的服务，在数秒内、以对每个人相同的方式发生。" }, tension: { en: "Efficiency vs. the digitally excluded", zh: "效率 vs. 被数字排斥者" }, accent: "#7fb3ff" },
  { key: "smartcity", name: { en: "Smart-city sensors", zh: "智慧城市传感器" }, gloss: { en: "Real-time data routes traffic, water, and power and forecasts where the next failure falls.", zh: "实时数据调度交通、供水与电力，并预测下一次失灵将落在何处。" }, tension: { en: "Optimization vs. the surveilled city", zh: "优化 vs. 被监视的城市" }, accent: "#73e4ec" },
  { key: "allocation", name: { en: "Algorithmic allocation", zh: "算法配置" }, gloss: { en: "Models decide who gets the bed, the loan, the place — fast, consistent, and scalable.", zh: "模型决定谁得到病床、贷款、名额——迅速、一致、且可放大。" }, tension: { en: "Even-handedness vs. bias encoded at scale", zh: "一视同仁 vs. 被规模化编码的偏见" }, accent: "#f0bd5c" },
  { key: "aipolicy", name: { en: "AI policy modeling", zh: "AI 政策建模" }, gloss: { en: "Reads a million case files and simulates a policy's effects before it is enacted.", zh: "读完一百万份案卷，并在一项政策被颁布之前模拟其效果。" }, tension: { en: "Informed governance vs. unaccountable automation", zh: "知情的治理 vs. 无可问责的自动化" }, accent: "#a8f0f4" },
];

// the console steps through how a state delivers, from clerk to code
export type GovMode = { key: string; name: Bi; logic: Bi; cost: Bi; accent: string };
export const GOV_MODES: GovMode[] = [
  { key: "manual", name: { en: "Manual bureaucracy", zh: "人工官僚制" }, logic: { en: "Every benefit, permit, and record passes through a human in an office.", zh: "每一笔福利、许可与记录，都经过一间办公室里的一个人。" }, cost: { en: "Accountable and humane — but slow, costly, uneven, and easily captured.", zh: "可问责、有人情味——却缓慢、昂贵、参差，且易被俘获。" }, accent: "#8b9ab8" },
  { key: "digitized", name: { en: "Digitized service", zh: "数字化服务" }, logic: { en: "Identity, payments, and registers move the same processes onto shared rails.", zh: "身份、支付与登记册，把同样的流程移到共享的轨道上。" }, cost: { en: "Faster and cheaper, reaching more people — if no one is left off the rail.", zh: "更快、更省，触及更多人——只要没有人被落在轨道之外。" }, accent: "#4f93f5" },
  { key: "datadriven", name: { en: "Data-driven city", zh: "数据驱动的城市" }, logic: { en: "Sensors and dashboards let the state see and route flows in real time.", zh: "传感器与仪表盘，让国家得以实时地看见并调度各种流动。" }, cost: { en: "Responsive and predictive — but the city that can be optimized can be watched.", zh: "灵敏而具预测力——但能被优化的城市，也能被监视。" }, accent: "#36d2e0" },
  { key: "ai", name: { en: "AI-coordinated state", zh: "AI 协调的国家" }, logic: { en: "Models forecast, allocate, and adjust public systems against set targets.", zh: "模型对照既定目标，预测、配置并调整公共系统。" }, cost: { en: "Fast and consistent — but who sets the targets, who audits the code, and where is the appeal?", zh: "迅速而一致——但谁设定那些目标，谁审计那段代码，而申诉，又在何处？" }, accent: "#f0bd5c" },
];

/* ============================================================
   SECTION 8 — ResilienceSim (SHOCKS + RESILIENCE_LEVERS + SYSTEM_PRESETS)
   apply a shock; resilience levers decide absorb vs. collapse.
   ============================================================ */
export type Shock = { key: string; name: Bi; hits: Bi; severity: number; accent: string };
export const SHOCKS: Shock[] = [
  { key: "pandemic", name: { en: "Pandemic", zh: "疫情" }, hits: { en: "Overwhelms the health system and forces a trade-off between lives and the economy.", zh: "压垮卫生系统，并迫使人在生命与经济之间权衡。" }, severity: 0.85, accent: "#73e4ec" },
  { key: "war", name: { en: "War", zh: "战争" }, hits: { en: "Diverts everything to defense and tests every system at once under attack.", zh: "把一切转向防卫，并在攻击之下同时考验每一个系统。" }, severity: 0.95, accent: "#d9a23e" },
  { key: "finance", name: { en: "Financial crisis", zh: "金融危机" }, hits: { en: "Freezes credit and payments; trust in the ledger itself begins to fail.", zh: "冻结信贷与支付；对账本本身的信任，开始失效。" }, severity: 0.7, accent: "#aecdff" },
  { key: "climate", name: { en: "Climate disaster", zh: "气候灾难" }, hits: { en: "Floods, fires, and heat strike infrastructure and food at once, repeatedly.", zh: "洪水、火灾与酷热，同时、且反复地击打基础设施与食物。" }, severity: 0.8, accent: "#36d2e0" },
  { key: "grid", name: { en: "Infrastructure collapse", zh: "基础设施崩溃" }, hits: { en: "A failure in power or water cascades through every dependent system.", zh: "电力或供水的一次失灵，级联穿过每一个依赖它的系统。" }, severity: 0.78, accent: "#f0bd5c" },
];

export type ResilienceLever = { key: string; name: Bi; note: Bi };
export const RESILIENCE_LEVERS: ResilienceLever[] = [
  { key: "redundancy", name: { en: "Redundancy", zh: "冗余" }, note: { en: "Spare capacity and backup routes — looks like waste until the day it isn't.", zh: "富余的产能与备用路线——看似浪费，直到它不再如此的那天。" } },
  { key: "reserves", name: { en: "Reserves & stockpiles", zh: "储备与库存" }, note: { en: "Stored food, medicine, fuel, and cash to bridge the shock.", zh: "储存的食物、药品、燃料与现金，用以渡过冲击。" } },
  { key: "surge", name: { en: "Surge capacity", zh: "激增产能" }, note: { en: "The ability to rapidly scale hospitals, response, and production.", zh: "迅速扩张医院、响应与生产的能力。" } },
  { key: "coordination", name: { en: "Coordination", zh: "协调" }, note: { en: "A command structure that can mobilize and direct under stress.", zh: "一套能在压力下动员并指挥的指挥结构。" } },
  { key: "trust", name: { en: "Social trust", zh: "社会信任" }, note: { en: "Whether strangers cooperate when the normal rules break.", zh: "当常规失效时，陌生人是否仍会协作。" } },
];

// two starting societies to make the brittle/resilient contrast tangible
export type SystemPreset = { key: string; name: Bi; desc: Bi; levers: Record<string, number>; accent: string };
export const SYSTEM_PRESETS: SystemPreset[] = [
  { key: "brittle", name: { en: "Lean & brittle", zh: "精简而脆弱" }, desc: { en: "Optimized to the bone — runs beautifully until the day it fails all at once.", zh: "被优化到只剩骨头——运行得漂亮，直到它一举崩溃的那天。" }, levers: { redundancy: 0.15, reserves: 0.2, surge: 0.25, coordination: 0.4, trust: 0.45 }, accent: "#d9a23e" },
  { key: "resilient", name: { en: "Prepared & resilient", zh: "有备而富韧性" }, desc: { en: "Carries slack, reserves, and trust — pays for them every ordinary day, survives the bad one.", zh: "携带着冗余、储备与信任——在每个寻常日子里为之付费，却在坏日子里幸存。" }, levers: { redundancy: 0.8, reserves: 0.82, surge: 0.78, coordination: 0.8, trust: 0.8 }, accent: "#36d2e0" },
];

/* ============================================================
   SECTION 9 — PlanetaryCoordination (GOVERNANCE_SCALES + FUTURES)
   ============================================================ */
export type GovScale = { key: string; name: Bi; reach: Bi; mechanism: Bi; accent: string };
export const GOVERNANCE_SCALES: GovScale[] = [
  { key: "band", name: { en: "Band", zh: "群落" }, reach: { en: "~10²", zh: "约10²人" }, mechanism: { en: "Mutual aid by kinship and memory.", zh: "凭血缘与记忆的互助。" }, accent: "#6b7a99" },
  { key: "city", name: { en: "City", zh: "城市" }, reach: { en: "~10⁵", zh: "约10⁵人" }, mechanism: { en: "Public works, granaries, and local administration.", zh: "公共工程、粮仓与地方行政。" }, accent: "#8b9ab8" },
  { key: "nation", name: { en: "Nation-state", zh: "民族国家" }, reach: { en: "~10⁶–10⁹", zh: "约10⁶–10⁹人" }, mechanism: { en: "Bureaucracy, taxation, welfare, and national infrastructure.", zh: "官僚制、税收、福利与国家基础设施。" }, accent: "#4f93f5" },
  { key: "region", name: { en: "Regional union", zh: "区域联盟" }, reach: { en: "~10⁹", zh: "约10⁹人" }, mechanism: { en: "Shared standards, markets, and cross-border coordination.", zh: "共享的标准、市场与跨境协调。" }, accent: "#36d2e0" },
  { key: "planet", name: { en: "Planetary", zh: "行星级" }, reach: { en: "~10¹⁰", zh: "约10¹⁰人" }, mechanism: { en: "Treaties, global public goods, AI-assisted coordination — mostly unbuilt.", zh: "条约、全球公共物品、AI 辅助的协调——大多尚未建成。" }, accent: "#f0bd5c" },
];

export type Future = { name: Bi; horizon: Bi; desc: Bi; accent: string };
export const FUTURES: Future[] = [
  { name: { en: "Digital public infrastructure", zh: "数字公共基础设施" }, horizon: { en: "now", zh: "当下" }, desc: { en: "Shared identity, payment, and data rails on which countless services run, reaching everyone.", zh: "共享的身份、支付与数据轨道，无数服务在其上运行，触及每一个人。" }, accent: "#4f93f5" },
  { name: { en: "Universal basic systems", zh: "普遍基本系统" }, horizon: { en: "emerging", zh: "新兴" }, desc: { en: "A guaranteed floor of health, water, energy, and connectivity for every person.", zh: "为每一个人保障一条健康、水、能源与连接的底线。" }, accent: "#36d2e0" },
  { name: { en: "AI-coordinated logistics", zh: "AI 协调的物流" }, horizon: { en: "emerging", zh: "新兴" }, desc: { en: "Models that route energy, food, and risk across a continent in real time.", zh: "实时地在一片大陆上调度能源、食物与风险的模型。" }, accent: "#73e4ec" },
  { name: { en: "Global climate coordination", zh: "全球气候协调" }, horizon: { en: "needed", zh: "亟需" }, desc: { en: "Binding, legitimate provision of a stable climate — a public good no nation owns.", zh: "对一个稳定气候的、有约束力且合法的供给——一种无国家拥有的公共物品。" }, accent: "#f0bd5c" },
  { name: { en: "Planetary disaster response", zh: "行星级灾害响应" }, horizon: { en: "needed", zh: "亟需" }, desc: { en: "Pooled reserves and surge capacity for pandemics and shocks that respect no border.", zh: "为不尊重边界的疫情与冲击，汇集的储备与激增产能。" }, accent: "#aecdff" },
  { name: { en: "Governance of artificial agents", zh: "人工智能体的治理" }, horizon: { en: "open", zh: "未决" }, desc: { en: "Keeping public systems serving the served when machines run them faster than any office can meet.", zh: "当机器以快过任何衙门所能召开的速度运行公共系统，如何让它们持续服务于「被服务者」。" }, accent: "#a8f0f4" },
];

/* ============================================================
   SECTION 10 — UNIFIED: COORD_SCALE + BIG QUESTIONS
   how many people can be reliably served under each form (log scale)
   ============================================================ */
export type CoordEntity = { name: Bi; count: number; gloss: Bi; accent: string };
export const COORD_ENTITIES: CoordEntity[] = [
  { name: { en: "Mutual aid", zh: "互助" }, count: 150, gloss: { en: "The Dunbar ceiling — care held by kinship and memory alone.", zh: "邓巴上限——仅凭血缘与记忆维系的照料。" }, accent: "#6b7a99" },
  { name: { en: "Public works", zh: "公共工程" }, count: 50000, gloss: { en: "Granaries and canals serve a city while overseers can still count it.", zh: "粮仓与沟渠服务一座城市，趁监工还数得过来。" }, accent: "#8b9ab8" },
  { name: { en: "Imperial bureaucracy", zh: "帝国官僚制" }, count: 50000000, gloss: { en: "Records, taxes, and offices reach tens of millions across a continent.", zh: "档案、赋税与衙门，触及一片大陆上的数千万人。" }, accent: "#4f93f5" },
  { name: { en: "Welfare state", zh: "福利国家" }, count: 300000000, gloss: { en: "Insurance against age, illness, and ignorance for hundreds of millions.", zh: "为数亿人承保，抵御衰老、疾病与无知。" }, accent: "#36d2e0" },
  { name: { en: "Digital public infrastructure", zh: "数字公共基础设施" }, count: 1400000000, gloss: { en: "Shared rails deliver service to over a billion at the cost of a query.", zh: "共享的轨道，以一次查询的成本，向十亿以上的人交付服务。" }, accent: "#f0bd5c" },
  { name: { en: "Planetary coordination", zh: "行星级协调" }, count: 8000000000, gloss: { en: "Could, in principle, serve the whole species — if it can be made legitimate.", zh: "原则上能服务整个物种——只要它能被赋予合法性。" }, accent: "#a8f0f4" },
];

export type BigQ = { q: Bi; lens: Bi };
export const BIG_QUESTIONS: BigQ[] = [
  { q: { en: "Is 'serving the people' a moral ideal or an operating requirement?", zh: "「为人民服务」，是一个道德的理想，还是一项运行的要求？" }, lens: { en: "Public service as the logic of any society too large to survive on goodwill.", zh: "公共服务，作为任何庞大到无法仅凭善意存活的社会之逻辑。" } },
  { q: { en: "Why is the labor that keeps systems running the least seen and least rewarded?", zh: "为何那让系统持续运转的劳动，最不被看见、也最不被酬报？" }, lens: { en: "The invisibility of maintenance and care, and what it costs to forget them.", zh: "维护与照料的隐形性，以及遗忘它们的代价。" } },
  { q: { en: "Can a society have too little slack to survive its own efficiency?", zh: "一个社会，会不会因冗余太少，而无法在自身的效率中幸存？" }, lens: { en: "Resilience as the things efficiency tells you to cut.", zh: "韧性，作为效率叫你砍掉的那些东西。" } },
  { q: { en: "Does digital service liberate the public or merely watch it?", zh: "数字化的服务，是解放了公众，还是仅仅在盯着它？" }, lens: { en: "The same rail that includes can exclude; the same sensor that optimizes can surveil.", zh: "同一条能纳入的轨道，也能排斥；同一个能优化的传感器，也能监视。" } },
  { q: { en: "Can there be planetary service without a planetary people?", zh: "没有行星级的人民，能有行星级的服务吗？" }, lens: { en: "Legitimacy for global public goods above the nation — mostly unsolved.", zh: "民族之上、为全球公共物品而设的合法性——大体仍未解决。" } },
  { q: { en: "When machines run public systems, who is still being served?", zh: "当机器运行着公共系统，被服务的，还是谁？" }, lens: { en: "Keeping the served, not the keepers, at the center of an automated state.", zh: "在一个自动化的国家里，把「被服务者」、而非看守者，留在中心。" } },
];

/* ============================================================
   META-MODEL — THE EIGHT TERMS OF CIVILIZATIONAL STABILITY (StabilityModel)
   Civilizational Stability = Infrastructure + Public Trust + Institutional
   Capacity + Resource Coordination + Education + Healthcare + Crisis
   Resilience + Collective Participation
   each term scored across four profiles
   ============================================================ */
export type Pillar = { sym: string; name: Bi; gloss: Bi; tribal: number; imperial: number; welfare: number; fragile: number };
export const PILLARS: Pillar[] = [
  { sym: "I", name: { en: "Infrastructure", zh: "基础设施" }, gloss: { en: "The physical substrate — water, power, transport, comms — on which ordinary life can simply assume.", zh: "物理的基底——水、电、交通、通讯——寻常生活得以仅仅去假定之物。" }, tribal: 15, imperial: 55, welfare: 90, fragile: 35 },
  { sym: "T", name: { en: "Public trust", zh: "公共信任" }, gloss: { en: "The shared belief that institutions are fair and rules apply evenly — friction-reducing glue.", zh: "「制度公正、规则均等施行」这一共享信念——减少摩擦的胶。" }, tribal: 70, imperial: 50, welfare: 78, fragile: 22 },
  { sym: "C", name: { en: "Institutional capacity", zh: "制度能力" }, gloss: { en: "The standing ability to reach across territory and reliably get a thing done.", zh: "跨越疆域、可靠地把一件事做成的常设能力。" }, tribal: 20, imperial: 80, welfare: 88, fragile: 30 },
  { sym: "R", name: { en: "Resource coordination", zh: "资源协调" }, gloss: { en: "Routing energy, food, money, and labor to where they are needed, when.", zh: "把能源、食物、金钱与劳动，在所需之时，输送到所需之处。" }, tribal: 25, imperial: 65, welfare: 85, fragile: 32 },
  { sym: "E", name: { en: "Education", zh: "教育" }, gloss: { en: "Turning raw human potential into trained capacity, generation after generation.", zh: "把原始的人之潜能，一代又一代地，化为受训的能力。" }, tribal: 25, imperial: 45, welfare: 88, fragile: 38 },
  { sym: "H", name: { en: "Healthcare", zh: "医疗卫生" }, gloss: { en: "Returning people to health and holding the line against epidemics.", zh: "让人重归健康，并守住抵御疫病的防线。" }, tribal: 18, imperial: 40, welfare: 86, fragile: 30 },
  { sym: "K", name: { en: "Crisis resilience", zh: "危机韧性" }, gloss: { en: "Reserves, redundancy, and surge capacity to absorb a shock and keep functioning.", zh: "储备、冗余与激增产能，用以吸收冲击、并继续运转。" }, tribal: 55, imperial: 60, welfare: 70, fragile: 25 },
  { sym: "P", name: { en: "Collective participation", zh: "集体参与" }, gloss: { en: "Whether the served take part in and shape the systems that serve them.", zh: "被服务者，是否参与并塑造那些服务他们的系统。" }, tribal: 75, imperial: 30, welfare: 72, fragile: 28 },
];

export type Profile = { key: "tribal" | "imperial" | "welfare" | "fragile"; name: Bi; accent: string };
export const PROFILES: Profile[] = [
  { key: "tribal", name: { en: "Tribal mutual aid", zh: "部落互助" }, accent: "#6b7a99" },
  { key: "imperial", name: { en: "Imperial bureaucracy", zh: "帝国官僚制" }, accent: "#f0bd5c" },
  { key: "welfare", name: { en: "Modern welfare state", zh: "现代福利国家" }, accent: "#4f93f5" },
  { key: "fragile", name: { en: "Fragile / failing state", zh: "脆弱／失败国家" }, accent: "#d9a23e" },
];

/* ============================================================
   RECURSIVE SERVICE ENGINE — one move, every scale
   (the capstone: distributed effort → standing collective capacity,
   repeated up the ladder of civilization)
   ============================================================ */
export type RecursionLayer = { k: string; name: Bi; scale: Bi; move: Bi; color: string };
export const RECURSION_LAYERS: RecursionLayer[] = [
  { k: "aid", name: { en: "Tribal cooperation", zh: "部落协作" }, scale: { en: "~10² · kin", zh: "约10² · 血亲" }, move: { en: "A band pools food, care, and watch — mutual aid held together by kinship and memory.", zh: "群落聚拢食物、照料与守望——由血缘与记忆维系的互助。" }, color: "#6b7a99" },
  { k: "irrigation", name: { en: "Irrigation civilization", zh: "灌溉文明" }, scale: { en: "~10⁴ · valley", zh: "约10⁴ · 河谷" }, move: { en: "Thousands coordinate to build and maintain the waterworks no farmer could build alone.", zh: "成千上万人协作，建造并维护无一农夫能独建的水利工程。" }, color: "#36d2e0" },
  { k: "bureaucracy", name: { en: "Imperial bureaucracy", zh: "帝国官僚制" }, scale: { en: "~10⁷ · empire", zh: "约10⁷ · 帝国" }, move: { en: "Scribe, granary, census, and tax: a standing apparatus that outlives the ruler and remembers.", zh: "书吏、粮仓、户籍、赋税：一套比统治者活得更久、且记得的常设机器。" }, color: "#f0bd5c" },
  { k: "industrial", name: { en: "Industrial infrastructure", zh: "工业基础设施" }, scale: { en: "~10⁷ · the grid", zh: "约10⁷ · 电网" }, move: { en: "Roads, power, sanitation, and rail turn organized labor into a substrate the whole society stands on.", zh: "道路、电力、卫生与铁路，把有组织的劳动，变成整个社会立足其上的基底。" }, color: "#7fb3ff" },
  { k: "welfare", name: { en: "Welfare state", zh: "福利国家" }, scale: { en: "~10⁸ · the public", zh: "约10⁸ · 公众" }, move: { en: "Pensions, public health, and mass schooling insure a whole population against age, illness, and ignorance.", zh: "养老金、公共卫生与普及教育，为整个人口承保，抵御衰老、疾病与无知。" }, color: "#4f93f5" },
  { k: "dpi", name: { en: "Digital public infrastructure", zh: "数字公共基础设施" }, scale: { en: "10⁹ · platforms", zh: "10⁹ · 平台" }, move: { en: "Identity, payments, and registers collapse the cost of administration to that of a query.", zh: "身份、支付与登记册，把行政的成本，压垮到一次查询的成本。" }, color: "#73e4ec" },
  { k: "ai", name: { en: "AI-assisted governance", zh: "AI 辅助治理" }, scale: { en: "models · agents", zh: "模型 · 智能体" }, move: { en: "Sensors and models forecast, route, and allocate public systems faster than any office can meet.", zh: "传感器与模型，以快过任何衙门所能召开的速度，预测、调度并配置公共系统。" }, color: "#a8f0f4" },
  { k: "smartcity", name: { en: "Smart cities", zh: "智慧城市" }, scale: { en: "10⁷ · the wired city", zh: "10⁷ · 联网的城市" }, move: { en: "A city wired end to end routes its own flows in real time — service as continuous optimization.", zh: "一座端到端联网的城市，实时调度它自己的各种流动——服务，作为连续的优化。" }, color: "#fbe3b3" },
  { k: "planet", name: { en: "Planetary coordination", zh: "行星级协调" }, scale: { en: "10¹⁰ · the species", zh: "10¹⁰ · 整个物种" }, move: { en: "Legitimate, binding provision of global public goods — climate, pandemics, AI — mostly unbuilt.", zh: "对全球公共物品——气候、疫情、人工智能——的合法、有约束力的供给——大多尚未建成。" }, color: "#d9a23e" },
  { k: "civ", name: { en: "Civilizational coordination", zh: "文明级协调" }, scale: { en: "the service layer", zh: "服务层本身" }, move: { en: "The same move, all the way up: turn distributed human effort into standing systems that sustain all.", zh: "同一个动作，一路向上：把分散的人之努力，转化为维系所有人的常设系统。" }, color: "#aecdff" },
];
